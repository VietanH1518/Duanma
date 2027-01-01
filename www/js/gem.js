const GEM = 'https://generativelanguage.googleapis.com/v1beta/models';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rested = { get on() { try { return +localStorage.getItem('dm_gweb') > Date.now(); } catch { return !!this.v; } }, rest() { this.v = 1; try { localStorage.setItem('dm_gweb', Date.now() + 864e5); } catch {} } };
const known = { key: '', at: 0, pool: null };

async function models(key, signal) {
  if (known.key === key && Date.now() - known.at < 36e5) return known.pool;
  const r = await fetch(`${GEM}?pageSize=1000`, { signal, headers: { 'x-goog-api-key': key } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  const all = (j.models || []).filter((m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent')).map((m) => String(m.name || '').replace(/^models\//, ''));
  const pick = (re) => all.map((x) => [x, x.match(re)]).filter((x) => x[1]).sort((x, y) => parseFloat(y[1][1]) - parseFloat(x[1][1])).map((x) => x[0]);
  const full = pick(/^gemini-(\d+(?:\.\d+)?)-flash$/), lite = pick(/^gemini-(\d+(?:\.\d+)?)-flash-lite$/), early = pick(/^gemini-(\d+(?:\.\d+)?)-flash(?:-lite)?-preview[-\d]*$/);
  const has = (x) => all.filter((y) => y === x), soft = (x) => /lite/.test(x);
  const pool = { full: [...has('gemini-flash-latest'), ...full.slice(0, 3), ...early.filter((x) => !soft(x)).slice(0, 1)], lite: [...has('gemini-flash-lite-latest'), ...lite.slice(0, 3), ...early.filter(soft).slice(0, 1)] };
  if (!(pool.full.length + pool.lite.length)) return null;
  Object.assign(known, { key, at: Date.now(), pool });
  return pool;
}

export async function gem({ key, contents, system, json, read, fast, signal }) {
  let why = '', rank = 0;
  const note = (k, t) => { if (k > rank) { rank = k; why = t; } };
  const call = async (model, web, sig) => {
    const conf = { ...(json && !web ? { responseMimeType: 'application/json' } : {}), ...(!/^gemini-[12]\./.test(model) ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) };
    try {
      const r = await fetch(`${GEM}/${model}:generateContent`, { method: 'POST', signal: sig, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents, ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}), generationConfig: conf, ...(web ? { tools: [{ google_search: {} }] } : {}) }) });
      return [r, await r.json()];
    } catch (e) {
      if (sig.aborted) throw e;
      if (e instanceof SyntaxError) return [{ status: 502 }, {}];
      throw new Error('Không kết nối được Gemini');
    }
  };
  const chain = async (list, search, sig) => {
    for (const model of list) for (let web = search && !rested.on ? 1 : 0, again = 1; ;) {
      const [r, j] = await call(model, web, sig);
      if (r.ok) {
        const c = (j.candidates || [])[0] || {};
        try {
          const out = read(((c.content || {}).parts || []).filter((x) => !x.thought).map((x) => x.text || '').join(''));
          return { out, src: (((c.groundingMetadata || {}).groundingChunks) || []).map((x) => x.web).filter((x) => x && /^https:\/\//.test(x.uri)).slice(0, 5).map((x) => [String(x.title || 'Nguồn').slice(0, 30), x.uri]) };
        } catch (e) { note(2, e.message); }
      } else if (/API.?key/i.test(JSON.stringify(j.error || '')) && r.status < 404) { note(9, 'Khoá Gemini không dùng được'); return null; }
      else if (r.status === 404) { note(1, 'Khoá này chưa dùng được mẫu Gemini nào'); break; }
      else if (web && r.status === 429) rested.rest();
      else if (r.status === 429) note(5, 'Đã hết lượt Gemini, thử lại sau');
      else if (r.status === 403) note(4, 'Khoá Gemini chưa được cấp quyền');
      else if (r.status >= 500) note(3, 'Gemini đang quá tải, thử lại sau ít phút');
      else note(2, `Gemini lỗi ${r.status}`);
      if (web) { web = 0; continue; }
      if (r.status >= 500 && again) { again = 0; await sleep(1200); if (sig.aborted) return null; continue; }
      break;
    }
    return null;
  };
  let pool = null;
  try { pool = await models(key, signal); } catch (e) { if (signal.aborted) throw e; }
  if (!pool) pool = { full: ['gemini-flash-latest'], lite: ['gemini-flash-lite-latest'] };
  const run = (list, search, ms) => {
    const c = new AbortController(), stop = () => c.abort(), timer = setTimeout(stop, ms);
    signal.addEventListener('abort', stop);
    return { stop, done: chain(list, search, c.signal).catch((e) => { note(c.signal.aborted ? 1 : 6, c.signal.aborted ? 'Gemini trả lời quá lâu, thử lại nhé' : e.message); return null; }).finally(() => { clearTimeout(timer); signal.removeEventListener('abort', stop); }) };
  };
  let got = null;
  if (fast) {
    got = await run(pool.lite, true, 20000).done;
    if (!got && rank < 9 && !signal.aborted) got = await run(pool.full, false, 40000).done;
  } else {
    const quick = run(pool.lite, false, 60000), full = run(pool.full, true, 30000);
    got = await full.done || await quick.done;
    quick.stop();
  }
  if (signal.aborted) throw new DOMException('', 'AbortError');
  if (!got) throw new Error(why || 'Gemini đang bận');
  return got;
}

export async function checkKey(key) {
  const r = await fetch(`${GEM}?pageSize=1`, { headers: { 'x-goog-api-key': key } });
  return r.ok;
}
