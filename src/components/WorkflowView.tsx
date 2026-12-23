import { useMemo, useState } from 'react';
import { Copy, Download, FileCode, FolderGit2, Terminal, Laptop } from 'lucide-react';
import { buildAndroidProjectFiles } from '../lib/androidProjectGenerator';
import { AppConfig, PermissionItem, TileItem } from '../types/project';

interface WorkflowViewProps {
  config: AppConfig;
  permissions: PermissionItem[];
  tiles: TileItem[];
  customManifest?: string;
  onExportZip: () => void;
  isExporting: boolean;
}

type GuideTab = 'github' | 'studio' | 'cli';

export function WorkflowView({
  config,
  permissions,
  tiles,
  customManifest,
  onExportZip,
  isExporting,
}: WorkflowViewProps) {
  const files = useMemo(
    () => buildAndroidProjectFiles(config, permissions, tiles, customManifest),
    [config, permissions, tiles, customManifest]
  );

  const [selectedPath, setSelectedPath] = useState(files[0]?.path ?? '');
  const [guideTab, setGuideTab] = useState<GuideTab>('github');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopyFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownloadFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Direct, Honest Build Overview */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-1.5">
          <h1 className="text-xl font-display font-semibold tracking-tight">
            Native Android Debug APK workflow
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            This web sandbox cannot run the Android SDK, JDK, or Gradle compiler directly, so it
            generates a complete native Kotlin and Jetpack Compose project for{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {config.appName}
            </strong>{' '}
            (<span className="font-mono text-xs">{config.packageName}</span>) with a GitHub Actions
            workflow that compiles a real <span className="font-mono text-xs">app-debug.apk</span>{' '}
            artifact (not a web APK).
          </p>
        </div>

        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="px-4 py-2.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Bundling ZIP...' : 'Download Gradle Project (.zip)'}
        </button>
      </section>

      {/* Step-by-Step Build Options */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-display font-semibold">How to compile app-debug.apk</h2>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950">
            {(
              [
                { id: 'github', label: 'GitHub Actions', icon: FolderGit2 },
                { id: 'studio', label: 'Android Studio', icon: Laptop },
                { id: 'cli', label: 'CLI', icon: Terminal },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGuideTab(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    guideTab === item.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {guideTab === 'github' && (
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside leading-relaxed">
            <li>Download and unzip the generated project archive.</li>
            <li>Push the extracted files to a new GitHub repository on the <code className="font-mono text-xs">main</code> branch.</li>
            <li>
              Open the <strong>Actions</strong> tab and select <strong>Build Native Debug APK</strong> (uses <code className="font-mono text-xs">.github/workflows/build-debug-apk.yml</code>).
            </li>
            <li>
              Wait for <code className="font-mono text-xs">gradle assembleDebug</code> to finish and download the compiled{' '}
              <code className="font-mono text-xs">app-debug.apk</code> artifact.
            </li>
          </ol>
        )}

        {guideTab === 'studio' && (
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside leading-relaxed">
            <li>Download and unzip the generated project archive.</li>
            <li>Open the folder in Android Studio (Ladybug or newer) and let Gradle sync complete.</li>
            <li>
              Select <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong> from the menu.
            </li>
            <li>
              Install <code className="font-mono text-xs">app/build/outputs/apk/debug/app-debug.apk</code> on your device or emulator.
            </li>
          </ol>
        )}

        {guideTab === 'cli' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              On any machine with JDK 17, Android SDK 36, and Gradle 8.10+ installed:
            </p>
            <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
{`unzip ${config.appName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cloakroute'}-android-debug-apk-project.zip -d cloakroute
cd cloakroute
gradle assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk`}
            </pre>
          </div>
        )}
      </section>

      {/* Generated Project File Explorer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-display font-semibold">Project files</span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {files.length} files
            </span>
          </div>
          <div className="max-h-[520px] overflow-y-auto studio-scroll divide-y divide-slate-100 dark:divide-slate-800">
            {files.map((file) => {
              const selected = activeFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-2.5 transition-colors ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-75" />
                  <div className="min-w-0">
                    <div className="text-xs font-mono truncate">{file.path}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {file.language}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-mono font-medium truncate">{activeFile?.path}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {activeFile?.description}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFile}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedPath === activeFile?.path ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                File
              </button>
            </div>
          </div>
          <pre className="p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-6 overflow-x-auto max-h-[520px] studio-scroll">
            <code>{activeFile?.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
