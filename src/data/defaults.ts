import { AppConfig, PermissionItem, SplitAppRule, TileItem } from '../types/project';

export const DEFAULT_APP_CONFIG: AppConfig = {
  appName: 'CloakRoute',
  packageName: 'org.cloakroute.netguard',
  versionName: '1.0.0-debug',
  versionCode: 100,
  minSdk: 26,
  targetSdk: 36,
  compileSdk: 36,
  routingMode: 'wireguard-doh',
  allowBackup: false,
  supportsRtl: true,
  usesCleartextTraffic: false,
  leanbackSupport: false,
  enableBootAutoStart: true,
  enableKillSwitch: true,
  defaultExitRegion: 'Zurich, CH',
  deepLinkHost: 'cloakroute.org',
};

export const EXIT_REGIONS = [
  { id: 'ch', label: 'Zurich, CH', provider: 'Helvetia Core', hops: '1 hop · WireGuard' },
  { id: 'is', label: 'Reykjavik, IS', provider: 'Nordic Relay', hops: '2 hops · Double WG' },
  { id: 'de', label: 'Frankfurt, DE', provider: 'MainNode', hops: '1 hop · WireGuard' },
  { id: 'jp', label: 'Tokyo, JP', provider: 'Kanto Edge', hops: '1 hop · WireGuard' },
  { id: 'ca', label: 'Montreal, CA', provider: 'St. Lawrence', hops: '1 hop · WireGuard' },
];

export const DEFAULT_PERMISSIONS: PermissionItem[] = [
  {
    id: 'internet',
    name: 'android.permission.INTERNET',
    label: 'Full network access',
    description: 'Opens encrypted WireGuard, SOCKS5, and DNS-over-HTTPS sockets.',
    category: 'network',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'access-network-state',
    name: 'android.permission.ACCESS_NETWORK_STATE',
    label: 'View network connections',
    description: 'Detects Wi-Fi vs. cellular handoffs to reconnect the tunnel cleanly.',
    category: 'network',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'access-wifi-state',
    name: 'android.permission.ACCESS_WIFI_STATE',
    label: 'View Wi-Fi state',
    description: 'Applies per-network policies such as trusted home Wi-Fi bypass.',
    category: 'network',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'change-network-state',
    name: 'android.permission.CHANGE_NETWORK_STATE',
    label: 'Change network connectivity',
    description: 'Coordinates DNS and active interface binding during roaming.',
    category: 'network',
    status: 'optional',
    enabled: true,
  },
  {
    id: 'foreground-service',
    name: 'android.permission.FOREGROUND_SERVICE',
    label: 'Run foreground service',
    description: 'Keeps the active VpnService notification alive while routing traffic.',
    category: 'background',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'foreground-service-special',
    name: 'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
    label: 'Foreground service (special use)',
    description: 'Required on Android 14+ (API 34+) for continuous local DNS/firewall proxies.',
    category: 'background',
    status: 'recommended',
    enabled: true,
    note: 'Maps to hex flag 0x40000000 with PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
  },
  {
    id: 'post-notifications',
    name: 'android.permission.POST_NOTIFICATIONS',
    label: 'Show notifications',
    description: 'Displays tunnel status controls and firewall block alerts on Android 13+.',
    category: 'device',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'receive-boot',
    name: 'android.permission.RECEIVE_BOOT_COMPLETED',
    label: 'Run at startup',
    description: 'Restores the last active routing profile after device reboot.',
    category: 'background',
    status: 'recommended',
    enabled: true,
  },
  {
    id: 'wake-lock',
    name: 'android.permission.WAKE_LOCK',
    label: 'Prevent sleep during handshake',
    description: 'Briefly keeps CPU awake while completing tunnel key negotiation.',
    category: 'background',
    status: 'optional',
    enabled: true,
  },
  {
    id: 'vibrate',
    name: 'android.permission.VIBRATE',
    label: 'Control vibration',
    description: 'Subtle haptic confirmation when toggling Quick Settings tiles.',
    category: 'device',
    status: 'optional',
    enabled: false,
  },
  {
    id: 'query-all-packages',
    name: 'android.permission.QUERY_ALL_PACKAGES',
    label: 'Query all installed packages',
    description: 'Lists apps for split-tunnel rules. Requires Play policy justification.',
    category: 'device',
    status: 'optional',
    enabled: false,
    note: 'Use targeted <queries> entries for Play Store distribution when possible.',
  },
  {
    id: 'nearby-wifi',
    name: 'android.permission.NEARBY_WIFI_DEVICES',
    label: 'Nearby Wi-Fi devices',
    description: 'Only needed for local hotspot proxy discovery.',
    category: 'legacy',
    status: 'avoid',
    enabled: false,
    flagsHex: '0x00010000',
    flagsName: 'neverForLocation',
    note: 'Removed by default in CloakRoute since LAN tethering isn’t bundled.',
  },
  {
    id: 'write-external-storage',
    name: 'android.permission.WRITE_EXTERNAL_STORAGE',
    label: 'Write shared storage',
    description: 'Deprecated legacy permission replaced by Android Storage Access Framework.',
    category: 'storage',
    status: 'avoid',
    enabled: false,
    maxSdk: 28,
    note: 'CloakRoute exports encrypted backups via system file picker with zero storage permission.',
  },
  {
    id: 'read-external-storage',
    name: 'android.permission.READ_EXTERNAL_STORAGE',
    label: 'Read shared storage',
    description: 'Deprecated on Android 13+. Unnecessary for SAF-based config import.',
    category: 'storage',
    status: 'avoid',
    enabled: false,
    maxSdk: 32,
  },
  {
    id: 'interact-across-users',
    name: 'android.permission.INTERACT_ACROSS_USERS',
    label: 'Interact across users (signature/system)',
    description: 'Signature-level system permission unavailable to normal debug/release APKs.',
    category: 'legacy',
    status: 'avoid',
    enabled: false,
    note: 'Present in the pasted decompiled manifest but ignored on non-system devices.',
  },
];

