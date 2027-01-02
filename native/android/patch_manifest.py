import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()
perms = [
    'android.permission.RECORD_AUDIO',
    'android.permission.MODIFY_AUDIO_SETTINGS',
    'android.permission.POST_NOTIFICATIONS',
    'android.permission.FOREGROUND_SERVICE',
    'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
    'android.permission.RECEIVE_BOOT_COMPLETED',
    'android.permission.WAKE_LOCK',
    'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    'android.permission.USE_BIOMETRIC',
    'android.permission.REQUEST_INSTALL_PACKAGES',
    'android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION',
]
add = ''.join(f'    <uses-permission android:name="{p}" />\n' for p in perms if p not in s)
s = s.replace('</manifest>', add + '</manifest>')
comp = '''
        <service
            android:name=".BgService"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Đồng bộ tin nhắn giữa hai người dùng" />
        </service>
        <service
            android:name=".BgJob"
            android:exported="false"
            android:permission="android.permission.BIND_JOB_SERVICE" />
        <receiver
            android:name=".ReminderReceiver"
            android:exported="false" />
        <receiver
            android:name=".MoodWidget"
            android:exported="true"
            android:label="Trạng thái">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/mood_widget" />
        </receiver>
        <receiver
            android:name=".UpdateReceiver"
            android:exported="false" />
        <receiver
            android:name=".BootReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
    </application>'''
if '.BgService' not in s:
    s = s.replace('    </application>', comp.lstrip('\n'), 1) if '    </application>' in s else s.replace('</application>', comp, 1)
open(path, 'w', encoding='utf-8').write(s)
print('manifest patched')
