export type StudioTab = 'preview' | 'manifest' | 'permissions' | 'workflow';

export type RoutingMode = 'wireguard-doh' | 'doh-only' | 'socks5-bridge';

export interface AppConfig {
  appName: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  compileSdk: number;
  routingMode: RoutingMode;
  allowBackup: boolean;
  supportsRtl: boolean;
  usesCleartextTraffic: boolean;
  leanbackSupport: boolean;
  enableBootAutoStart: boolean;
  enableKillSwitch: boolean;
  defaultExitRegion: string;
  deepLinkHost: string;
}

export interface PermissionItem {
  id: string;
  name: string;
  label: string;
  description: string;
  category: 'network' | 'background' | 'device' | 'storage' | 'legacy';
  status: 'recommended' | 'optional' | 'avoid';
  enabled: boolean;
  maxSdk?: number;
  flagsHex?: string;
  flagsName?: string;
  note?: string;
}

export interface TileItem {
  id: string;
  className: string;
  label: string;
  summary: string;
  enabled: boolean;
  toggleable: boolean;
}

export interface SplitAppRule {
  id: string;
  appName: string;
  packageName: string;
  category: string;
  policy: 'tunnel' | 'bypass' | 'block';
  allowWifi: boolean;
  allowMobile: boolean;
}

export interface ManifestDiagnostic {
  id: string;
  line: number;
  severity: 'error' | 'warning' | 'info';
  code: string;
  title: string;
  detail: string;
  suggestion?: string;
}

export interface AutocompleteSuggestion {
  label: string;
  kind: 'tag' | 'attribute' | 'permission' | 'intent';
  detail: string;
  insertText: string;
}

export interface GeneratedFile {
  path: string;
  language: 'xml' | 'kotlin' | 'gradle' | 'yaml' | 'markdown' | 'properties';
  description: string;
  content: string;
}
