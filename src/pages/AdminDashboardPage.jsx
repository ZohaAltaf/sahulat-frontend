import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Select,
  Sidebar,
  SidebarItem,
  SidebarItemGroup,
  SidebarItems,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
  TextInput,
} from 'flowbite-react';
import { StatusBadge } from '../components/StatusStepper';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { adminApi } from '../services/api/sahulatApi';

export function AdminDashboardPage() {
  const { t } = useLanguage();
  const { onBookingUpdate, onNewJob } = useSocket();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [reviewNote, setReviewNote] = useState({});
  const [verifyingId, setVerifyingId] = useState(null);
  const [adminAlert, setAdminAlert] = useState(null);

  usePageReveal(pageRef, [activeTab]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminApi.getOverview();
      setOverview(data);
    } catch (err) {
      setLoadError(
        err?.response?.data?.message || 'Unable to load admin overview. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    const off1 = onBookingUpdate(() => loadOverview());
    const off2 = onNewJob(() => loadOverview());
    return () => {
      off1();
      off2();
    };
  }, [onBookingUpdate, onNewJob, loadOverview]);

  const handleVerifyProvider = async (submissionId, status) => {
    setVerifyingId(submissionId);
    setAdminAlert(null);
    try {
      await adminApi.verifyProvider(submissionId, status, reviewNote[submissionId]);
      setAdminAlert({
        type: 'success',
        msg: `Provider verification status updated to ${status}.`,
      });
      await loadOverview();
    } catch (err) {
      setAdminAlert({
        type: 'failure',
        msg: err?.response?.data?.message || 'Could not update provider verification status.',
      });
    } finally {
      setVerifyingId(null);
    }
  };

  const needle = searchTerm.trim().toLowerCase();

  const filteredBookings = (overview?.bookings || []).filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
    if (!needle) return true;
    return (
      b.trackingNumber.toLowerCase().includes(needle) ||
      b.serviceTitle.toLowerCase().includes(needle) ||
      b.customerName.toLowerCase().includes(needle) ||
      b.providerName.toLowerCase().includes(needle) ||
      b.area.toLowerCase().includes(needle)
    );
  });

  const filteredProviders = (overview?.providers || []).filter((p) => {
    if (!needle) return true;
    return (
      p.providerName.toLowerCase().includes(needle) ||
      p.city.toLowerCase().includes(needle) ||
      p.area.toLowerCase().includes(needle) ||
      p.category.toLowerCase().includes(needle)
    );
  });

  const filteredUsers = (overview?.users || []).filter((u) => {
    if (!needle) return true;
    return (
      u.name.toLowerCase().includes(needle) ||
      u.email.toLowerCase().includes(needle) ||
      u.role.toLowerCase().includes(needle) ||
      u.city.toLowerCase().includes(needle)
    );
  });

  return (
    <div ref={pageRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Sidebar
            aria-label="Admin Console Navigation"
            className="w-full rounded-2xl border border-warm-border bg-white"
          >
            <SidebarItems>
              <SidebarItemGroup>
                <SidebarItem
                  active={activeTab === 'overview'}
                  icon={BarChart3}
                  onClick={() => setActiveTab('overview')}
                  className="cursor-pointer"
                >
                  Overview &amp; KPIs
                </SidebarItem>
                <SidebarItem
                  active={activeTab === 'verification'}
                  icon={ShieldCheck}
                  label={String(overview?.kpis.pendingVerifications ?? 0)}
                  labelColor="purple"
                  onClick={() => setActiveTab('verification')}
                  className="cursor-pointer"
                >
                  Verification Queue
                </SidebarItem>
                <SidebarItem
                  active={activeTab === 'bookings'}
                  icon={ClipboardList}
                  onClick={() => setActiveTab('bookings')}
                  className="cursor-pointer"
                >
                  All Bookings
                </SidebarItem>
                <SidebarItem
                  active={activeTab === 'users'}
                  icon={Users}
                  onClick={() => setActiveTab('users')}
                  className="cursor-pointer"
                >
                  Users Directory
                </SidebarItem>
                <SidebarItem
                  icon={BookOpen}
                  onClick={() => navigate('/admin/articles')}
                  className="cursor-pointer"
                >
                  Manage Articles
                </SidebarItem>
              </SidebarItemGroup>
            </SidebarItems>
          </Sidebar>
        </aside>

        <div className="space-y-6 lg:col-span-9">
          <div className="gsap-reveal flex flex-col justify-between gap-4 border-b border-warm-border pb-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold text-charcoal">
                {t('adminOverviewTitle')}
              </h1>
              <p className="text-xs text-stone-muted">
                Real-time bookings, simulated revenue, and provider credential governance
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bookings, providers, users..."
                className="w-full rounded-xl border border-warm-border bg-white py-2 ps-9 pe-3 text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
              />
            </div>
          </div>

          {adminAlert && (
            <Alert color={adminAlert.type} onDismiss={() => setAdminAlert(null)}>
              {adminAlert.msg}
            </Alert>
          )}

          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <Spinner size="lg" color="success" />
            </div>
          ) : loadError || !overview ? (
            <Alert color="failure">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{loadError || 'Unable to load admin operations console.'}</span>
                <Button size="xs" color="light" onClick={loadOverview}>
                  Retry
                </Button>
              </div>
            </Alert>
          ) : (
            <>
              <div className="gsap-reveal grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-warm-border bg-white p-5">
                  <p className="text-xs text-stone-muted">Total Bookings</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-charcoal tabular-nums">
                    {overview.kpis.totalBookings}
                  </p>
                  <p className="mt-1 text-xs text-emerald-brand tabular-nums">
                    {overview.kpis.activeBookings} active now
                  </p>
                </div>

                <div className="rounded-2xl border border-warm-border bg-white p-5">
                  <p className="text-xs text-stone-muted">Simulated Revenue</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-emerald-brand tabular-nums">
                    PKR {overview.kpis.simulatedRevenuePkr.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-stone-muted tabular-nums">
                    {overview.kpis.completedBookings} completed
                  </p>
                </div>

                <div className="rounded-2xl border border-warm-border bg-white p-5">
                  <p className="text-xs text-stone-muted">Verified Providers</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-charcoal tabular-nums">
                    {overview.kpis.verifiedProviders}
                  </p>
                  <p className="mt-1 text-xs text-emerald-brand">CNIC vetted</p>
                </div>

                <div className="rounded-2xl border border-warm-border bg-white p-5">
                  <p className="text-xs text-stone-muted">Pending Queue</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-heather tabular-nums">
                    {overview.kpis.pendingVerifications}
                  </p>
                  <p className="mt-1 text-xs text-stone-muted">Awaiting review</p>
                </div>
              </div>

              {activeTab === 'overview' && (
                <div className="gsap-reveal grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Card>
                    <h2 className="font-display text-base font-semibold text-charcoal">
                      Bookings by Status
                    </h2>
                    <div className="space-y-3">
                      {overview.byStatus.map((row) => {
                        const pct = overview.kpis.totalBookings
                          ? Math.round((row.count / overview.kpis.totalBookings) * 100)
                          : 0;
                        return (
                          <div key={row.status} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-charcoal">{row.status}</span>
                              <span className="font-mono text-stone-muted tabular-nums">
                                {row.count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-porcelain">
                              <div
                                className="h-full rounded-full bg-emerald-brand transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>

                  <Card>
                    <h2 className="font-display text-base font-semibold text-charcoal">
                      Category &amp; Area Breakdown
                    </h2>
                    <div className="space-y-3">
                      {overview.byCategory.map((cat) => (
                        <div
                          key={cat.category}
                          className="flex items-center justify-between rounded-xl border border-warm-border bg-porcelain/60 px-3.5 py-2.5 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4 text-heather" />
                            <span className="font-medium text-charcoal">{cat.category}</span>
                          </div>
                          <div className="text-end font-mono text-xs tabular-nums">
                            <span className="font-semibold text-charcoal">{cat.count} jobs</span>
                            <span className="mx-1.5 text-stone-muted">·</span>
                            <span className="text-emerald-brand">
                              PKR {cat.revenuePkr.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-warm-border pt-3">
                      <p className="mb-2 text-xs font-semibold text-stone-muted">
                        Active Areas
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {overview.byArea.map((a) => (
                          <span
                            key={a.area}
                            className="rounded-lg border border-warm-border bg-white px-2.5 py-1 text-xs text-charcoal"
                          >
                            {a.area} · <strong className="font-mono tabular-nums">{a.count}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {activeTab === 'verification' && (
                <div className="gsap-reveal space-y-4">
                  <h2 className="font-display text-lg font-semibold text-charcoal">
                    {t('verificationQueueTitle')} ({filteredProviders.length})
                  </h2>
                  {filteredProviders.map((sub) => (
                    <Card key={sub.id}>
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-charcoal">
                              {sub.providerName}
                            </h3>
                            <Badge
                              color={
                                sub.status === 'Verified'
                                  ? 'success'
                                  : sub.status === 'Rejected'
                                    ? 'failure'
                                    : 'warning'
                              }
                              size="xs"
                            >
                              {sub.status === 'Verified' && <BadgeCheck className="h-3 w-3" />}
                              {sub.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-stone-muted">
                            {sub.category} · {sub.area}, {sub.city} · {sub.experienceYears} yrs exp
                          </p>
                          <p className="font-mono text-xs text-stone-muted">
                            CNIC: {sub.cnicNumber} · Files: {sub.cnicFileName},{' '}
                            {sub.certificateFileName}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <TextInput
                            sizing="sm"
                            placeholder="Review note..."
                            value={reviewNote[sub.id] || ''}
                            onChange={(e) =>
                              setReviewNote((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                          />
                          <Button
                            size="xs"
                            color="default"
                            disabled={verifyingId === sub.id}
                            onClick={() => handleVerifyProvider(sub.id, 'Verified')}
                          >
                            <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                            {t('approveProvider')}
                          </Button>
                          <Button
                            size="xs"
                            color="failure"
                            disabled={verifyingId === sub.id}
                            onClick={() => handleVerifyProvider(sub.id, 'Rejected')}
                          >
                            <XCircle className="me-1 h-3.5 w-3.5" />
                            {t('rejectProvider')}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="gsap-reveal space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      aria-label="Filter bookings by status"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Requested">Requested</option>
                      <option value="Accepted">Accepted</option>
                      <option value="On the way">On the way</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </Select>

                    <Select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      aria-label="Filter bookings by category"
                    >
                      <option value="All">All Categories</option>
                      <option value="Home Services">Home Services</option>
                      <option value="Health Appointments">Health Appointments</option>
                      <option value="Bills">Bills</option>
                      <option value="Tutoring">Tutoring</option>
                    </Select>
                  </div>

                  <Table hoverable>
                    <TableHead>
                      <TableRow>
                        <TableHeadCell>Tracking</TableHeadCell>
                        <TableHeadCell>Service</TableHeadCell>
                        <TableHeadCell>Customer</TableHeadCell>
                        <TableHeadCell>Provider</TableHeadCell>
                        <TableHeadCell>Status</TableHeadCell>
                        <TableHeadCell className="text-end">Amount</TableHeadCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredBookings.map((bk) => (
                        <TableRow key={bk.id}>
                          <TableCell className="font-mono text-xs font-bold text-emerald-brand tabular-nums">
                            {bk.trackingNumber}
                          </TableCell>
                          <TableCell>
                            <p className="font-medium text-charcoal">{bk.serviceTitle}</p>
                            <p className="text-xs text-stone-muted">
                              {bk.area}, {bk.city}
                            </p>
                          </TableCell>
                          <TableCell className="text-xs text-charcoal">
                            {bk.customerName}
                          </TableCell>
                          <TableCell className="text-xs text-charcoal">
                            {bk.providerName}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={bk.status} />
                          </TableCell>
                          <TableCell className="text-end font-mono text-xs font-semibold tabular-nums">
                            PKR {bk.pricePkr.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="gsap-reveal space-y-4">
                  <h2 className="font-display text-lg font-semibold text-charcoal">
                    Registered Accounts ({filteredUsers.length})
                  </h2>
                  <Table hoverable>
                    <TableHead>
                      <TableRow>
                        <TableHeadCell>Name</TableHeadCell>
                        <TableHeadCell>Email</TableHeadCell>
                        <TableHeadCell>Role</TableHeadCell>
                        <TableHeadCell>City / Area</TableHeadCell>
                        <TableHeadCell className="text-end">Wallet</TableHeadCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-stone-muted">
                            No registered accounts match your search yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium text-charcoal">{u.name}</TableCell>
                            <TableCell className="text-xs text-stone-muted">{u.email}</TableCell>
                            <TableCell>
                              <Badge color={u.role === 'admin' ? 'purple' : 'info'} size="xs">
                                {u.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-charcoal">
                              {u.area}, {u.city}
                            </TableCell>
                            <TableCell className="text-end font-mono text-xs tabular-nums">
                              PKR {u.walletBalance.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
