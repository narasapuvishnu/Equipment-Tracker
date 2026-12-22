import { NavLink } from 'react-router-dom';
import {
  Activity,
  Boxes,
  Compass,
  LayoutDashboard,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/equipment', label: 'Equipment Inventory', icon: Boxes },
  { to: '/activity', label: 'Activity Log', icon: Activity },
];

export function Sidebar({ mobileOpen, onClose }) {
  const content = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-navy-700/80 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ocean-600/20 text-marine-400 ring-1 ring-marine-500/40">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">EyeROV</p>
            <p className="text-[11px] font-medium text-slate-400">Equipment Tracker</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-ocean-600/20 text-white ring-1 ring-ocean-500/40'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0 text-marine-400" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-navy-700/80 p-4">
        <div className="rounded-lg bg-navy-800/80 p-3">
          <p className="text-xs font-semibold text-slate-200">Marine Operations</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Shared ROV hardware inventory with real-time WebSocket synchronization.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{content}</aside>
        </div>
      ) : null}
    </>
  );
}