export const DEFAULT_TILES: TileItem[] = [
  {
    id: 'vpn-tile',
    className: 'CloakVpnTileService',
    label: 'CloakRoute',
    summary: 'Start or pause encrypted WireGuard routing',
    enabled: true,
    toggleable: true,
  },
  {
    id: 'dns-tile',
    className: 'DnsShieldTileService',
    label: 'DNS Shield',
    summary: 'Toggle DNS-over-HTTPS tracker filtering',
    enabled: true,
    toggleable: true,
  },
  {
    id: 'kill-tile',
    className: 'KillSwitchTileService',
    label: 'Kill Switch',
    summary: 'Block non-tunneled traffic on drop',
    enabled: true,
    toggleable: true,
  },
  {
    id: 'rotate-tile',
    className: 'RotateExitTileService',
    label: 'Switch Exit',
    summary: 'Cycle to the next configured exit region',
    enabled: true,
    toggleable: false,
  },
];

export const DEFAULT_SPLIT_APPS: SplitAppRule[] = [
  {
    id: 'browser',
    appName: 'Brave Browser',
    packageName: 'com.brave.browser',
    category: 'Browser',
    policy: 'tunnel',
    allowWifi: true,
    allowMobile: true,
  },
  {
    id: 'signal',
    appName: 'Signal Messenger',
    packageName: 'org.thoughtcrime.securesms',
    category: 'Messaging',
    policy: 'tunnel',
    allowWifi: true,
    allowMobile: true,
  },
  {
    id: 'maps',
    appName: 'Organic Maps',
    packageName: 'app.organicmaps',
    category: 'Navigation',
    policy: 'bypass',
    allowWifi: true,
    allowMobile: true,
  },
  {
    id: 'banking',
    appName: 'Local Bank Mobile',
    packageName: 'com.example.localbank',
    category: 'Finance',
    policy: 'bypass',
    allowWifi: true,
    allowMobile: true,
  },
  {
    id: 'news',
    appName: 'Feeder RSS',
    packageName: 'com.nononsenseapps.feeder',
    category: 'Reading',
    policy: 'tunnel',
    allowWifi: true,
    allowMobile: false,
  },
  {
    id: 'telemetry',
    appName: 'OEM Analytics Agent',
    packageName: 'com.vendor.diagnostics',
    category: 'System',
    policy: 'block',
    allowWifi: false,
    allowMobile: false,
  },
];

