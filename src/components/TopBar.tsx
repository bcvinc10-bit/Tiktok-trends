import { Menu } from 'lucide-react';
import type { WorkspaceView } from '../types';

interface TopBarProps {
  activeView: WorkspaceView;
  activeContextLabel?: string;
  onOpenMobileNav: () => void;
  onCreateScript: () => void;
}

const VIEW_LABELS: Record<WorkspaceView, string> = {
  scanner: 'Trend Scanner',
  audio: 'Audio Forensics',
  studio: 'Script Studio',
  library: 'Saved Library',
};

export default function TopBar({
  activeView,
  activeContextLabel,
  onOpenMobileNav,
  onCreateScript,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-medium text-slate-500 whitespace-nowrap shrink-0">
            Workspace
          </span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
            {VIEW_LABELS[activeView]}
          </span>
          {activeContextLabel && (
            <>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="hidden sm:inline truncate max-w-[240px] text-slate-500">
                {activeContextLabel}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onCreateScript}
          className="rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-rose-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          New Script
        </button>
      </div>
    </header>
  );
}
