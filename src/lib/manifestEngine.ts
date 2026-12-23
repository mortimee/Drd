import {
  AppConfig,
  AutocompleteSuggestion,
  ManifestDiagnostic,
  PermissionItem,
  TileItem,
} from '../types/project';

interface ResourceTranslation {
  pattern: RegExp;
  replacement: string;
  label: string;
}

const HEX_AND_CODE_TRANSLATIONS: ResourceTranslation[] = [
  { pattern: /@7F13000B\b/gi, replacement: '@style/Theme.CloakRoute', label: 'Base app theme' },
  { pattern: /@7F13000C\b/gi, replacement: '@style/Theme.CloakRoute.Screen', label: 'Activity theme' },
  { pattern: /@7F120040\b/gi, replacement: '@string/app_name', label: 'Application display name' },
  { pattern: /@7F1200DB\b/gi, replacement: '@string/main_activity_title', label: 'MainActivity title' },
  { pattern: /@7F12008C\b/gi, replacement: '@string/settings_title', label: 'Settings title' },
  { pattern: /@7F120323\b/gi, replacement: '@string/tile_rotate_exit', label: 'Rotate exit tile label' },
  { pattern: /@7F0F0001\b/gi, replacement: '@mipmap/ic_launcher', label: 'Launcher icon' },
  { pattern: /@7F0F0003\b/gi, replacement: '@mipmap/ic_launcher_round', label: 'Round launcher icon' },
  { pattern: /@7F0800BB\b/gi, replacement: '@drawable/ic_brand_logo', label: 'Logo drawable' },
  { pattern: /@7F08007A\b/gi, replacement: '@drawable/tv_banner', label: 'TV banner drawable' },
  { pattern: /@7F0800D9\b/gi, replacement: '@drawable/ic_tile_tunnel', label: 'Tunnel tile icon' },
  { pattern: /@7F0800A6\b/gi, replacement: '@drawable/ic_tile_dns', label: 'DNS shield tile icon' },
  { pattern: /@7F0800BC\b/gi, replacement: '@drawable/ic_tile_killswitch', label: 'Kill switch tile icon' },
  { pattern: /@7F0800BE\b/gi, replacement: '@drawable/ic_tile_rotate', label: 'Rotate exit tile icon' },
  { pattern: /@7F150005\b/gi, replacement: '@xml/network_security_config', label: 'Network security XML' },
  { pattern: /android:installLocation="1"/g, replacement: 'android:installLocation="internalOnly"', label: 'installLocation enum' },
  { pattern: /android:appCategory="7"/g, replacement: 'android:appCategory="productivity"', label: 'appCategory enum' },
  { pattern: /android:protectionLevel="0x00000002"/gi, replacement: 'android:protectionLevel="signature"', label: 'protectionLevel flag' },
  { pattern: /android:usesPermissionFlags="0x00010000"/gi, replacement: 'android:usesPermissionFlags="neverForLocation"', label: 'usesPermissionFlags flag' },
  { pattern: /android:foregroundServiceType="0x40000000"/gi, replacement: 'android:foregroundServiceType="specialUse"', label: 'foregroundServiceType flag' },
  { pattern: /android:foregroundServiceType="0x00000800"/gi, replacement: 'android:foregroundServiceType="systemExempted"', label: 'foregroundServiceType flag' },
];

