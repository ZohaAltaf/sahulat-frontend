import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Label, Select, Spinner, TextInput } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { authApi } from '../services/api/sahulatApi';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [serverError, setServerError] = useState(null);
  const [adminSetupNeeded, setAdminSetupNeeded] = useState(false);

  usePageReveal(containerRef, []);

  useEffect(() => {
    authApi
      .getAdminSetupStatus()
      .then((res) => setAdminSetupNeeded(res.adminSetupNeeded))
      .catch(() => setAdminSetupNeeded(false));
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: 'customer',
      city: 'Lahore',
      area: 'Gulberg III',
      phone: '+92 300 4567890',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const created = await registerUser(values);
      if (created.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (created.role === 'provider') {
        navigate('/provider/onboarding', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message || 'Registration failed. Please review your details.';
      setServerError(msg);
    }
  };

  return (
    <div ref={containerRef} className="mx-auto max-w-lg px-4 py-10 sm:py-14">
      <Card className="gsap-reveal">
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-charcoal">{t('registerTitle')}</h1>
            <p className="mt-1 text-sm text-stone-muted">
              Join as a Customer, Service Provider, or authorized Admin.
            </p>
          </div>

          {serverError && <Alert color="failure">{serverError}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="reg-role" className="mb-1.5 block text-charcoal">
                Account Role
              </Label>
              <Select id="reg-role" {...register('role', { required: true })}>
                <option value="customer">{t('roleCustomer')}</option>
                <option value="provider">{t('roleProvider')}</option>
                <option value="admin">{t('roleAdmin')}</option>
              </Select>
            </div>

            {selectedRole === 'admin' && (
              <div className="rounded-xl border border-heather/30 bg-heather-soft/50 p-4">
                <Label htmlFor="reg-invite" className="mb-1.5 block text-charcoal">
                  {adminSetupNeeded
                    ? 'Claim Initial Admin Invite Code (First-Run Setup)'
                    : t('adminInviteCode')}
                </Label>
                <TextInput
                  id="reg-invite"
                  type="password"
                  placeholder={
                    adminSetupNeeded
                      ? 'Create a 6+ character invite code for admins'
                      : 'Enter authorized Admin Invite Code'
                  }
                  {...register('adminInviteCode', {
                    required: 'Admin Invite Code is required for Admin registration',
                    minLength: { value: 6, message: 'Invite code must be at least 6 characters' },
                  })}
                />
                {adminSetupNeeded && (
                  <p className="mt-1.5 text-xs text-stone-muted">
                    No admin account exists yet. The code you enter here becomes the server-verified
                    Admin Invite Code for future admin signups.
                  </p>
                )}
                {errors.adminInviteCode && (
                  <p className="mt-1 text-xs text-red-700">{errors.adminInviteCode.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="reg-name" className="mb-1.5 block text-charcoal">
                  Full Name
                </Label>
                <TextInput
                  id="reg-name"
                  placeholder="Ayesha Malik"
                  {...register('name', {
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'Name is too short' },
                  })}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="reg-phone" className="mb-1.5 block text-charcoal">
                  Phone Number
                </Label>
                <TextInput
                  id="reg-phone"
                  placeholder="+92 300 4567890"
                  {...register('phone', { required: 'Phone is required' })}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="reg-email" className="mb-1.5 block text-charcoal">
                Email Address
              </Label>
              <TextInput
                id="reg-email"
                type="email"
                placeholder="ayesha@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="reg-city" className="mb-1.5 block text-charcoal">
                  City
                </Label>
                <Select id="reg-city" {...register('city', { required: true })}>
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="reg-area" className="mb-1.5 block text-charcoal">
                  Neighborhood / Area
                </Label>
                <TextInput
                  id="reg-area"
                  placeholder="Gulberg III"
                  {...register('area', { required: 'Area is required' })}
                />
                {errors.area && (
                  <p className="mt-1 text-xs text-red-700">{errors.area.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="reg-password" className="mb-1.5 block text-charcoal">
                Password
              </Label>
              <TextInput
                id="reg-password"
                type="password"
                placeholder="Minimum 6 characters"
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
              {t('navRegister')}
            </Button>
          </form>

          <p className="border-t border-warm-border pt-4 text-center text-sm text-stone-muted">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-emerald-brand hover:underline">
              {t('navLogin')}
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
