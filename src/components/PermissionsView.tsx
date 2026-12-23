import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PermissionItem, TileItem } from '../types/project';

interface PermissionsViewProps {
  permissions: PermissionItem[];
  onChangePermissions: (next: PermissionItem[]) => void;
  tiles: TileItem[];
  onChangeTiles: (next: TileItem[]) => void;
}

export function PermissionsView({
  permissions,
  onChangePermissions,
  tiles,
  onChangeTiles,
}: PermissionsViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'enabled' | 'recommended' | 'avoid'>('all');
  const [newTileLabel, setNewTileLabel] = useState('');
  const [newTileClass, setNewTileClass] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return permissions.filter((item) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'enabled' && item.enabled) ||
        (filter === 'recommended' && item.status === 'recommended') ||
        (filter === 'avoid' && item.status === 'avoid');
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [permissions, search, filter]);

  const togglePermission = (id: string) => {
    onChangePermissions(
      permissions.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const applyRecommendedOnly = () => {
    onChangePermissions(
      permissions.map((item) => ({ ...item, enabled: item.status === 'recommended' }))
    );
  };

  const toggleTileEnabled = (id: string) => {
    onChangeTiles(
      tiles.map((tile) => (tile.id === id ? { ...tile, enabled: !tile.enabled } : tile))
    );
  };

  const removeTile = (id: string) => {
    onChangeTiles(tiles.filter((tile) => tile.id !== id));
  };

  const handleAddTile = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newTileLabel.trim();
    if (!label) return;
    const rawClass =
      newTileClass.trim() ||
      `${label.replace(/[^a-zA-Z0-9]+/g, '')}TileService`;
    const className = rawClass.endsWith('TileService') ? rawClass : `${rawClass}TileService`;

    onChangeTiles([
      ...tiles,
      {
        id: `tile-${Date.now()}`,
        className: className.charAt(0).toUpperCase() + className.slice(1),
        label,
        summary: 'Custom Quick Settings toggle service',
        enabled: true,
        toggleable: true,
      },
    ]);
    setNewTileLabel('');
    setNewTileClass('');
  };

  const enabledCount = permissions.filter((p) => p.enabled).length;

  return (
    <div className="space-y-8">
      {/* Permissions Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-display font-semibold tracking-tight">
              Android permissions
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              <span className="font-mono tabular-nums">{enabledCount}</span> of{' '}
              <span className="font-mono tabular-nums">{permissions.length}</span> active · Changes
              update both the manifest and exported debug APK project.
            </p>
          </div>
          <button
            type="button"
            onClick={applyRecommendedOnly}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Apply recommended set
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'enabled', label: 'Enabled' },
                { id: 'recommended', label: 'Recommended' },
                { id: 'avoid', label: 'Avoid' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search permission name or purpose..."
            className="w-full sm:w-72 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-6 font-medium">Permission</th>
                <th className="py-3 px-4 font-medium">Translated name & purpose</th>
                <th className="py-3 px-4 font-medium">Recommendation</th>
                <th className="py-3 px-6 font-medium text-right">Include</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No permissions match your current search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-6 align-top">
                      <div className="font-mono text-[11px] font-medium text-slate-900 dark:text-slate-100">
                        {item.name.replace('android.permission.', '')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.category}
                        {item.maxSdk ? ` · maxSdk ${item.maxSdk}` : ''}
                        {item.flagsHex ? ` · ${item.flagsHex} → ${item.flagsName}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-md">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {item.label}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.description}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Note: {item.note}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span
                        className={`font-medium capitalize ${
                          item.status === 'recommended'
                            ? 'text-green-700 dark:text-green-400'
                            : item.status === 'optional'
                              ? 'text-slate-600 dark:text-slate-300'
                              : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 align-top text-right">
                      <button
                        type="button"
                        onClick={() => togglePermission(item.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          item.enabled
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {item.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Settings Tiles Manager */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-display font-semibold">Quick Settings tiles</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Configure Android shade <code className="font-mono text-xs">TileService</code> entries
            generated inside <code className="font-mono text-xs">CloakTileServices.kt</code>.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          {tiles.map((tile) => (
            <div
              key={tile.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {tile.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">.tiles.{tile.className}</span> · {tile.summary}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleTileEnabled(tile.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    tile.enabled
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tile.enabled ? 'Active' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => removeTile(tile.id)}
                  aria-label={`Remove ${tile.label} tile`}
                  className="p-1.5 text-slate-500 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddTile} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          <input
            type="text"
            value={newTileLabel}
            onChange={(e) => setNewTileLabel(e.target.value)}
            placeholder="Tile label (e.g. Strict Mode)"
            className="sm:col-span-5 px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <input
            type="text"
            value={newTileClass}
            onChange={(e) => setNewTileClass(e.target.value)}
            placeholder="Class name (optional, e.g. StrictModeTileService)"
            className="sm:col-span-5 px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add tile
          </button>
        </form>
      </section>
    </div>
  );
}
