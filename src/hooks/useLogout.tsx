import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from './useAuth';

export function useLogout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [isAsking, setIsAsking] = useState(false);

  const logoutDialog = isAsking && (
    <ConfirmDialog
      title="Log out?"
      message="You will need to sign in again to see your lists."
      confirmLabel="Log out"
      onClose={() => setIsAsking(false)}
      onConfirm={async () => {
        await signOut();
        navigate('/auth');
      }}
    />
  );

  return { requestLogout: () => setIsAsking(true), logoutDialog };
}
