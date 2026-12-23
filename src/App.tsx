import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { ManifestEditorView } from './components/ManifestEditorView';
import { PermissionsView } from './components/PermissionsView';
import { PhonePreviewView } from './components/PhonePreviewView';
import { WorkflowView } from './components/WorkflowView';
import {
  DEFAULT_APP_CONFIG,
  DEFAULT_PERMISSIONS,
  DEFAULT_SPLIT_APPS,
  DEFAULT_TILES,
} from './data/defaults';
import { exportProjectZip } from './lib/androidProjectGenerator';
import { generateCleanManifest } from './lib/manifestEngine';
import { AppConfig, PermissionItem, SplitAppRule, StudioTab, TileItem } from './types/project';

const STORAGE_KEY = 'cloakroute_studio_state_v1';

interface SavedState {
  config: AppConfig;
  permissions: PermissionItem[];
  tiles: TileItem[];
  splitApps: SplitAppRule[];
  darkMode: boolean;
}

function loadSavedState(): Partial<SavedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<SavedState>) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [activeTab, setActiveTab] = useState<StudioTab>('preview');
  const [config, setConfig] = useState<AppConfig>(saved.config ?? DEFAULT_APP_CONFIG);
  const [permissions, setPermissions] = useState<PermissionItem[]>(
    saved.permissions ?? DEFAULT_PERMISSIONS
  );
  const [tiles, setTiles] = useState<TileItem[]>(saved.tiles ?? DEFAULT_TILES);
  const [splitApps, setSplitApps] = useState<SplitAppRule[]>(
    saved.splitApps ?? DEFAULT_SPLIT_APPS
  );
  const [darkMode, setDarkMode] = useState<boolean>(saved.darkMode ?? false);
  const [customManifest, setCustomManifest] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const generatedManifest = useMemo(
    () => generateCleanManifest(config, permissions, tiles),
    [config, permissions, tiles]
  );

  const activeManifest = customManifest ?? generatedManifest;

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      const payload: SavedState = { config, permissions, tiles, splitApps, darkMode };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [config, permissions, tiles, splitApps, darkMode]);

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      await exportProjectZip(config, permissions, tiles, customManifest ?? undefined);
    } finally {
      window.setTimeout(() => setIsExporting(false), 300);
    }
  };

  const navItems: { id: StudioTab; label: string }[] = [
    { id: 'preview', label: 'App Preview' },
    { id: 'manifest', label: 'Manifest Editor' },
    { id: 'permissions', label: 'Permissions' },
    { id: 'workflow', label: 'APK Workflow' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('preview');
            }}
            className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            {config.appName || 'CloakRoute'}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-slate-900 dark:text-slate-100 border-blue-600'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleExportZip}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isExporting ? 'Exporting...' : 'Export Project'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Workspace Toolbar (mobile nav + light/dark toggle) */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex md:hidden items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 overflow-x-auto max-w-full">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono">{config.packageName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {config.versionName} ({config.versionCode})
            </span>
            <span aria-hidden="true">·</span>
            <span>Native Kotlin &amp; Compose project</span>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </div>

        {activeTab === 'preview' && (
          <PhonePreviewView
            config={config}
            onChangeConfig={(next) => {
              setConfig(next);
              if (customManifest !== null) setCustomManifest(null);
            }}
            tiles={tiles}
            splitApps={splitApps}
            onChangeSplitApps={setSplitApps}
            onExportZip={handleExportZip}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'manifest' && (
          <ManifestEditorView
            manifestText={activeManifest}
            onChangeManifest={(next) => setCustomManifest(next)}
            onResetToGenerated={() => setCustomManifest(null)}
          />
        )}

        {activeTab === 'permissions' && (
          <PermissionsView
            permissions={permissions}
            onChangePermissions={(next) => {
              setPermissions(next);
              if (customManifest !== null) setCustomManifest(null);
            }}
            tiles={tiles}
            onChangeTiles={(next) => {
              setTiles(next);
              if (customManifest !== null) setCustomManifest(null);
            }}
          />
        )}

        {activeTab === 'workflow' && (
          <WorkflowView
            config={config}
            permissions={permissions}
            tiles={tiles}
            customManifest={customManifest ?? undefined}
            onExportZip={handleExportZip}
            isExporting={isExporting}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{config.appName || 'CloakRoute'} Studio</span>
          <span>Exports native Android Gradle projects with debug APK CI workflow</span>
        </div>
      </footer>
    </div>
  );
}
