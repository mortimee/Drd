import { useState } from 'react';
import {
  Check,
  Globe,
  Lock,
  RotateCw,
  Shield,
  ShieldOff,
  Sliders,
  Smartphone,
  Wifi,
  WifiOff,
  LayoutGrid,
  Settings,
  Download,
} from 'lucide-react';
import { ARCHITECTURE_DIFF_ROWS, EXIT_REGIONS } from '../data/defaults';
import { AppConfig, RoutingMode, SplitAppRule, TileItem } from '../types/project';

interface PhonePreviewViewProps {
  config: AppConfig;
  onChangeConfig: (next: AppConfig) => void;
  tiles: TileItem[];
  splitApps: SplitAppRule[];
  onChangeSplitApps: (next: SplitAppRule[]) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

type PhoneTab = 'tunnel' | 'firewall' | 'tiles' | 'settings';

export function PhonePreviewView({
  config,
  onChangeConfig,
  tiles,
  splitApps,
  onChangeSplitApps,
  onExportZip,
  isExporting,
}: PhonePreviewViewProps) {
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('tunnel');
  const [tunnelActive, setTunnelActive] = useState(true);
  const [dnsShieldActive, setDnsShieldActive] = useState(true);
  const [killSwitchActive, setKillSwitchActive] = useState(config.enableKillSwitch);
  const [appFilter, setAppFilter] = useState<'all' | 'tunnel' | 'bypass' | 'block'>('all');
  const [appSearch, setAppSearch] = useState('');
  const [activeTileIds, setActiveTileIds] = useState<Record<string, boolean>>({
    'vpn-tile': true,
    'dns-tile': true,
    'kill-tile': config.enableKillSwitch,
    'rotate-tile': false,
  });

  const handleCycleExit = () => {
    const idx = EXIT_REGIONS.findIndex((r) => r.label === config.defaultExitRegion);
    const next = EXIT_REGIONS[(idx + 1) % EXIT_REGIONS.length];
    onChangeConfig({ ...config, defaultExitRegion: next.label });
  };

  const toggleTile = (tile: TileItem) => {
    if (tile.id === 'rotate-tile') {
      handleCycleExit();
      return;
    }
    const nextVal = !activeTileIds[tile.id];
    setActiveTileIds((prev) => ({ ...prev, [tile.id]: nextVal }));
    if (tile.id === 'vpn-tile') setTunnelActive(nextVal);
    if (tile.id === 'dns-tile') setDnsShieldActive(nextVal);
    if (tile.id === 'kill-tile') {
      setKillSwitchActive(nextVal);
      onChangeConfig({ ...config, enableKillSwitch: nextVal });
    }
  };

  const cycleAppPolicy = (appId: string) => {
    const order: SplitAppRule['policy'][] = ['tunnel', 'bypass', 'block'];
    onChangeSplitApps(
      splitApps.map((app) => {
        if (app.id !== appId) return app;
        const nextPolicy = order[(order.indexOf(app.policy) + 1) % order.length];
        return {
          ...app,
          policy: nextPolicy,
          allowWifi: nextPolicy !== 'block',
          allowMobile: nextPolicy !== 'block',
        };
      })
    );
  };

  const filteredApps = splitApps.filter((app) => {
    const matchesPolicy = appFilter === 'all' || app.policy === appFilter;
    const q = appSearch.trim().toLowerCase();
    const matchesQuery =
      !q || app.appName.toLowerCase().includes(q) || app.packageName.toLowerCase().includes(q);
    return matchesPolicy && matchesQuery;
  });

  const enabledTiles = tiles.filter((t) => t.enabled);

  const routingModeLabel: Record<RoutingMode, string> = {
    'wireguard-doh': 'WireGuard + DoH',
    'doh-only': 'Encrypted DNS Only',
    'socks5-bridge': 'SOCKS5 Bridge',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive Android App Preview */}
      <section className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full max-w-[360px]">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Interactive Android preview
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              API {config.minSdk}–{config.targetSdk}
            </span>
          </div>

          {/* Device Frame */}
          <div className="rounded-[2.25rem] bg-slate-900 p-3 shadow-xl shadow-slate-900/15 dark:shadow-black/50">
            <div className="rounded-[1.65rem] overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col h-[640px]">
              {/* Android status bar */}
              <div className="flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                <span>09:41</span>
                <div className="w-16 h-4 rounded-full bg-slate-900 dark:bg-black" aria-hidden="true" />
                <div className="flex items-center gap-1.5">
                  {tunnelActive ? <Lock className="w-3 h-3" /> : null}
                  <span>5G</span>
                </div>
              </div>

              {/* App Header */}
              <div className="px-5 pt-2 pb-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                <div className="min-w-0">
                  <div className="font-display font-semibold text-base truncate">
                    {config.appName || 'CloakRoute'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                    {config.versionName}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                  {routingModeLabel[config.routingMode]}
                </span>
              </div>

              {/* Scrollable Screen Body */}
              <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-4">
                {phoneTab === 'tunnel' && (
                  <>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Protection state
                          </div>
                          <div className="text-lg font-display font-semibold mt-0.5">
                            {tunnelActive ? 'Protected' : 'Paused'}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {tunnelActive
                              ? `Routed via ${config.defaultExitRegion}`
                              : 'Traffic uses direct ISP link'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !tunnelActive;
                            setTunnelActive(next);
                            setActiveTileIds((p) => ({ ...p, 'vpn-tile': next }));
                          }}
                          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                            tunnelActive
                              ? 'bg-blue-600 text-white hover:bg-blue-700'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                          }`}
                          aria-label={tunnelActive ? 'Pause tunnel' : 'Start tunnel'}
                        >
                          {tunnelActive ? (
                            <Shield className="w-5 h-5" />
                          ) : (
                            <ShieldOff className="w-5 h-5" />
                          )}
                        </button>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Mode</span>
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          Unprivileged VpnService
                        </span>
                      </div>
                    </div>

                    {/* Exit Region Picker */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Exit region
                        </span>
                        <button
                          type="button"
                          onClick={handleCycleExit}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <RotateCw className="w-3 h-3" />
                          Rotate
                        </button>
                      </div>
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
                        {EXIT_REGIONS.map((region) => {
                          const selected = config.defaultExitRegion === region.label;
                          return (
                            <button
                              key={region.id}
                              type="button"
                              onClick={() =>
                                onChangeConfig({ ...config, defaultExitRegion: region.label })
                              }
                              className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors ${
                                selected
                                  ? 'bg-blue-50/70 dark:bg-blue-950/40'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <div>
                                <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                  {region.label}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {region.provider} · {region.hops}
                                </div>
                              </div>
                              {selected ? (
                                <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                              ) : (
                                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Guard Toggles */}
                    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !dnsShieldActive;
                          setDnsShieldActive(next);
                          setActiveTileIds((p) => ({ ...p, 'dns-tile': next }));
                        }}
                        className="w-full px-3.5 py-3 flex items-center justify-between text-left"
                      >
                        <div>
                          <div className="text-xs font-medium">DNS-over-HTTPS Shield</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Encrypt domain lookups
                          </div>
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            dnsShieldActive
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {dnsShieldActive ? 'On' : 'Off'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !killSwitchActive;
                          setKillSwitchActive(next);
                          setActiveTileIds((p) => ({ ...p, 'kill-tile': next }));
                          onChangeConfig({ ...config, enableKillSwitch: next });
                        }}
                        className="w-full px-3.5 py-3 flex items-center justify-between text-left"
                      >
                        <div>
                          <div className="text-xs font-medium">Strict Kill Switch</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Drop traffic if tunnel stops
                          </div>
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            killSwitchActive
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {killSwitchActive ? 'On' : 'Off'}
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {phoneTab === 'firewall' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="Filter apps..."
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    />
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900">
                      {(['all', 'tunnel', 'bypass', 'block'] as const).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setAppFilter(key)}
                          className={`flex-1 py-1.5 text-[11px] font-medium rounded-md capitalize transition-colors ${
                            appFilter === key
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {key}
                        </button>
                      ))}
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      {filteredApps.length === 0 ? (
                        <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                          No apps match that filter.
                        </div>
                      ) : (
                        filteredApps.map((app) => (
                          <div
                            key={app.id}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">{app.appName}</div>
                              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                                {app.packageName}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => cycleAppPolicy(app.id)}
                              className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors ${
                                app.policy === 'tunnel'
                                  ? 'bg-blue-600 text-white'
                                  : app.policy === 'bypass'
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                                    : 'bg-red-600 text-white'
                              }`}
                            >
                              {app.policy === 'block' ? (
                                <WifiOff className="w-3 h-3" />
                              ) : (
                                <Wifi className="w-3 h-3" />
                              )}
                              <span className="capitalize">{app.policy}</span>
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 px-1">
                      Tap a rule to cycle between tunnel, bypass, and block.
                    </p>
                  </div>
                )}

                {phoneTab === 'tiles' && (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-600 dark:text-slate-400 px-1">
                      Android Quick Settings shade preview ({enabledTiles.length} active)
                    </div>
                    {enabledTiles.length === 0 ? (
                      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-xs text-slate-500 text-center">
                        No Quick Settings tiles enabled. Turn some on in the Permissions tab.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5">
                        {enabledTiles.map((tile) => {
                          const isActive = Boolean(activeTileIds[tile.id]);
                          return (
                            <button
                              key={tile.id}
                              type="button"
                              onClick={() => toggleTile(tile)}
                              className={`p-3 rounded-2xl text-left transition-colors border ${
                                isActive
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              <div className="text-xs font-semibold truncate">{tile.label}</div>
                              <div
                                className={`text-[10px] mt-1 truncate ${
                                  isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {tile.id === 'rotate-tile'
                                  ? config.defaultExitRegion
                                  : isActive
                                    ? 'Active'
                                    : 'Off'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 text-[11px] text-slate-600 dark:text-slate-400">
                      Each tile maps to a native <code className="font-mono">TileService</code>{' '}
                      entry inside the exported debug APK manifest.
                    </div>
                  </div>
                )}

                {phoneTab === 'settings' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">App name</span>
                        <span className="font-medium truncate">{config.appName}</span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Package ID</span>
                        <span className="font-mono text-[11px] truncate">
                          {config.packageName}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Version</span>
                        <span className="font-mono tabular-nums">
                          {config.versionName} ({config.versionCode})
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Cleartext HTTP</span>
                        <span className="font-medium">
                          {config.usesCleartextTraffic ? 'Allowed' : 'Blocked'}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Auto-start</span>
                        <span className="font-medium">
                          {config.enableBootAutoStart ? 'On boot' : 'Manual'}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Root required</span>
                        <span className="font-medium">No</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Navigation inside Android Preview */}
              <div className="grid grid-cols-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {(
                  [
                    { id: 'tunnel', label: 'Tunnel', icon: Shield },
                    { id: 'firewall', label: 'Apps', icon: Sliders },
                    { id: 'tiles', label: 'Tiles', icon: LayoutGrid },
                    { id: 'settings', label: 'Info', icon: Settings },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = phoneTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPhoneTab(item.id)}
                      className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right: App Identity Editor + Structural Diff vs Original Pasted Manifest */}
      <section className="lg:col-span-7 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Redesigned native Android app
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                Built with a new name, package identity, and unprivileged Kotlin/Compose
                architecture — distinct from the pasted <span className="font-mono text-xs">tordnscrypt</span> manifest.
              </p>
            </div>
            <button
              type="button"
              onClick={onExportZip}
              disabled={isExporting}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Preparing ZIP...' : 'Export Debug APK Project'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                App name
              </span>
              <input
                type="text"
                value={config.appName}
                onChange={(e) => onChangeConfig({ ...config, appName: e.target.value })}
                className="mt-1.5 w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Android package name
              </span>
              <input
                type="text"
                value={config.packageName}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    packageName: e.target.value.replace(/\s+/g, ''),
                  })
                }
                className="mt-1.5 w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Version name
              </span>
              <input
                type="text"
                value={config.versionName}
                onChange={(e) => onChangeConfig({ ...config, versionName: e.target.value })}
                className="mt-1.5 w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Version code
              </span>
              <input
                type="number"
                min={1}
                value={config.versionCode}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    versionCode: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="mt-1.5 w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Routing mode
              </span>
              <select
                value={config.routingMode}
                onChange={(e) =>
                  onChangeConfig({ ...config, routingMode: e.target.value as RoutingMode })
                }
                className="mt-1.5 w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <option value="wireguard-doh">WireGuard + DNS-over-HTTPS</option>
                <option value="doh-only">Encrypted DNS Only</option>
                <option value="socks5-bridge">SOCKS5 Local Bridge</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Min SDK
                </span>
                <input
                  type="number"
                  min={21}
                  max={36}
                  value={config.minSdk}
                  onChange={(e) =>
                    onChangeConfig({
                      ...config,
                      minSdk: Math.min(36, Math.max(21, Number(e.target.value) || 26)),
                    })
                  }
                  className="mt-1.5 w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Target SDK
                </span>
                <input
                  type="number"
                  min={26}
                  max={37}
                  value={config.targetSdk}
                  onChange={(e) =>
                    onChangeConfig({
                      ...config,
                      targetSdk: Math.min(37, Math.max(26, Number(e.target.value) || 36)),
                    })
                  }
                  className="mt-1.5 w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
              </label>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-3 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableBootAutoStart}
                onChange={(e) =>
                  onChangeConfig({ ...config, enableBootAutoStart: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600"
              />
              <span>Auto-start on boot</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.usesCleartextTraffic}
                onChange={(e) =>
                  onChangeConfig({ ...config, usesCleartextTraffic: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600"
              />
              <span>Allow cleartext HTTP</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.leanbackSupport}
                onChange={(e) =>
                  onChangeConfig({ ...config, leanbackSupport: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600"
              />
              <span>Android TV Leanback launcher</span>
            </label>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-slate-500" />
              <h2 className="text-base font-display font-semibold">
                How {config.appName || 'CloakRoute'} differs from the pasted code
              </h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-6 font-medium">Area</th>
                  <th className="py-2.5 px-4 font-medium">Pasted manifest</th>
                  <th className="py-2.5 px-6 font-medium">{config.appName || 'CloakRoute'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ARCHITECTURE_DIFF_ROWS.map((row) => (
                  <tr
                    key={row.aspect}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.aspect}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {row.original}
                    </td>
                    <td className="py-3 px-6 text-slate-900 dark:text-slate-100 font-medium">
                      {row.cloakroute.replace('CloakRoute', config.appName || 'CloakRoute').replace('org.cloakroute.netguard', config.packageName)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
