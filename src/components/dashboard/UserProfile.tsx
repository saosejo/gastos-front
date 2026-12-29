import { LogOut, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLogout } from '../../hooks/useLogout';
import { CaptureKeyCard } from '../capture/CaptureKeyCard';
import { buttonStyles, cardStyle } from '../ui/styles';

export function UserProfile() {
  const { user } = useAuth();
  const { requestLogout, logoutDialog } = useLogout();

  if (!user) return null;

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Profile</h1>
      <div className={`${cardStyle} p-5`}>
        <div className="mb-5 flex items-center gap-4">
          <span className="rounded-full bg-blue-100 p-3"><User className="h-6 w-6 text-blue-700" /></span>
          <div className="min-w-0">
            {user.name && <p className="font-semibold text-slate-900">{user.name}</p>}
            <p className="break-all text-sm text-slate-600">{user.email}</p>
          </div>
        </div>
        <button onClick={requestLogout} className={`${buttonStyles.secondary} w-full`}>
          <LogOut className="h-4 w-4" />Log out
        </button>
      </div>
      <div className="mt-4">
        <CaptureKeyCard />
      </div>
      {logoutDialog}
    </div>
  );
}
