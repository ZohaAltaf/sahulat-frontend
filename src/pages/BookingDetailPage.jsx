import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, MapPin, Receipt, Search, Wallet } from 'lucide-react';
import { Alert, Badge, Button, Card, Spinner } from 'flowbite-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { StatusBadge, StatusStepper } from '../components/StatusStepper';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { bookingsApi, walletApi } from '../services/api/sahulatApi';

export function BookingDetailPage({ isPublicTrack = false }) {
  const { id, trackingNumber } = useParams();
  const navigate = useNavigate();
  const { user, updateWalletBalanceLocal } = useAuth();
  const { t } = useLanguage();
  const { socket, onBookingUpdate } = useSocket();
  const pageRef = useRef(null);

  const [booking, setBooking] = useState(null);
  const [publicTracking, setPublicTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lookupInput, setLookupInput] = useState(trackingNumber || '');
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const idempotencyKeyRef = useRef(null);

  usePageReveal(pageRef, [id, trackingNumber]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isPublicTrack && trackingNumber) {
        const res = await bookingsApi.trackPublic(trackingNumber);
        setPublicTracking(res);
        setBooking(null);
      } else if (id) {
        const res = await bookingsApi.getById(id);
        setBooking(res);
        setPublicTracking(null);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'Booking record could not be loaded.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id, isPublicTrack, trackingNumber]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const activeTn = booking?.trackingNumber || publicTracking?.trackingNumber;
    if (socket && activeTn) {
      socket.emit('track:subscribe', activeTn);
    }
  }, [socket, booking?.trackingNumber, publicTracking?.trackingNumber]);

  useEffect(() => {
    return onBookingUpdate((updated) => {
      if (booking && updated.id === booking.id) {
        setBooking(updated);
      }
      if (publicTracking && updated.trackingNumber === publicTracking.trackingNumber) {
        setPublicTracking({
          trackingNumber: updated.trackingNumber,
          serviceTitle: updated.serviceTitle,
          category: updated.category,
          city: updated.city,
          area: updated.area,
          providerName: updated.providerName,
          providerVerified: updated.providerVerified,
          status: updated.status,
          paymentStatus: updated.paymentStatus,
          pricePkr: updated.pricePkr,
          scheduledFor: updated.scheduledFor,
          statusHistory: updated.statusHistory,
          updatedAt: updated.updatedAt,
        });
      }
    });
  }, [onBookingUpdate, booking, publicTracking]);

  const activeRecord = booking || publicTracking;

  const handleTrackSearch = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (cleaned) {
      navigate(`/track/${cleaned}`);
    }
  };

  const handlePay = async () => {
    if (!booking) return;
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
    setPaying(true);
    setPayMsg(null);
    try {
      const res = await walletApi.payBooking(booking.id, idempotencyKeyRef.current);
      setBooking(res.booking);
      updateWalletBalanceLocal(res.balancePkr);
      setPayMsg({ type: res.duplicate ? 'info' : 'success', text: res.message });
      setReceiptOpen(true);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Payment failed.';
      setPayMsg({ type: 'failure', text: msg });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {isPublicTrack && (
        <form
          onSubmit={handleTrackSearch}
          className="gsap-reveal flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter tracking code (e.g. SH-2026-0001)"
              className="w-full rounded-xl border border-warm-border bg-porcelain py-2.5 ps-9 pe-3 font-mono text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
            />
          </div>
          <Button type="submit" color="default" size="md">
            {t('trackBooking')}
          </Button>
        </form>
      )}

      {loading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : error || !activeRecord ? (
        <Alert color="failure">{error || 'Booking not found.'}</Alert>
      ) : (
        <div className="gsap-reveal space-y-6">
          {payMsg && <Alert color={payMsg.type}>{payMsg.text}</Alert>}

          <Card>
            <div className="flex flex-col justify-between gap-4 border-b border-warm-border pb-5 md:flex-row md:items-start">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-base font-bold text-emerald-brand tabular-nums">
                    {activeRecord.trackingNumber}
                  </span>
                  <StatusBadge status={activeRecord.status} />
                  <Badge
                    color={activeRecord.paymentStatus === 'Paid' ? 'success' : 'gray'}
                    size="sm"
                  >
                    {activeRecord.paymentStatus}
                  </Badge>
                </div>

                <h1 className="font-display text-2xl font-bold text-charcoal">
                  {activeRecord.serviceTitle}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-sm text-stone-muted">
                  <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
                    {activeRecord.providerName}
                    {activeRecord.providerVerified && (
                      <Badge color="success" size="xs">
                        <BadgeCheck className="h-3 w-3" />
                        {t('verifiedBadge')}
                      </Badge>
                    )}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-emerald-brand" />
                    {activeRecord.area}, {activeRecord.city}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 md:items-end">
                <p className="font-mono text-2xl font-bold text-charcoal tabular-nums">
                  PKR {activeRecord.pricePkr.toLocaleString()}
                </p>
                {booking && user?.role === 'customer' && booking.paymentStatus === 'Unpaid' && (
                  <Button size="sm" color="default" disabled={paying} onClick={handlePay}>
                    {paying ? (
                      <Spinner size="sm" className="me-1.5" />
                    ) : (
                      <Wallet className="me-1.5 h-4 w-4" />
                    )}
                    {t('payFromWallet')}
                  </Button>
                )}
                {booking && booking.paymentStatus === 'Paid' && (
                  <Button size="sm" color="purple" onClick={() => setReceiptOpen(true)}>
                    <Receipt className="me-1.5 h-4 w-4" />
                    {t('viewReceipt')}
                  </Button>
                )}
              </div>
            </div>

            {booking && (
              <div className="grid grid-cols-1 gap-4 border-b border-warm-border py-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-stone-muted">Customer</p>
                  <p className="font-medium text-charcoal">{booking.customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-muted">Service Address</p>
                  <p className="font-medium text-charcoal">{booking.address}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-muted">Scheduled For</p>
                  <p className="font-mono text-xs font-medium text-charcoal tabular-nums">
                    {new Date(booking.scheduledFor).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <StatusStepper
                currentStatus={activeRecord.status}
                history={activeRecord.statusHistory}
              />
            </div>
          </Card>
        </div>
      )}

      <ReceiptModal
        booking={booking}
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
}
