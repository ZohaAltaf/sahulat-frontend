import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Select,
  Spinner,
  Textarea,
  TextInput,
} from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal, useStaggerCards } from '../hooks/useGsapAnimations';
import { bookingsApi, servicesApi } from '../services/api/sahulatApi';

const CATEGORIES = ['All', 'Home Services', 'Health Appointments', 'Bills', 'Tutoring'];
const CITIES = ['All', 'Lahore', 'Karachi', 'Islamabad'];

export function ServicesMarketplacePage() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { onCatalogUpdate } = useSocket();
  const navigate = useNavigate();

  const pageRef = useRef(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [areaFilter, setAreaFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [trackCodeInput, setTrackCodeInput] = useState('SH-2026-0001');

  const [selectedService, setSelectedService] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  usePageReveal(pageRef, []);
  useStaggerCards(pageRef, '.service-card-item', [services.length, category, city]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      address: '',
      customerPhone: user?.phone || '+92 300 1234567',
      scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
      notes: '',
    },
  });

  const loadServices = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await servicesApi.list({
        category: category === 'All' ? undefined : category,
        city: city === 'All' ? undefined : city,
        area: areaFilter.trim() || undefined,
        q: searchQuery.trim() || undefined,
      });
      setServices(data);
    } catch (err) {
      setLoadError(
        err?.response?.data?.message || 'Unable to load services right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [category, city, areaFilter, searchQuery]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  useEffect(() => {
    return onCatalogUpdate(() => {
      loadServices();
    });
  }, [onCatalogUpdate, loadServices]);

  const openBookModal = (srv) => {
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setBookingError(null);
    setConfirmedBooking(null);
    reset({
      address: `${user.area}, ${user.city}`,
      customerPhone: user.phone || '+92 300 1234567',
      scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
      notes: '',
    });
    setSelectedService(srv);
  };

  const onSubmitBooking = async (values) => {
    if (!selectedService) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const created = await bookingsApi.create({
        serviceId: selectedService.id,
        address: values.address,
        customerPhone: values.customerPhone,
        scheduledFor: values.scheduledFor,
        notes: values.notes,
      });
      setConfirmedBooking(created);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Could not complete booking.';
      setBookingError(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleQuickTrack = (e) => {
    e.preventDefault();
    const cleaned = trackCodeInput.trim().toUpperCase();
    if (cleaned) {
      navigate(`/track/${cleaned}`);
    }
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="gsap-reveal grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-warm-border bg-white p-8 lg:col-span-7 lg:p-10">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-wide text-emerald-brand">
              Lahore · Karachi · Islamabad
            </p>
            <h1 className="max-w-2xl font-display text-3xl font-bold leading-tight text-charcoal sm:text-5xl text-balance">
              {t('heroTitle')}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-stone-muted">
              {t('heroSubtitle')}
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                color="default"
                size="md"
                onClick={() => {
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {t('exploreServices')}
                <ArrowRight className="ms-2 h-4 w-4" />
              </Button>
              {user?.role === 'customer' && (
                <Button color="light" size="md" onClick={() => navigate('/wallet')}>
                  {t('walletTitle')} · PKR {user.walletBalance.toLocaleString()}
                </Button>
              )}
            </div>

            <form
              onSubmit={handleQuickTrack}
              className="flex flex-col gap-2 rounded-xl border border-warm-border bg-porcelain p-3 sm:flex-row sm:items-center"
            >
              <label htmlFor="quick-track" className="sr-only">
                Tracking Number
              </label>
              <input
                id="quick-track"
                type="text"
                value={trackCodeInput}
                onChange={(e) => setTrackCodeInput(e.target.value)}
                placeholder="SH-2026-0001"
                className="flex-1 rounded-lg border border-warm-border bg-white px-3 py-2 font-mono text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
              />
              <Button type="submit" size="sm" color="alternative">
                {t('trackBooking')}
              </Button>
            </form>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-warm-border bg-ivory lg:col-span-5">
          <img
            src="/src/assets/images/sahulat_hero_living_1796550134469.jpg"
            alt="Bright contemporary Pakistani living space served by Sahulat"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.opacity = '0';
            }}
            className="h-72 w-full object-cover lg:h-full"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
            <p className="font-mono text-xs text-lime-callout">CNIC &amp; Credential Vetted</p>
            <p className="mt-1 font-display text-lg font-semibold">
              Verified Neighborhood Specialists
            </p>
          </div>
        </div>
      </section>

      <section id="catalog-section" className="gsap-reveal mt-12 space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-warm-border pb-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-warm-border bg-white p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-emerald-brand text-white shadow-xs'
                    : 'text-stone-muted hover:bg-porcelain hover:text-charcoal'
                }`}
              >
                {cat === 'All'
                  ? t('allCategories')
                  : cat === 'Home Services'
                    ? t('catHome')
                    : cat === 'Health Appointments'
                      ? t('catHealth')
                      : cat === 'Bills'
                        ? t('catBills')
                        : t('catTutoring')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full rounded-xl border border-warm-border bg-white py-2.5 ps-9 pe-3 text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <Select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? t('allAreas') : c}
                </option>
              ))}
            </Select>

            <TextInput
              type="text"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              placeholder="Area (e.g. Gulberg, Clifton)"
            />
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
              <Button size="xs" color="light" onClick={loadServices}>
                Retry
              </Button>
            </div>
          </Alert>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-warm-border bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-charcoal">
              No matching services in this area yet
            </p>
            <p className="mt-1 text-sm text-stone-muted">
              Try clearing your area filter or switching to All Categories.
            </p>
            <div className="mt-4 flex justify-center">
              <Button
                size="sm"
                color="light"
                onClick={() => {
                  setCategory('All');
                  setCity('All');
                  setAreaFilter('');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <article
                key={srv.id}
                className="service-card-item group flex flex-col justify-between overflow-hidden rounded-2xl border border-warm-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-brand/40 hover:shadow-md"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                    <img
                      src={srv.imageUrl}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0';
                      }}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="space-y-3 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-muted">
                      <span>{srv.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
                        {srv.area}, {srv.city}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-semibold leading-snug text-charcoal">
                      {language === 'ur' ? srv.titleUr : srv.title}
                    </h2>

                    <p className="line-clamp-2 text-sm leading-relaxed text-stone-muted">
                      {language === 'ur' ? srv.descriptionUr : srv.description}
                    </p>

                    <div className="flex items-center justify-between border-t border-warm-border/70 pt-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-charcoal">
                          {srv.provider.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-muted">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="h-3.5 w-3.5 fill-amber-callout text-amber-callout" />
                            {srv.provider.rating}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{srv.provider.completedJobs} jobs</span>
                        </div>
                      </div>

                      {srv.provider.verified ? (
                        <Badge color="success" size="sm">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {t('verifiedBadge')}
                        </Badge>
                      ) : (
                        <Badge color="warning" size="sm">
                          {t('pendingBadge')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-warm-border bg-porcelain/60 px-6 py-4">
                  <div>
                    <p className="font-mono text-lg font-bold text-charcoal tabular-nums">
                      PKR {srv.pricePkr.toLocaleString()}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-stone-muted tabular-nums">
                      <Clock className="h-3 w-3" />
                      {srv.durationMinutes} {t('minutes')}
                    </p>
                  </div>

                  <Button size="sm" color="default" onClick={() => openBookModal(srv)}>
                    {t('bookNow')}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal
        show={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        size="lg"
      >
        <ModalHeader>
          {confirmedBooking ? t('bookingConfirmedTitle') : selectedService?.title}
        </ModalHeader>
        <ModalBody>
          {confirmedBooking ? (
            <div className="space-y-5">
              <Alert color="success">
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldCheck className="h-5 w-5" />
                  <span>Your booking has been dispatched in real time.</span>
                </div>
              </Alert>

              <div className="rounded-2xl border border-warm-border bg-porcelain p-6 text-center">
                <p className="text-xs font-medium text-stone-muted">
                  {t('trackingCodeLabel')}
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-emerald-brand tabular-nums">
                  {confirmedBooking.trackingNumber}
                </p>
                <p className="mt-2 text-xs text-stone-muted">
                  {confirmedBooking.providerName} · {confirmedBooking.area},{' '}
                  {confirmedBooking.city}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  color="default"
                  onClick={() => {
                    const tn = confirmedBooking.trackingNumber;
                    setSelectedService(null);
                    navigate(`/track/${tn}`);
                  }}
                >
                  Open Live Tracker
                </Button>
                <Button
                  color="light"
                  onClick={() => {
                    setSelectedService(null);
                    navigate('/bookings');
                  }}
                >
                  Pay via Sahulat Wallet
                </Button>
              </div>
            </div>
          ) : (
            <form id="book-service-form" onSubmit={handleSubmit(onSubmitBooking)} className="space-y-4">
              {bookingError && <Alert color="failure">{bookingError}</Alert>}

              <div className="flex items-center justify-between rounded-xl border border-warm-border bg-porcelain px-4 py-3 text-sm">
                <span className="font-medium text-charcoal">
                  {selectedService?.provider.name}
                </span>
                <span className="font-mono font-semibold text-emerald-brand tabular-nums">
                  PKR {selectedService?.pricePkr.toLocaleString()}
                </span>
              </div>

              <div>
                <Label htmlFor="address" className="mb-1.5 block text-charcoal">
                  Service Address
                </Label>
                <TextInput
                  id="address"
                  placeholder="House / Apt, Street, Sector / Block"
                  {...register('address', {
                    required: 'Service address is required',
                    minLength: { value: 6, message: 'Enter a complete address' },
                  })}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-700">{errors.address.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="customerPhone" className="mb-1.5 block text-charcoal">
                    Contact Phone
                  </Label>
                  <TextInput
                    id="customerPhone"
                    placeholder="+92 300 1234567"
                    {...register('customerPhone', {
                      required: 'Phone number is required',
                    })}
                  />
                  {errors.customerPhone && (
                    <p className="mt-1 text-xs text-red-700">{errors.customerPhone.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="scheduledFor" className="mb-1.5 block text-charcoal">
                    Preferred Date &amp; Time
                  </Label>
                  <input
                    id="scheduledFor"
                    type="datetime-local"
                    className="w-full rounded-lg border border-warm-border bg-white px-3 py-2 text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
                    {...register('scheduledFor', {
                      required: 'Please select a date and time',
                    })}
                  />
                  {errors.scheduledFor && (
                    <p className="mt-1 text-xs text-red-700">{errors.scheduledFor.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="notes" className="mb-1.5 block text-charcoal">
                  Instructions for Provider (Optional)
                </Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="Gate instructions, symptoms, bill account reference, or subject focus..."
                  {...register('notes')}
                />
              </div>
            </form>
          )}
        </ModalBody>
        {!confirmedBooking && (
          <ModalFooter>
            <Button color="light" onClick={() => setSelectedService(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="book-service-form"
              color="default"
              disabled={bookingLoading}
            >
              {bookingLoading && <Spinner size="sm" className="me-2" />}
              Confirm Booking
            </Button>
          </ModalFooter>
        )}
      </Modal>
    </div>
  );
}