export const PASTED_REFERENCE_MANIFEST = `<!-- Decompiled reference snippet (pan.alexander.tordnscrypt.stable) -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    android:versionCode="27203"
    android:versionName="7.5.0"
    android:installLocation="1"
    android:targetSandboxVersion="1"
    android:compileSdkVersion="37"
    android:compileSdkVersionCodename="17"
    package="pan.alexander.tordnscrypt.stable"
    platformBuildVersionCode="37"
    platformBuildVersionName="17">
    <uses-sdk
        android:minSdkVersion="21"
        android:targetSdkVersion="36" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />
    <uses-permission
        android:name="android.permission.NEARBY_WIFI_DEVICES"
        android:usesPermissionFlags="0x00010000" />
    <uses-permission android:name="android.permission.INTERACT_ACROSS_USERS" />
    <permission
        android:name="pan.alexander.tordnscrypt.stable.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"
        android:protectionLevel="0x00000002" />
    <application
        android:theme="@7F13000B"
        android:label="@7F120040"
        android:icon="@7F0F0001"
        android:name="pan.alexander.tordnscrypt.App"
        android:allowBackup="false"
        android:logo="@7F0800BB"
        android:usesCleartextTraffic="true"
        android:networkSecurityConfig="@7F150005"
        android:roundIcon="@7F0F0003"
        android:appCategory="7"
        android:appComponentFactory="androidx.core.app.CoreComponentFactory">
        <service334021
            android:label="Tor"
            android:icon="@7F0800D9"
            android:name="pan.alexander.tordnscrypt.tiles.TorTileService"
            android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE" />
            </intent-filter>
        </service>
        <service
            android:name="pan.alexander.tordnscrypt.utils.root.RootExecService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="0x00000800" />
        <service
            android:name="pan.alexander.tordnscrypt.modules.ModulesService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="0x40000000">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="proxy" />
        </service>
        <service...`;

export const ARCHITECTURE_DIFF_ROWS = [
  {
    aspect: 'App name & identity',
    original: 'InviZible Pro (pan.alexander.tordnscrypt.stable)',
    cloakroute: 'CloakRoute (org.cloakroute.netguard)',
  },
  {
    aspect: 'Routing engine',
    original: 'Tor + DNSCrypt + Purple I2P native binaries',
    cloakroute: 'Android VpnService + WireGuard + DNS-over-HTTPS',
  },
  {
    aspect: 'UI framework',
    original: 'Legacy XML Views & AppCompat themes',
    cloakroute: 'Jetpack Compose + Material 3 dynamic layout',
  },
  {
    aspect: 'Root execution service',
    original: 'Includes RootExecService (systemExempted)',
    cloakroute: 'Removed — 100% unprivileged VpnService mode',
  },
  {
    aspect: 'Storage & system permissions',
    original: 'READ/WRITE_EXTERNAL_STORAGE, INTERACT_ACROSS_USERS',
    cloakroute: 'Removed — uses Storage Access Framework only',
  },
  {
    aspect: 'Cleartext HTTP traffic',
    original: 'usesCleartextTraffic="true"',
    cloakroute: 'usesCleartextTraffic="false" (TLS/DoH enforced)',
  },
  {
    aspect: 'Manifest syntax & resource IDs',
    original: 'Decompiled @7F... IDs, <service334021>, truncated EOF',
    cloakroute: 'Clean @string / @style refs, valid closing tags',
  },
  {
    aspect: 'Build artifact',
    original: 'Decompiled manifest snippet only',
    cloakroute: 'Full Gradle Kotlin DSL project + debug APK CI workflow',
  },
];
