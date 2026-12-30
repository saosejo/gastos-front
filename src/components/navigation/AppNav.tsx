import { NavLink } from 'react-router-dom';
import { Inbox, LogOut, User, Wallet } from 'lucide-react';
import { useCaptures } from '../../hooks/useCaptures';
import { useLogout } from '../../hooks/useLogout';

const LINKS = [
  { to: '/lists', label: 'Lists', Icon: Wallet },
  { to: '/inbox', label: 'Inbox', Icon: Inbox },
  { to: '/profile', label: 'Profile', Icon: User },
];

/** Bottom tabs on phones, a sidebar on large screens. */
export function AppNav({ email }: { email: string }) {
  const { requestLogout, logoutDialog } = useLogout();
  const { pendingCount } = useCaptures();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-t-0 lg:p-4">
      <p className="hidden px-3 py-2 text-lg font-bold text-slate-900 lg:block">ExpenseTracker</p>
      <ul className="flex lg:mt-4 lg:flex-col lg:gap-1">
        {LINKS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1 lg:flex-none">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm ${
                  isActive ? 'text-blue-700 lg:bg-blue-50' : 'text-slate-500 hover:text-slate-900 lg:hover:bg-slate-50'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
              {to === '/inbox' && pendingCount > 0 && (
                <span className="absolute left-1/2 top-1.5 ml-1 min-w-5 rounded-full bg-blue-600 px-1.5 text-center text-xs font-semibold leading-5 text-white lg:static lg:ml-auto">
                  {pendingCount}<span className="sr-only"> pending</span>
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto hidden lg:block">
        <p className="truncate px-3 py-2 text-sm text-slate-500" title={email}>{email}</p>
        <button onClick={requestLogout} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700">
          <LogOut className="h-5 w-5" />Log out
        </button>
      </div>
      {logoutDialog}
    </nav>
  );
}
