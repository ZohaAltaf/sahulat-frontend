import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  BadgeCheck,
  CheckCircle2,
  Lock,
  MapPin,
  QrCode,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Alert, Badge, Button, Card, Label, Select, Spinner, Textarea, TextInput } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { supportApi } from '../services/api/sahulatApi';

const COVERAGE_CITIES = [
  {
    city: 'Lahore',
    areas: ['Gulberg III', 'DHA Phase 5', 'Johar Town', 'Model Town'],
    verifiedSpecialists: 48,
  },
  {
    city: 'Karachi',
    areas: ['Clifton Block 4', 'DHA Phase 6', 'PECHS', 'Gulshan-e-Iqbal'],
    verifiedSpecialists: 54,
  },
  {
    city: 'Islamabad',
    areas: ['F-7 Markaz', 'G-11 Sector', 'F-10', 'Bahria Phase 4'],
    verifiedSpecialists: 36,
  },
];

export function SafetySupportPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const pageRef = useRef(null);
  const [ticketResult, setTicketResult] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  usePageReveal(pageRef, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      trackingNumber: 'SH-2026-0001',
      topic: 'Booking Assistance',
      message: '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitError(null);
    setTicketResult(null);
    try {
      const res = await supportApi.createTicket(values);
      setTicketResult(res.ticket);
      reset({ ...values, message: '' });
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Unable to submit support request.');
    }
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero Banner */}
      <section className="gsap-reveal grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-warm-border bg-white p-8 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-emerald-brand">
              Trust · Verification · Support
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight text-charcoal sm:text-4xl text-balance">
              {t('safetyPageTitle')}
            </h1>
            <p className="text-base leading-relaxed text-stone-muted">
              Every service booking on Sahulat is backed by CNIC-vetted specialists, real-time
              status history logs, and Idempotency-Key protected wallet receipts.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-warm-border bg-porcelain p-4">
              <BadgeCheck className="h-5 w-5 text-emerald-brand" />
              <p className="mt-2 text-sm font-semibold text-charcoal">CNIC &amp; License Check</p>
              <p className="mt-1 text-xs text-stone-muted">
                Manual Admin review before Verified badge goes live.
              </p>
            </div>
            <div className="rounded-xl border border-warm-border bg-porcelain p-4">
              <Lock className="h-5 w-5 text-heather" />
              <p className="mt-2 text-sm font-semibold text-charcoal">Idempotent Wallet</p>
              <p className="mt-1 text-xs text-stone-muted">
                Retries never double-charge your PKR balance.
              </p>
            </div>
            <div className="rounded-xl border border-warm-border bg-porcelain p-4">
              <QrCode className="h-5 w-5 text-emerald-brand" />
              <p className="mt-2 text-sm font-semibold text-charcoal">Public QR Tracking</p>
              <p className="mt-1 text-xs text-stone-muted">
                Share SH-2026-XXXX status safely with family.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-warm-border bg-ivory lg:col-span-5">
          <img
            src="/src/assets/images/sahulat_safety_center_1796550133613.jpg"
            alt="Sahulat trust and provider verification desk"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.opacity = '0';
            }}
            className="h-72 w-full object-cover lg:h-full"
          />
        </div>
      </section>

      {/* Neighborhood Coverage + Support Desk */}
      <section className="gsap-reveal grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-charcoal">
            Active Neighborhood Coverage
          </h2>
          <div className="space-y-4">
            {COVERAGE_CITIES.map((item) => (
              <Card key={item.city}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-brand" />
                    <h3 className="font-display text-base font-semibold text-charcoal">
                      {item.city}
                    </h3>
                  </div>
                  <Badge color="success" size="xs">
                    {item.verifiedSpecialists} verified
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-stone-muted">
                  {item.areas.join(' · ')}
                </p>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-brand" />
                <h2 className="font-display text-xl font-bold text-charcoal">
                  Submit a Support or Verification Inquiry
                </h2>
              </div>

              {ticketResult && (
                <Alert color="success">
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Ticket <strong className="font-mono">{ticketResult.ticketNumber}</strong>{' '}
                      logged for {ticketResult.topic}. Our operations desk will follow up shortly.
                    </span>
                  </div>
                </Alert>
              )}

              {submitError && <Alert color="failure">{submitError}</Alert>}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="sup-name" className="mb-1.5 block text-charcoal">
                      Your Name
                    </Label>
                    <TextInput
                      id="sup-name"
                      placeholder="Zainab Farooq"
                      {...register('name', { required: 'Name is required' })}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="sup-email" className="mb-1.5 block text-charcoal">
                      Email Address
                    </Label>
                    <TextInput
                      id="sup-email"
                      type="email"
                      placeholder="name@example.com"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                      })}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="sup-topic" className="mb-1.5 block text-charcoal">
                      Inquiry Topic
                    </Label>
                    <Select id="sup-topic" {...register('topic', { required: true })}>
                      <option value="Booking Assistance">Booking Assistance</option>
                      <option value="Wallet & Receipt">Wallet &amp; Receipt</option>
                      <option value="Provider Verification">Provider Verification</option>
                      <option value="Safety Report">Safety Report</option>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="sup-track" className="mb-1.5 block text-charcoal">
                      Tracking Number (Optional)
                    </Label>
                    <TextInput
                      id="sup-track"
                      placeholder="SH-2026-0001"
                      {...register('trackingNumber')}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="sup-msg" className="mb-1.5 block text-charcoal">
                    Details
                  </Label>
                  <Textarea
                    id="sup-msg"
                    rows={4}
                    placeholder="Describe your booking issue, receipt query, or provider feedback..."
                    {...register('message', {
                      required: 'Please describe your inquiry',
                      minLength: { value: 10, message: 'Please provide at least 10 characters' },
                    })}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" color="default" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Spinner size="sm" className="me-2" />
                  ) : (
                    <Send className="me-1.5 h-4 w-4" />
                  )}
                  Send Inquiry
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
