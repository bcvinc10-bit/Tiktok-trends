import {
  Activity,
  AudioWaveform,
  BookmarkCheck,
  FileText,
  X,
} from 'lucide-react';
import type { OsintScanResult, WorkspaceView } from '../types';

interface SidebarNavProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  recentScans: OsintScanResult[];
  activeScanId: string | null;
  onSelectScan: (scan: OsintScanResult) => void;
  savedScriptsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: typeof Activity;
}> = [
  { id: 'scanner', label: 'Trend Scanner', icon: Activity },
  { id: 'audio', label: 'Audio Forensics', icon: AudioWaveform },
  { id: 'studio', label: 'Script Studio', icon: FileText },
  { id: 'library', label: 'Saved Library', icon: BookmarkCheck },
];

export default function SidebarNav({
  activeView,
  onSelectView,
  recentScans,
  activeScanId,
  onSelectScan,
  savedScriptsCount,
  mobileOpen,
  onCloseMobile,
}: SidebarNavProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100 select-none">
      <div className="flex h-14 items-center justify-between border-b border-slate-800 px-5">
        <button
          type="button"
          onClick={() => {
            onSelectView('scanner');
            onCloseMobile();
          }}
          className="text-left text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-rose-500"
        >
          PulseScope
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Primary Workspace">
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-rose-500 ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-rose-500' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'library' && savedScriptsCount > 0 && (
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {savedScriptsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 border-t border-slate-800 pt-5">
          <p className="px-3 text-xs font-medium text-slate-400">
            Recent Scans
          </p>
          {recentScans.length === 0 ? (
            <p className="mt-3 px-3 text-xs leading-relaxed text-slate-500">
              Completed niche and URL scans appear here for quick recall.
            </p>
          ) : (
            <div className="mt-2 space-y-1">
              {recentScans.slice(0, 6).map((scan) => {
                const isSelected = scan.id === activeScanId && activeView === 'scanner';
                return (
                  <button
                    key={scan.id}
                    type="button"
                    onClick={() => {
                      onSelectScan(scan);
                      onSelectView('scanner');
                      onCloseMobile();
                    }}
                    className={`flex w-full flex-col rounded-md px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-rose-500 ${
                      isSelected
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    <span className="truncate text-xs font-medium">{scan.query}</span>
                    <span className="mt-0.5 truncate font-mono text-[11px] text-slate-400 tabular-nums">
                      {scan.region} · {scan.trends.length} trends
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <div className="border-t border-slate-800 px-5 py-4 text-xs text-slate-400">
        <p className="font-medium text-slate-300">TikTok OSINT Workspace</p>
        <p className="mt-0.5 text-slate-500">Search-grounded intelligence</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-slate-800">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shrink-0">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
