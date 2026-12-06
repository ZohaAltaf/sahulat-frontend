import { Link, Navigate, useLocation } from 'react-router-dom';
import { Alert, Button, Spinner } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-stone-muted">
          <Spinner size="lg" color="success" />
          <span className="text-sm font-medium">Verifying your Sahulat session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeRoute =
      user.role === 'admin' ? '/admin' : user.role === 'provider' ? '/provider' : '/dashboard';

    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <Alert color="warning">
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Restricted Workspace
            </h2>
            <p className="text-sm text-stone-muted">
              You are signed in as <strong className="text-charcoal">{user.role}</strong>. This view
              requires {allowedRoles.join(' or ')} permissions.
            </p>
            <div>
              <Button as={Link} to={homeRoute} size="sm" color="default">
                Go to Your Dashboard
              </Button>
            </div>
          </div>
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
}
