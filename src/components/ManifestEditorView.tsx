import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Info,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { PASTED_REFERENCE_MANIFEST } from '../data/defaults';
import {
  AUTOCOMPLETE_SUGGESTIONS,
  analyzeManifest,
  autoRepairManifest,
  translateCodesToNames,
} from '../lib/manifestEngine';
import { AutocompleteSuggestion } from '../types/project';

interface ManifestEditorViewProps {
  manifestText: string;
  onChangeManifest: (next: string) => void;
  onResetToGenerated: () => void;
}

export function ManifestEditorView({
  manifestText,
  onChangeManifest,
  onResetToGenerated,
}: ManifestEditorViewProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [completionFilter, setCompletionFilter] = useState('');

  const diagnostics = useMemo(() => analyzeManifest(manifestText), [manifestText]);
  const lineCount = useMemo(() => manifestText.split('\n').length, [manifestText]);

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
  const infoCount = diagnostics.filter((d) => d.severity === 'info').length;

  const filteredSuggestions = useMemo(() => {
    const q = completionFilter.trim().toLowerCase();
    if (!q) return AUTOCOMPLETE_SUGGESTIONS;
    return AUTOCOMPLETE_SUGGESTIONS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.detail.toLowerCase().includes(q) ||
        s.kind.toLowerCase().includes(q)
    );
  }, [completionFilter]);

  const showToast = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const handleTranslate = () => {
    const result = translateCodesToNames(manifestText);
    if (result.replacements === 0) {
      showToast('All resource IDs and hex flags are already human-readable.');
    } else {
      onChangeManifest(result.text);
      showToast(`Translated ${result.replacements} hex code(s) into named Android references.`);
    }
  };

  const handleAutoRepair = () => {
    const result = autoRepairManifest(manifestText);
    if (result.fixesApplied === 0) {
      showToast('No automatic syntax or security repairs needed.');
    } else {
      onChangeManifest(result.text);
      showToast(`Applied ${result.fixesApplied} automatic fix(es) to AndroidManifest.xml.`);
    }
  };

  const handleLoadReference = () => {
    onChangeManifest(PASTED_REFERENCE_MANIFEST);
    showToast('Loaded pasted reference manifest to inspect errors and translate codes.');
  };

  const handleInsertSuggestion = (item: AutocompleteSuggestion) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeManifest(`${manifestText}\n${item.insertText}`);
      setShowAutocomplete(false);
      return;
    }

    const start = el.selectionStart ?? manifestText.length;
    const end = el.selectionEnd ?? manifestText.length;
    const next =
      manifestText.slice(0, start) + item.insertText + manifestText.slice(end);
    onChangeManifest(next);
    setShowAutocomplete(false);
    setCompletionFilter('');
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + item.insertText.length;
      el.setSelectionRange(cursor, cursor);
    });
    showToast(`Inserted ${item.label}.`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(manifestText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Clipboard copy blocked in this browser.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([manifestText], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AndroidManifest.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const jumpToLine = (line: number) => {
    const el = textareaRef.current;
    if (!el) return;
    const lines = manifestText.split('\n');
    let offset = 0;
    for (let i = 0; i < Math.min(line - 1, lines.length - 1); i++) {
      offset += lines[i].length + 1;
    }
    el.focus();
    el.setSelectionRange(offset, offset + (lines[line - 1]?.length ?? 0));
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTranslate}
            className="px-3 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Translate codes
          </button>
          <button
            type="button"
            onClick={handleAutoRepair}
            className="px-3 py-2 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-fix issues
          </button>
          <button
            type="button"
            onClick={() => setShowAutocomplete((prev) => !prev)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              showAutocomplete
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Smart autocomplete
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadReference}
            className="px-3 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Load pasted snippet
          </button>
          <button
            type="button"
            onClick={() => {
              onResetToGenerated();
              showToast('Restored clean CloakRoute AndroidManifest.xml.');
            }}
            className="px-3 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset clean
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            XML
          </button>
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-xs font-medium text-blue-800 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Main Editor + Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono">app/src/main/AndroidManifest.xml</span>
            <span className="font-mono tabular-nums">{lineCount} lines · Ctrl+Space for snippets</span>
          </div>

          {showAutocomplete && (
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={completionFilter}
                  onChange={(e) => setCompletionFilter(e.target.value)}
                  placeholder="Search Android XML tags, permissions, or services..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                />
                <button
                  type="button"
                  onClick={() => setShowAutocomplete(false)}
                  className="px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto studio-scroll">
                {filteredSuggestions.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleInsertSuggestion(item)}
                    className="text-left p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors"
                  >
                    <div className="text-xs font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {item.kind} · {item.detail}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="relative flex bg-slate-950 text-slate-100">
            <div
              aria-hidden="true"
              className="select-none py-4 px-3 text-right font-mono text-xs leading-6 text-slate-500 bg-slate-900/60 border-r border-slate-800 tabular-nums shrink-0"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={manifestText}
              onChange={(e) => onChangeManifest(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
                  e.preventDefault();
                  setShowAutocomplete(true);
                }
              }}
              spellCheck={false}
              aria-label="AndroidManifest.xml editor"
              className="w-full min-h-[540px] p-4 font-mono text-xs leading-6 bg-slate-950 text-slate-100 resize-y focus:outline-none studio-scroll whitespace-pre overflow-x-auto"
            />
          </div>
        </div>

        {/* Diagnostics Sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold">Manifest validation</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {errorCount} err · {warningCount} warn · {infoCount} info
            </span>
          </div>

          <div className="max-h-[540px] overflow-y-auto studio-scroll divide-y divide-slate-100 dark:divide-slate-800">
            {diagnostics.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-green-600 mx-auto" />
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Manifest looks clean
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No malformed tags, raw @7F hex IDs, deprecated storage flags, or missing closing
                  tags detected.
                </p>
              </div>
            ) : (
              diagnostics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToLine(item.line)}
                  className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    {item.severity === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    ) : item.severity === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 tabular-nums">
                        Line {item.line} · {item.code}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {item.detail}
                      </p>
                      {item.suggestion && (
                        <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-1 font-medium">
                          {item.suggestion}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
