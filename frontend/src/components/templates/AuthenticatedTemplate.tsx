import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../contexts/useAuth';
import { ROUTES } from '../../routes';

export function AuthenticatedTemplate({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!token) {
      navigate(ROUTES.SIGN_IN, { replace: true });
    }
  }, [token, loading, navigate]);

  if (loading) {
    return null; // or a spinner
  }

  if (!token) {
    return null;
  }

  return <>{children}</>;
}
