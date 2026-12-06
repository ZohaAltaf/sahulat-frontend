import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BellRing, Clock, MapPin, ShieldAlert } from 'lucide-react';
import { Alert, Badge, Button, Card, Spinner, TabItem, Tabs, TextInput } from 'flowbite-react';
import { StatusBadge } from '../components/StatusStepper';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal, useStaggerCards } from '../hooks/useGsapAnimations';
import { bookingsApi } from '../services/api/sahulatApi';

const NEXT_STATUS_MAP = {
  Requested: 'Accepted',
  Accepted: 'On the way',
  'On the way': 'In Progress',
  'In Progress': 'Completed',
};

export function ProviderDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { onNewJob, onBookingUpdate, onProviderVerified } = useSocket();
  const pageRef = useRef(null);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [newJobAlert, setNewJobAlert] = useState(null);
  const [noteById, setNoteById] = useState({});
  const [actionError, setActionError] = useState(null);

  usePageReveal(pageRef, []);
  useStaggerCards(pageRef, '.provider-job-card', [jobs.length]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingsApi.list();
      setJobs(data);
    } catch (err) {
      setActionError(
        err?.response?.data?.message || 'Unable to load provider jobs. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    const offNew = onNewJob((booking) => {
      setJobs((prev) => (prev.some((b) => b.id === booking.id) ? prev : [booking, ...prev]));
      setNewJobAlert(booking);
    });
    const offUpdate = onBookingUpdate((updated) => {
      setJobs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    });
    const offVerified = onProviderVerified(() => {
      loadJobs();
    });
    return () => {
      offNew();
      offUpdate();
      offVerified();
    };
  }, [onNewJob, onBookingUpdate, onProviderVerified, loadJobs]);

  const handleAdvance = async (booking, nextStatus) => {
    setUpdatingId(booking.id);
    setActionError(null);
    try {
      const updated = await bookingsApi.updateStatus(
        booking.id,
        nextStatus,
        noteById[booking.id]?.trim() || undefined,
      );
      setJobs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setNoteById((prev) => ({ ...prev, [booking.id]: '' }));
    } catch (err) {
      const msg = err?.response?.data?.message || 'Could not update booking status.';
      setActionError(msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeJobs = jobs.filter((j) => !['Completed', 'Cancelled'].includes(j.status));
  const completedJobs = jobs.filter((j) => ['Completed', 'Cancelled'].includes(j.status));
  const verificationStatus = user?.providerStatus || 'Pending';

  return (
    <div ref={pageRef} className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="gsap-reveal flex flex-wrap items-center justify-between gap-4 border-b border-warm-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">
              {t('navProvider')}
            </h1>
            {verificationStatus === 'Verified' ? (
              <Badge color="success" size="sm">
                <BadgeCheck className="h-3.5 w-3.5" />
                {t('verifiedBadge')}
              </Badge>
            ) : (
              <Badge color={verificationStatus === 'Rejected' ? 'failure' : 'warning'} size="sm">
                {verificationStatus}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-stone-muted">
            Accept incoming service requests, advance job progress live, and manage verification.
          </p>
        </div>

        <Button as={Link} to="/provider/onboarding" size="sm" color="light">
          {t('navOnboarding')}
        </Button>
      </div>

      {verificationStatus !== 'Verified' && (
        <Alert color="warning">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                Your verification status is <strong>{verificationStatus}</strong>. Upload your CNIC
                and certificate in Onboarding so Admins can grant your Verified badge.
              </span>
            </div>
            <Link
              to="/provider/onboarding"
              className="font-semibold text-emerald-brand underline"
            >
              Complete Onboarding
            </Link>
          </div>
        </Alert>
      )}

      {newJobAlert && (
        <Alert color="info" onDismiss={() => setNewJobAlert(null)}>
          <div className="flex items-center gap-2 font-medium">
            <BellRing className="h-4 w-4 shrink-0 text-heather" />
            <span>
              New job alert: <strong>{newJobAlert.trackingNumber}</strong> — {newJobAlert.serviceTitle}{' '}
              in {newJobAlert.area}, {newJobAlert.city}.
            </span>
          </div>
        </Alert>
      )}

      {actionError && (
        <Alert color="failure" onDismiss={() => setActionError(null)}>
          {actionError}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : (
        <Tabs variant="underline">
          <TabItem active title={`Active & Incoming (${activeJobs.length})`}>
            {activeJobs.length === 0 ? (
              <Card>
                <p className="py-6 text-center text-sm text-stone-muted">
                  No active jobs right now. New customer bookings appear here in real time.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 pt-2">
                {activeJobs.map((job) => {
                  const nextStatus = NEXT_STATUS_MAP[job.status];
                  return (
                    <div
                      key={job.id}
                      className="provider-job-card rounded-2xl border border-warm-border bg-white p-6"
                    >
                      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-emerald-brand tabular-nums">
                              {job.trackingNumber}
                            </span>
                            <StatusBadge status={job.status} />
                            <span className="font-mono text-xs font-semibold text-charcoal tabular-nums">
                              PKR {job.pricePkr.toLocaleString()}
                            </span>
                          </div>

                          <h2 className="font-display text-lg font-semibold text-charcoal">
                            {job.serviceTitle}
                          </h2>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-muted">
                            <span>Customer: {job.customerName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
                              {job.address}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3.5 w-3.5" />
                              {new Date(job.scheduledFor).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <TextInput
                            sizing="sm"
                            placeholder="Optional status note..."
                            value={noteById[job.id] || ''}
                            onChange={(e) =>
                              setNoteById((prev) => ({ ...prev, [job.id]: e.target.value }))
                            }
                          />

                          {nextStatus && (
                            <Button
                              size="sm"
                              color="default"
                              disabled={updatingId === job.id}
                              onClick={() => handleAdvance(job, nextStatus)}
                            >
                              {updatingId === job.id ? (
                                <Spinner size="sm" className="me-1.5" />
                              ) : (
                                <ArrowRight className="me-1.5 h-3.5 w-3.5" />
                              )}
                              Mark {nextStatus}
                            </Button>
                          )}

                          <Link
                            to={`/bookings/${job.id}`}
                            className="rounded-xl border border-warm-border bg-porcelain px-3 py-2 text-center text-xs font-semibold text-charcoal hover:bg-ivory whitespace-nowrap"
                          >
                            Timeline
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabItem>

          <TabItem title={`Completed & Archived (${completedJobs.length})`}>
            {completedJobs.length === 0 ? (
              <Card>
                <p className="py-6 text-center text-sm text-stone-muted">
                  No completed jobs yet.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 pt-2">
                {completedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-warm-border bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-brand tabular-nums">
                          {job.trackingNumber}
                        </span>
                        <StatusBadge status={job.status} />
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-charcoal">
                        {job.serviceTitle}
                      </h3>
                      <p className="text-xs text-stone-muted">
                        {job.customerName} · {job.area}, {job.city}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-charcoal tabular-nums">
                        PKR {job.pricePkr.toLocaleString()}
                      </span>
                      <Link
                        to={`/bookings/${job.id}`}
                        className="rounded-xl border border-warm-border bg-porcelain px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabItem>
        </Tabs>
      )}
    </div>
  );
}
