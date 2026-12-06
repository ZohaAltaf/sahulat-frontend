import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Label, Spinner, TextInput } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePageReveal } from '../hooks/useGsapAnimations';

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef(null);
  const [serverError, setServerError] = useState(null);

  usePageReveal(containerRef, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const signedInUser = await login(values.email, values.password);
      const from = location.state?.from;
      if (from) {
        navigate(from, { replace: true });
      } else if (signedInUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (signedInUser.role === 'provider') {
        navigate('/provider', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message || 'Unable to sign in. Check your credentials.';
      setServerError(msg);
    }
  };

  return (
    <div ref={containerRef} className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <Card className="gsap-reveal">
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-charcoal">{t('loginTitle')}</h1>
            <p className="mt-1 text-sm text-stone-muted">
              Sign in with your Customer, Provider, or Admin account.
            </p>
          </div>

          {serverError && <Alert color="failure">{serverError}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="login-email" className="mb-1.5 block text-charcoal">
                Email Address
              </Label>
              <TextInput
                id="login-email"
                type="email"
                placeholder="name@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="login-password" className="mb-1.5 block text-charcoal">
                Password
              </Label>
              <TextInput
                id="login-password"
                type="password"
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' },
                })}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" color="default" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Spinner size="sm" className="me-2" />}
              {t('navLogin')}
            </Button>
          </form>

          <p className="border-t border-warm-border pt-4 text-center text-sm text-stone-muted">
            New to Sahulat?{' '}
            <Link to="/register" className="font-semibold text-emerald-brand hover:underline">
              {t('navRegister')}
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