export const AUTOCOMPLETE_SUGGESTIONS: AutocompleteSuggestion[] = [
  {
    label: '<uses-permission>',
    kind: 'tag',
    detail: 'Request an Android runtime or normal permission',
    insertText: '<uses-permission android:name="android.permission.INTERNET" />',
  },
  {
    label: '<uses-permission POST_NOTIFICATIONS>',
    kind: 'permission',
    detail: 'Required on Android 13+ for foreground VPN alerts',
    insertText: '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  },
  {
    label: '<uses-permission FOREGROUND_SERVICE_SPECIAL_USE>',
    kind: 'permission',
    detail: 'Required on Android 14+ for proxy/firewall services',
    insertText: '<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />',
  },
  {
    label: '<service VpnService>',
    kind: 'tag',
    detail: 'Register an unprivileged Android VpnService',
    insertText: `<service
            android:name=".vpn.CloakVpnService"
            android:permission="android.permission.BIND_VPN_SERVICE"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <intent-filter>
                <action android:name="android.net.VpnService" />
            </intent-filter>
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Encrypted DNS and WireGuard routing tunnel" />
        </service>`,
  },
  {
    label: '<service TileService>',
    kind: 'tag',
    detail: 'Add a Quick Settings shade toggle tile',
    insertText: `<service
            android:name=".tiles.CustomTileService"
            android:label="@string/app_name"
            android:icon="@drawable/ic_tile_tunnel"
            android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE" />
            </intent-filter>
            <meta-data
                android:name="android.service.quicksettings.TOGGLEABLE_TILE"
                android:value="true" />
        </service>`,
  },
  {
    label: '<receiver BootReceiver>',
    kind: 'tag',
    detail: 'Restore active routing profile after device reboot',
    insertText: `<receiver
            android:name=".receivers.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>`,
  },
  {
    label: 'android:foregroundServiceType="specialUse"',
    kind: 'attribute',
    detail: 'Human-readable replacement for 0x40000000',
    insertText: 'android:foregroundServiceType="specialUse"',
  },
  {
    label: 'android:usesCleartextTraffic="false"',
    kind: 'attribute',
    detail: 'Enforce encrypted HTTPS/DoH connections only',
    insertText: 'android:usesCleartextTraffic="false"',
  },
  {
    label: 'android:allowBackup="false"',
    kind: 'attribute',
    detail: 'Keep routing keys excluded from cloud backups',
    insertText: 'android:allowBackup="false"',
  },
  {
    label: '<intent-filter QS_TILE_PREFERENCES>',
    kind: 'intent',
    detail: 'Open main activity on Quick Settings tile long-press',
    insertText: `<intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE_PREFERENCES" />
            </intent-filter>`,
  },
];

export function generateCleanManifest(
  config: AppConfig,
  permissions: PermissionItem[],
  tiles: TileItem[]
): string {
  const activePerms = permissions.filter((p) => p.enabled);
  const permLines = activePerms
    .map((p) => {
      const attrs = [`android:name="${p.name}"`];
      if (p.maxSdk) attrs.push(`android:maxSdkVersion="${p.maxSdk}"`);
      if (p.flagsName) attrs.push(`android:usesPermissionFlags="${p.flagsName}"`);
      if (attrs.length === 1) {
        return `    <uses-permission ${attrs[0]} />`;
      }
      return `    <uses-permission\n        ${attrs.join('\n        ')} />`;
    })
    .join('\n');

  const leanbackFeatures = config.leanbackSupport
    ? `    <uses-feature
        android:name="android.software.leanback"
        android:required="false" />
    <uses-feature
        android:name="android.hardware.touchscreen"
        android:required="false" />\n`
    : '';

  const launcherCategories = config.leanbackSupport
    ? `                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />`
    : `                <category android:name="android.intent.category.LAUNCHER" />`;

  const tileBlocks = tiles
    .filter((t) => t.enabled)
    .map(
      (t) => `        <service
            android:name=".tiles.${t.className}"
            android:label="${escapeXml(t.label)}"
            android:icon="@drawable/ic_tile_shield"
            android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE" />
            </intent-filter>
            <meta-data
                android:name="android.service.quicksettings.TOGGLEABLE_TILE"
                android:value="${t.toggleable ? 'true' : 'false'}" />
        </service>`
    )
    .join('\n\n');

  const bootReceiver = config.enableBootAutoStart
    ? `\n        <receiver
            android:name=".receivers.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>\n`
    : '';

  const safeHost = config.deepLinkHost.trim() || 'cloakroute.org';

  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    android:versionCode="${config.versionCode}"
    android:versionName="${escapeXml(config.versionName)}"
    android:installLocation="internalOnly">

    <uses-sdk
        android:minSdkVersion="${config.minSdk}"
        android:targetSdkVersion="${config.targetSdk}" />

${leanbackFeatures}${permLines}

    <application
        android:name=".CloakRouteApp"
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:theme="@style/Theme.CloakRoute"
        android:allowBackup="${config.allowBackup ? 'true' : 'false'}"
        android:supportsRtl="${config.supportsRtl ? 'true' : 'false'}"
        android:usesCleartextTraffic="${config.usesCleartextTraffic ? 'true' : 'false'}"
        android:networkSecurityConfig="@xml/network_security_config"
        android:appCategory="productivity"
        android:enableOnBackInvokedCallback="true">

        <activity
            android:name=".ui.MainActivity"
            android:label="@string/app_name"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
${launcherCategories}
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="${escapeXml(safeHost)}" android:pathPrefix="/profile" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.service.quicksettings.action.QS_TILE_PREFERENCES" />
            </intent-filter>
        </activity>

        <service
            android:name=".vpn.CloakVpnService"
            android:permission="android.permission.BIND_VPN_SERVICE"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <intent-filter>
                <action android:name="android.net.VpnService" />
            </intent-filter>
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="${escapeXml(config.routingMode)} local routing and encrypted DNS shield" />
        </service>
${tileBlocks ? `\n${tileBlocks}\n` : ''}${bootReceiver}
    </application>
</manifest>
`;
}

export function translateCodesToNames(xml: string): { text: string; replacements: number } {
  let text = xml;
  let replacements = 0;

  for (const item of HEX_AND_CODE_TRANSLATIONS) {
    const matches = text.match(item.pattern);
    if (matches) {
      replacements += matches.length;
      text = text.replace(item.pattern, item.replacement);
    }
  }

  return { text, replacements };
}

export function autoRepairManifest(xml: string): { text: string; fixesApplied: number } {
  let fixesApplied = 0;
  let { text, replacements } = translateCodesToNames(xml);
  fixesApplied += replacements;

  // Fix corrupted numeric suffix on tag names like <service334021
  const badServiceMatches = text.match(/<(service|activity|receiver)\d+/g);
  if (badServiceMatches) {
    fixesApplied += badServiceMatches.length;
    text = text.replace(/<(service|activity|receiver)\d+/g, '<$1');
  }

  // Fix truncated trailing `<service...`
  if (/<service\.\.\./.test(text)) {
    fixesApplied += 1;
    text = text.replace(/\s*<service\.\.\.[\s\S]*$/, '');
  }

  // Enforce cleartext off
  if (/android:usesCleartextTraffic="true"/.test(text)) {
    fixesApplied += 1;
    text = text.replace(/android:usesCleartextTraffic="true"/g, 'android:usesCleartextTraffic="false"');
  }

  // Ensure XML declaration
  if (!text.trimStart().startsWith('<?xml')) {
    fixesApplied += 1;
    text = `<?xml version="1.0" encoding="utf-8"?>\n${text}`;
  }

  // Ensure closing </application> and </manifest>
  if (text.includes('<application') && !text.includes('</application>')) {
    fixesApplied += 1;
    text = `${text.trimEnd()}\n    </application>`;
  }
  if (text.includes('<manifest') && !text.includes('</manifest>')) {
    fixesApplied += 1;
    text = `${text.trimEnd()}\n</manifest>\n`;
  }

  return { text, fixesApplied };
}

export function analyzeManifest(xml: string): ManifestDiagnostic[] {
  const diagnostics: ManifestDiagnostic[] = [];
  const lines = xml.split('\n');

  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;

    if (/<(service|activity|receiver)\d+/.test(rawLine)) {
      diagnostics.push({
        id: `corrupt-tag-${lineNum}`,
        line: lineNum,
        severity: 'error',
        code: 'INVALID_TAG',
        title: 'Malformed component tag name',
        detail: `Found corrupted tag "${rawLine.trim()}". Decompilers often append digits to component tags.`,
        suggestion: 'Rename tag back to <service>, <activity>, or <receiver>.',
      });
    }

    if (rawLine.includes('<service...')) {
      diagnostics.push({
        id: `truncated-eof-${lineNum}`,
        line: lineNum,
        severity: 'error',
        code: 'TRUNCATED_XML',
        title: 'Truncated manifest at end of file',
        detail: 'Snippet ends mid-declaration ("<service..."), leaving XML unclosed.',
        suggestion: 'Remove the truncated stub and close </application> and </manifest>.',
      });
    }

    const hexResMatch = rawLine.match(/@7F[0-9A-Fa-f]{6}/g);
    if (hexResMatch) {
      diagnostics.push({
        id: `hex-res-${lineNum}`,
        line: lineNum,
        severity: 'warning',
        code: 'RAW_RESOURCE_ID',
        title: `Compiled resource ID (${hexResMatch[0]})`,
        detail: 'Decompiled binary IDs must be mapped back to named @string, @style, @drawable, or @xml entries.',
        suggestion: 'Click "Translate Codes" to replace compiled hex IDs automatically.',
      });
    }

    if (/0x(40000000|00000800|00010000|00000002)/.test(rawLine)) {
      diagnostics.push({
        id: `hex-flag-${lineNum}`,
        line: lineNum,
        severity: 'warning',
        code: 'HEX_FLAG',
        title: 'Numeric hex flag used instead of named constant',
        detail: 'Readable flags (specialUse, systemExempted, neverForLocation, signature) prevent build errors.',
        suggestion: 'Translate hex bitmasks to standard Android manifest names.',
      });
    }

    if (/android:(installLocation|appCategory)="\d+"/.test(rawLine)) {
      diagnostics.push({
        id: `numeric-enum-${lineNum}`,
        line: lineNum,
        severity: 'info',
        code: 'NUMERIC_ENUM',
        title: 'Numeric enum attribute detected',
        detail: 'Replace integer codes (e.g. "1", "7") with internalOnly or productivity.',
      });
    }

    if (rawLine.includes('INTERACT_ACROSS_USERS')) {
      diagnostics.push({
        id: `sys-perm-${lineNum}`,
        line: lineNum,
        severity: 'warning',
        code: 'SYSTEM_PERMISSION',
        title: 'Signature-only permission declared',
        detail: 'INTERACT_ACROSS_USERS is rejected for standard debug and Play Store APKs.',
        suggestion: 'Remove this permission unless building a privileged ROM app.',
      });
    }

    if (rawLine.includes('WRITE_EXTERNAL_STORAGE') || rawLine.includes('READ_EXTERNAL_STORAGE')) {
      diagnostics.push({
        id: `legacy-storage-${lineNum}`,
        line: lineNum,
        severity: 'warning',
        code: 'LEGACY_STORAGE',
        title: 'Deprecated shared storage permission',
        detail: 'Android 13+ uses scoped storage and Storage Access Framework (SAF) instead.',
      });
    }

    if (rawLine.includes('usesCleartextTraffic="true"')) {
      diagnostics.push({
        id: `cleartext-${lineNum}`,
        line: lineNum,
        severity: 'warning',
        code: 'CLEARTEXT_HTTP',
        title: 'Cleartext HTTP traffic allowed',
        detail: 'Privacy routers should enforce TLS/DoH with usesCleartextTraffic="false".',
      });
    }

    if (rawLine.includes('RootExecService')) {
      diagnostics.push({
        id: `root-svc-${lineNum}`,
        line: lineNum,
        severity: 'info',
        code: 'ROOT_DEPENDENCY',
        title: 'Root execution service present',
        detail: 'CloakRoute removes root dependencies and runs purely via Android VpnService.',
      });
    }
  });

  if (xml.includes('<manifest') && !xml.includes('</manifest>')) {
    diagnostics.push({
      id: 'missing-close-manifest',
      line: lines.length,
      severity: 'error',
      code: 'UNCLOSED_ROOT',
      title: 'Missing closing </manifest> tag',
      detail: 'Gradle / AAPT2 will fail compilation until the root element is closed.',
      suggestion: 'Run "Auto-Fix Issues" to close open structural tags.',
    });
  }

  return diagnostics;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
