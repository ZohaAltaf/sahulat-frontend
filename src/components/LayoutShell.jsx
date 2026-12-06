import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Menu, X } from 'lucide-react';
import { Alert, Button } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { NavbarNotificationBell } from './NavbarNotificationBell';

export function LayoutShell({ children }) {
  const { user, logout, authNotice, clearAuthNotice } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const { liveBanner, dismissLiveBanner } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = (() => {
    if (!user) {
      return [
        { to: '/', label: t('navServices') },
        { to: '/articles', label: t('navArticles') },
        { to: '/track/SH-2026-0001', label: t('trackBooking') },
        { to: '/safety', label: t('navSafety') },
        { to: '/login', label: t('navLogin') },
      ];
    }
    if (user.role === 'provider') {
      return [
        { to: '/provider', label: t('navProvider') },
        { to: '/provider/onboarding', label: t('navOnboarding') },
        { to: '/articles', label: t('navArticles') },
        { to: '/', label: t('navServices') },
      ];
    }
    if (user.role === 'admin') {
      return [
        { to: '/admin', label: t('navAdmin') },
        { to: '/admin/articles', label: t('navAdminArticles') },
        { to: '/articles', label: t('navArticles') },
        { to: '/', label: t('navServices') },
      ];
    }
    return [
      { to: '/dashboard', label: t('navDashboard') },
      { to: '/', label: t('navServices') },
      { to: '/articles', label: t('navArticles') },
      { to: '/bookings', label: t('navBookings') },
      { to: '/wallet', label: t('navWallet') },
    ];
  })();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-charcoal">
      <header className="sticky top-0 z-40 border-b border-warm-border bg-porcelain/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-emerald-brand whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 underline-offset-4 ${
                  isActive(link.to)
                    ? 'text-emerald-brand font-semibold underline'
                    : 'text-stone-muted hover:text-charcoal hover:underline'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-warm-border bg-white px-3 text-xs font-medium text-charcoal transition-colors hover:bg-ivory whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Toggle English or Urdu language"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-brand" />
              <span>{t('languageLabel')}</span>
            </button>

            {user ? (
              <>
                <NavbarNotificationBell />
                <Button size="sm" color="light" onClick={logout} className="hidden sm:inline-flex">
                  <LogOut className="me-1.5 h-3.5 w-3.5" />
                  {t('navLogout')}
                </Button>
              </>
            ) : (
              <Button size="sm" color="default" onClick={() => navigate('/register')}>
                {t('navRegister')}
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-warm-border bg-white text-charcoal md:hidden cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-warm-border bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive(link.to)
                      ? 'bg-emerald-soft text-emerald-brand'
                      : 'text-charcoal hover:bg-porcelain'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="mt-1 rounded-lg border border-warm-border px-3 py-2 text-start text-sm font-medium text-red-700"
                >
                  {t('navLogout')}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {authNotice && (
          <div className="mt-4">
            <Alert color="warning" onDismiss={clearAuthNotice}>
              <span className="font-medium">{authNotice}</span>
            </Alert>
          </div>
        )}

        {liveBanner && (
          <div className="mt-4">
            <Alert color="info" onDismiss={dismissLiveBanner}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-charcoal">{liveBanner.title}: </span>
                  <span className="text-stone-muted">{liveBanner.message}</span>
                </div>
                {liveBanner.articleId && (
                  <Link
                    to={
                      liveBanner.type === 'article_review'
                        ? '/admin/articles'
                        : `/articles/${liveBanner.articleId}`
                    }
                    onClick={dismissLiveBanner}
                    className="text-xs font-semibold text-emerald-brand underline"
                  >
                    {liveBanner.type === 'article_review' ? 'Open Admin Articles' : 'Open Article'}
                  </Link>
                )}
                {liveBanner.trackingNumber && (
                  <Link
                    to={`/track/${liveBanner.trackingNumber}`}
                    onClick={dismissLiveBanner}
                    className="font-mono text-xs font-semibold text-emerald-brand underline"
                  >
                    View {liveBanner.trackingNumber}
                  </Link>
                )}
              </div>
            </Alert>
          </div>
        )}
      </div>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-warm-border bg-white/70">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-stone-muted sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-bold text-emerald-brand">{t('brand')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('tagline')}</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-charcoal">
              {t('navServices')}
            </Link>
            <Link to="/articles" className="hover:text-charcoal">
              {t('navArticles')}
            </Link>
            <Link to="/track/SH-2026-0001" className="hover:text-charcoal">
              {t('trackBooking')}
            </Link>
            <Link to="/safety" className="hover:text-charcoal">
              {t('navSafety')}
            </Link>
            <span>© 2026 Sahulat Marketplace</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
