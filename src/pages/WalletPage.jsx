import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowDownLeft, ArrowUpRight, Plus, Receipt, ShieldCheck, Wallet } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Label,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
  TextInput,
} from 'flowbite-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { bookingsApi, walletApi } from '../services/api/sahulatApi';

export function WalletPage() {
  const { updateWalletBalanceLocal } = useAuth();
  const { t } = useLanguage();
  const pageRef = useRef(null);

  const [balancePkr, setBalancePkr] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);
  const idempotencyKeysRef = useRef({});

  usePageReveal(pageRef, []);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { amountPkr: 3000 },
  });

  const loadWalletAndBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [walletData, bookingsData] = await Promise.all([
        walletApi.getWallet(),
        bookingsApi.list(),
      ]);
      setBalancePkr(walletData.balancePkr);
      setTransactions(walletData.transactions);
      setBookings(bookingsData);
      updateWalletBalanceLocal(walletData.balancePkr);
    } catch (err) {
      setFeedback({
        type: 'failure',
        message: err?.response?.data?.message || 'Unable to load wallet details. Please refresh.',
      });
    } finally {
      setLoading(false);
    }
  }, [updateWalletBalanceLocal]);

  useEffect(() => {
    loadWalletAndBookings();
  }, [loadWalletAndBookings]);

  const onTopUp = async (values) => {
    setFeedback(null);
    try {
      const res = await walletApi.topUp(Number(values.amountPkr));
      setBalancePkr(res.balancePkr);
      setTransactions((prev) => [res.transaction, ...prev]);
      updateWalletBalanceLocal(res.balancePkr);
      setFeedback({
        type: 'success',
        message: `Added PKR ${Number(values.amountPkr).toLocaleString()} to Sahulat Wallet.`,
      });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Top-up failed.';
      setFeedback({ type: 'failure', message: msg });
    }
  };

  const payWithIdempotency = async (booking, forceReuseSameKey = false) => {
    if (!forceReuseSameKey || !idempotencyKeysRef.current[booking.id]) {
      idempotencyKeysRef.current[booking.id] =
        idempotencyKeysRef.current[booking.id] || crypto.randomUUID();
    }
    const key = idempotencyKeysRef.current[booking.id];
    setPayingId(booking.id);
    setFeedback(null);

    try {
      const res = await walletApi.payBooking(booking.id, key);
      setBalancePkr(res.balancePkr);
      updateWalletBalanceLocal(res.balancePkr);
      setBookings((prev) => prev.map((b) => (b.id === res.booking.id ? res.booking : b)));
      setFeedback({
        type: res.duplicate ? 'info' : 'success',
        message: res.message,
      });
      await loadWalletAndBookings();
      setReceiptBooking(res.booking);
    } catch (err) {
      const errData = err?.response?.data;
      setFeedback({
        type: errData?.duplicate ? 'info' : 'failure',
        message: errData?.message || 'Payment failed.',
      });
    } finally {
      setPayingId(null);
    }
  };

  const unpaidBookings = bookings.filter((b) => b.paymentStatus === 'Unpaid');
  const paidBookings = bookings.filter((b) => b.paymentStatus === 'Paid');

  return (
    <div ref={pageRef} className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="gsap-reveal flex flex-wrap items-center justify-between gap-4 border-b border-warm-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">
            {t('walletTitle')}
          </h1>
          <p className="mt-1 text-sm text-stone-muted">
            {t('idempotencyProtected')} · Instant PKR receipts &amp; QR tracking
          </p>
        </div>
      </div>

      {feedback && (
        <Alert color={feedback.type} onDismiss={() => setFeedback(null)}>
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : (
        <>
          <div className="gsap-reveal grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-brand/20 bg-emerald-brand p-7 text-white lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-emerald-soft">
                  {t('availableBalance')}
                </span>
                <Wallet className="h-5 w-5 text-lime-callout" />
              </div>
              <div className="my-6">
                <p className="font-mono text-4xl font-bold tracking-tight tabular-nums">
                  PKR {balancePkr.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-emerald-soft/80">
                  Protected with unique Idempotency-Key verification per checkout attempt.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[1000, 3000, 5000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setValue('amountPkr', preset)}
                    className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    + {preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <Card className="lg:col-span-7">
              <form onSubmit={handleSubmit(onTopUp)} className="space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-charcoal">
                    {t('topUpWallet')}
                  </h2>
                  <p className="text-xs text-stone-muted">
                    Add simulated PKR balance to settle bookings with instant receipts.
                  </p>
                </div>

                <div>
                  <Label htmlFor="topup-amount" className="mb-1.5 block text-charcoal">
                    Amount (PKR)
                  </Label>
                  <TextInput
                    id="topup-amount"
                    type="number"
                    {...register('amountPkr', {
                      required: 'Enter an amount',
                      min: { value: 100, message: 'Minimum top-up is PKR 100' },
                      max: { value: 100000, message: 'Maximum top-up is PKR 100,000' },
                    })}
                  />
                  {errors.amountPkr && (
                    <p className="mt-1 text-xs text-red-700">{errors.amountPkr.message}</p>
                  )}
                </div>

                <Button type="submit" color="default" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Spinner size="sm" className="me-2" />
                  ) : (
                    <Plus className="me-1.5 h-4 w-4" />
                  )}
                  {t('topUpWallet')}
                </Button>
              </form>
            </Card>
          </div>

          <section className="gsap-reveal space-y-3">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Pending Payments ({unpaidBookings.length})
            </h2>
            {unpaidBookings.length === 0 ? (
              <div className="rounded-xl border border-warm-border bg-white p-6 text-sm text-stone-muted">
                All your bookings are settled.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {unpaidBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-warm-border bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-brand tabular-nums">
                          {bk.trackingNumber}
                        </span>
                        <span className="font-mono text-base font-bold text-charcoal tabular-nums">
                          PKR {bk.pricePkr.toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-charcoal">
                        {bk.serviceTitle}
                      </h3>
                      <p className="text-xs text-stone-muted">{bk.providerName}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        color="default"
                        disabled={payingId === bk.id}
                        onClick={() => payWithIdempotency(bk, false)}
                      >
                        {payingId === bk.id && <Spinner size="sm" className="me-1.5" />}
                        {t('payFromWallet')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {paidBookings.length > 0 && (
            <section className="gsap-reveal space-y-3">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                Paid Receipts &amp; Idempotency Check ({paidBookings.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {paidBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warm-border bg-white p-5"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-emerald-brand tabular-nums">
                        {bk.trackingNumber} · {bk.receipt?.receiptNumber}
                      </p>
                      <p className="text-sm font-semibold text-charcoal">{bk.serviceTitle}</p>
                      <p className="font-mono text-xs text-stone-muted tabular-nums">
                        Paid PKR {bk.pricePkr.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="xs"
                        color="light"
                        onClick={() => payWithIdempotency(bk, true)}
                      >
                        Test Retry
                      </Button>
                      <Button size="xs" color="purple" onClick={() => setReceiptBooking(bk)}>
                        <Receipt className="me-1.5 h-3.5 w-3.5" />
                        {t('viewReceipt')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="gsap-reveal space-y-3">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Transaction Ledger
            </h2>
            <Table hoverable>
              <TableHead>
                <TableRow>
                  <TableHeadCell>Type</TableHeadCell>
                  <TableHeadCell>Description</TableHeadCell>
                  <TableHeadCell>Reference</TableHeadCell>
                  <TableHeadCell className="text-end">Amount</TableHeadCell>
                  <TableHeadCell className="text-end">Date</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-stone-muted">
                      No wallet transactions recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell>
                        <Badge
                          color={txn.type === 'topup' ? 'success' : 'purple'}
                          size="xs"
                        >
                          {txn.type === 'topup' ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {txn.type === 'topup' ? 'Top-Up' : 'Payment'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-charcoal">
                        {txn.description}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-stone-muted">
                        {txn.trackingNumber || txn.idempotencyKey?.slice(0, 12) || '—'}
                      </TableCell>
                      <TableCell className="text-end font-mono font-semibold tabular-nums">
                        {txn.type === 'topup' ? '+' : '-'} PKR{' '}
                        {txn.amountPkr.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-end font-mono text-xs text-stone-muted tabular-nums">
                        {new Date(txn.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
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
