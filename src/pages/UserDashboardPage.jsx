import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Alert, Badge, Button, Card, Spinner } from 'flowbite-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { StatusBadge } from '../components/StatusStepper';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal, useStaggerCards } from '../hooks/useGsapAnimations';
import { bookingsApi, servicesApi, walletApi } from '../services/api/sahulatApi';

export function UserDashboardPage() {
  const { user, updateWalletBalanceLocal } = useAuth();
  const { t } = useLanguage();
  const { onBookingUpdate } = useSocket();
  const pageRef = useRef(null);

  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState({ balancePkr: user?.walletBalance ?? 0, transactions: [] });
  const [nearbyServices, setNearbyServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);

  usePageReveal(pageRef, []);
  useStaggerCards(pageRef, '.user-dash-card', [bookings.length]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [bkData, walletData, srvData] = await Promise.all([
        bookingsApi.list(),
        walletApi.getWallet(),
        servicesApi.list({ city: user?.city }),
      ]);
      setBookings(bkData);
      setWallet(walletData);
      updateWalletBalanceLocal(walletData.balancePkr);
      setNearbyServices(srvData.slice(0, 3));
    } catch (err) {
      setLoadError(
        err?.response?.data?.message || 'Unable to load dashboard data. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [user?.city, updateWalletBalanceLocal]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    return onBookingUpdate((updated) => {
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    });
  }, [onBookingUpdate]);

  const activeBookings = bookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const paidBookings = bookings.filter((b) => b.paymentStatus === 'Paid');

  return (
    <div ref={pageRef} className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="gsap-reveal flex flex-wrap items-center justify-between gap-4 border-b border-warm-border pb-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-emerald-brand">
            {t('userDashboardLabel')}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-charcoal sm:text-3xl">
            {t('welcomeUser')}, {user?.name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-muted">
            <MapPin className="h-4 w-4 text-emerald-brand" />
            {user?.area}, {user?.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button as={Link} to="/wallet" size="sm" color="light">
            <Wallet className="me-1.5 h-4 w-4 text-emerald-brand" />
            {t('navWallet')}
          </Button>
          <Button as={Link} to="/" size="sm" color="default">
            {t('exploreServices')}
            <ArrowRight className="ms-1.5 h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : loadError ? (
        <Alert color="failure">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{loadError}</span>
            <Button size="xs" color="light" onClick={loadDashboard}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : (
        <>
          {/* Customer KPI Strip */}
          <div className="gsap-reveal grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-warm-border bg-white p-5">
              <div className="flex items-center justify-between text-xs text-stone-muted">
                <span>Active Bookings</span>
                <CalendarClock className="h-4 w-4 text-heather" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-charcoal tabular-nums">
                {activeBookings.length}
              </p>
              <p className="mt-1 text-xs text-stone-muted">Live status tracked</p>
            </div>

            <div className="rounded-2xl border border-warm-border bg-white p-5">
              <div className="flex items-center justify-between text-xs text-stone-muted">
                <span>Completed Services</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-brand" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-charcoal tabular-nums">
                {completedBookings.length}
              </p>
              <p className="mt-1 text-xs text-emerald-brand">Verified providers</p>
            </div>

            <div className="rounded-2xl border border-warm-border bg-emerald-brand p-5 text-white">
              <div className="flex items-center justify-between text-xs text-emerald-soft">
                <span>{t('availableBalance')}</span>
                <Wallet className="h-4 w-4 text-lime-callout" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                PKR {wallet.balancePkr.toLocaleString()}
              </p>
              <Link to="/wallet" className="mt-1 inline-block text-xs text-lime-callout underline">
                Top up or pay
              </Link>
            </div>

            <div className="rounded-2xl border border-warm-border bg-white p-5">
              <div className="flex items-center justify-between text-xs text-stone-muted">
                <span>Official Receipts</span>
                <Receipt className="h-4 w-4 text-emerald-brand" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-charcoal tabular-nums">
                {paidBookings.length}
              </p>
              <p className="mt-1 text-xs text-stone-muted">QR &amp; Idempotency verified</p>
            </div>
          </div>

          {/* Active Bookings & Recent Receipts Split */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-charcoal">
                  Live Service Activity
                </h2>
                <Link
                  to="/bookings"
                  className="text-xs font-semibold text-emerald-brand hover:underline"
                >
                  View all bookings
                </Link>
              </div>

              {bookings.length === 0 ? (
                <Card>
                  <div className="py-6 text-center">
                    <ClipboardList className="mx-auto h-8 w-8 text-stone-muted" />
                    <p className="mt-2 font-display text-base font-semibold text-charcoal">
                      No service requests yet
                    </p>
                    <p className="mt-1 text-xs text-stone-muted">
                      Book a verified electrician, physician, bill runner, or tutor to track it live here.
                    </p>
                    <div className="mt-4 flex justify-center">
                      <Button as={Link} to="/" size="sm" color="default">
                        Browse Services
                      </Button>
                    </div>
                  </div>
                </Card>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 4).map((bk) => (
                    <div
                      key={bk.id}
                      className="user-dash-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-warm-border bg-white p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-brand tabular-nums">
                            {bk.trackingNumber}
                          </span>
                          <StatusBadge status={bk.status} />
                        </div>
                        <p className="font-display text-base font-semibold text-charcoal">
                          {bk.serviceTitle}
                        </p>
                        <p className="text-xs text-stone-muted">
                          {bk.providerName} · {bk.area}, {bk.city}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {bk.paymentStatus === 'Paid' && (
                          <Button
                            size="xs"
                            color="purple"
                            onClick={() => setReceiptBooking(bk)}
                          >
                            <Receipt className="me-1 h-3.5 w-3.5" />
                            Receipt
                          </Button>
                        )}
                        <Link
                          to={`/bookings/${bk.id}`}
                          className="rounded-xl border border-warm-border bg-porcelain px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory"
                        >
                          Track
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Wallet Snapshot & Trust Summary */}
            <div className="space-y-4 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                Recent Wallet Activity
              </h2>
              <Card>
                {wallet.transactions.length === 0 ? (
                  <p className="text-sm text-stone-muted">No wallet transactions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {wallet.transactions.slice(0, 4).map((txn) => (
                      <div
                        key={txn.id}
                        className="flex items-center justify-between border-b border-warm-border/70 pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-charcoal">
                            {txn.description}
                          </p>
                          <p className="font-mono text-[11px] text-stone-muted tabular-nums">
                            {new Date(txn.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            txn.type === 'topup' ? 'text-emerald-brand' : 'text-charcoal'
                          }`}
                        >
                          {txn.type === 'topup' ? '+' : '-'} PKR {txn.amountPkr.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between border-t border-warm-border pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-stone-muted">
                    <ShieldCheck className="h-4 w-4 text-emerald-brand" />
                    Idempotency-Key protected
                  </span>
                  <Link
                    to="/safety"
                    className="text-xs font-semibold text-emerald-brand hover:underline"
                  >
                    Safety Center
                  </Link>
                </div>
              </Card>
            </div>
          </div>

          {/* Recommended Services in User City */}
          <section className="gsap-reveal space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                Popular Verified Services in {user?.city || 'Your City'}
              </h2>
              <Link to="/" className="text-xs font-semibold text-emerald-brand hover:underline">
                Explore full catalog
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {nearbyServices.map((srv) => (
                <div
                  key={srv.id}
                  className="overflow-hidden rounded-2xl border border-warm-border bg-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                    <img
                      src={srv.imageUrl}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-5">
                    <div className="flex items-center justify-between text-xs text-stone-muted">
                      <span>{srv.category}</span>
                      {srv.provider.verified && (
                        <Badge color="success" size="xs">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold text-charcoal">
                      {srv.title}
                    </h3>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-mono text-sm font-bold text-charcoal tabular-nums">
                        PKR {srv.pricePkr.toLocaleString()}
                      </span>
                      <Button as={Link} to="/" size="xs" color="default">
                        Book Now
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <ReceiptModal
        booking={receiptBooking}
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
      />
    </div>
  );
}
