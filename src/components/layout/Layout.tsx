import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { CapturesProvider } from '../capture/CapturesProvider';
import { AppNav } from '../navigation/AppNav';

export function Layout() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <CapturesProvider>
      <div className="min-h-screen bg-slate-50">
        <AppNav email={user.email} />
        <main className="pb-24 lg:pb-0 lg:pl-60">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </CapturesProvider>
  );
}
