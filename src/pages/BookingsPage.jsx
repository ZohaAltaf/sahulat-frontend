import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, FileText, MapPin, Receipt, ShieldCheck, Wallet } from 'lucide-react';
import { Alert, Badge, Button, Card, Spinner } from 'flowbite-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { StatusBadge } from '../components/StatusStepper';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal, useStaggerCards } from '../hooks/useGsapAnimations';
import { bookingsApi, walletApi } from '../services/api/sahulatApi';

export function BookingsPage() {
  const { user, updateWalletBalanceLocal } = useAuth();
  const { t } = useLanguage();
  const { onBookingUpdate } = useSocket();
  const pageRef = useRef(null);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [paymentFeedback, setPaymentFeedback] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);

  const idempotencyKeysRef = useRef({});

  usePageReveal(pageRef, []);
  useStaggerCards(pageRef, '.booking-card', [bookings.length]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await bookingsApi.list();
      setBookings(data);
    } catch (err) {
      setLoadError(
        err?.response?.data?.message || 'Unable to load bookings right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    return onBookingUpdate((updated) => {
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    });
  }, [onBookingUpdate]);

  const handlePayFromWallet = async (booking) => {
    if (!idempotencyKeysRef.current[booking.id]) {
      idempotencyKeysRef.current[booking.id] = crypto.randomUUID();
    }
    const idempotencyKey = idempotencyKeysRef.current[booking.id];
    setPayingId(booking.id);
    setPaymentFeedback(null);

    try {
      const res = await walletApi.payBooking(booking.id, idempotencyKey);
      updateWalletBalanceLocal(res.balancePkr);
      setBookings((prev) => prev.map((b) => (b.id === res.booking.id ? res.booking : b)));
      setPaymentFeedback({
        type: res.duplicate ? 'info' : 'success',
        message: res.message,
      });
      setReceiptBooking(res.booking);
    } catch (err) {
      const errData = err?.response?.data;
      if (errData?.duplicate && errData.booking) {
        setPaymentFeedback({
          type: 'info',
          message: errData.message || 'Duplicate payment prevented.',
        });
        setBookings((prev) => prev.map((b) => (b.id === errData.booking.id ? errData.booking : b)));
      } else {
        setPaymentFeedback({
          type: 'failure',
          message: errData?.message || 'Wallet payment failed.',
        });
      }
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="gsap-reveal flex flex-wrap items-center justify-between gap-4 border-b border-warm-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">
            {t('navBookings')}
          </h1>
          <p className="mt-1 text-sm text-stone-muted">
            Live tracking, chronological status history, and Idempotency-Key protected wallet checkout.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-warm-border bg-white px-4 py-2 text-sm">
            <span className="text-stone-muted">Wallet: </span>
            <span className="font-mono font-semibold text-emerald-brand tabular-nums">
              PKR {(user?.walletBalance ?? 0).toLocaleString()}
            </span>
          </div>
          <Button as={Link} to="/" size="sm" color="default">
            Book New Service
          </Button>
        </div>
      </div>

      {paymentFeedback && (
        <Alert color={paymentFeedback.type} onDismiss={() => setPaymentFeedback(null)}>
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{paymentFeedback.message}</span>
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : loadError ? (
        <Alert color="failure">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{loadError}</span>
            <Button size="xs" color="light" onClick={loadBookings}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : bookings.length === 0 ? (
        <Card>
          <div className="py-8 text-center">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              No bookings yet
            </h2>
            <p className="mt-1 text-sm text-stone-muted">
              Explore verified home, health, utility, and tutoring services to create your first booking.
            </p>
            <div className="mt-4 flex justify-center">
              <Button as={Link} to="/" color="default">
                {t('exploreServices')}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="booking-card rounded-2xl border border-warm-border bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-emerald-brand tabular-nums">
                      {bk.trackingNumber}
                    </span>
                    <StatusBadge status={bk.status} />
                    <Badge color={bk.paymentStatus === 'Paid' ? 'success' : 'gray'} size="xs">
                      {bk.paymentStatus}
                    </Badge>
                  </div>

                  <h2 className="font-display text-lg font-semibold text-charcoal">
                    {bk.serviceTitle}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-muted">
                    <span className="inline-flex items-center gap-1 font-medium text-charcoal">
                      {bk.providerName}
                      {bk.providerVerified && (
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-brand" />
                      )}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {bk.area}, {bk.city}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      PKR {bk.pricePkr.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/bookings/${bk.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-warm-border bg-porcelain px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:bg-ivory"
                  >
                    <FileText className="h-3.5 w-3.5 text-emerald-brand" />
                    Status &amp; Timeline
                  </Link>

                  {bk.paymentStatus === 'Unpaid' ? (
                    <Button
                      size="sm"
                      color="default"
                      disabled={payingId === bk.id}
                      onClick={() => handlePayFromWallet(bk)}
                    >
                      {payingId === bk.id ? (
                        <Spinner size="sm" className="me-1.5" />
                      ) : (
                        <Wallet className="me-1.5 h-3.5 w-3.5" />
                      )}
                      {t('payFromWallet')}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      color="purple"
                      onClick={() => setReceiptBooking(bk)}
                    >
                      <Receipt className="me-1.5 h-3.5 w-3.5" />
                      {t('viewReceipt')}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal
        booking={receiptBooking}
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
      />
    </div>
  );
}
