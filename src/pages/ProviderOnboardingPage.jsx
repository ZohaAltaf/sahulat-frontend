import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { BadgeCheck, Clock, FileCheck2, ShieldAlert, Upload } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  FileInput,
  Label,
  Select,
  Spinner,
  TextInput,
} from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';
import { usePageReveal } from '../hooks/useGsapAnimations';
import { providerApi } from '../services/api/sahulatApi';

export function ProviderOnboardingPage() {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();
  const { onProviderVerified } = useSocket();
  const pageRef = useRef(null);

  const [submission, setSubmission] = useState(null);
  const [status, setStatus] = useState(user?.providerStatus || 'Pending');
  const [loading, setLoading] = useState(true);
  const [submitAlert, setSubmitAlert] = useState(null);

  usePageReveal(pageRef, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      category: 'Home Services',
      city: user?.city || 'Lahore',
      area: user?.area || 'Gulberg III',
      experienceYears: 4,
    },
  });

  useEffect(() => {
    providerApi
      .getOnboarding()
      .then((res) => {
        setSubmission(res.submission);
        setStatus(res.verificationStatus);
      })
      .catch((err) => {
        setSubmitAlert({
          type: 'failure',
          msg: err?.response?.data?.message || 'Unable to load verification status.',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    return onProviderVerified((updated) => {
      setSubmission(updated);
      setStatus(updated.status);
      refreshUser();
    });
  }, [onProviderVerified, refreshUser]);

  const onSubmit = async (values) => {
    setSubmitAlert(null);
    const cnicFile = values.cnicDocument?.[0];
    const certFile = values.certificateDocument?.[0];
    if (!cnicFile || !certFile) {
      setSubmitAlert({
        type: 'failure',
        msg: 'Please select both CNIC and trade/degree certificate files.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('category', values.category);
    formData.append('city', values.city);
    formData.append('area', values.area);
    formData.append('cnicNumber', values.cnicNumber);
    formData.append('experienceYears', String(values.experienceYears));
    formData.append('cnicDocument', cnicFile);
    formData.append('certificateDocument', certFile);

    try {
      const saved = await providerApi.submitOnboarding(formData);
      setSubmission(saved);
      setStatus(saved.status);
      await refreshUser();
      setSubmitAlert({
        type: 'success',
        msg: 'Verification documents uploaded via multipart/form-data and queued for Admin review.',
      });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Upload failed.';
      setSubmitAlert({ type: 'failure', msg });
    }
  };

  return (
    <div ref={pageRef} className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="gsap-reveal flex flex-wrap items-center justify-between gap-4 border-b border-warm-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">
            {t('providerOnboardingTitle')}
          </h1>
          <p className="mt-1 text-sm text-stone-muted">
            Submit CNIC &amp; trade credentials to receive the Verified badge across Sahulat.
          </p>
        </div>

        <Badge
          color={status === 'Verified' ? 'success' : status === 'Rejected' ? 'failure' : 'warning'}
          size="sm"
        >
          {status === 'Verified' ? (
            <BadgeCheck className="h-4 w-4" />
          ) : status === 'Rejected' ? (
            <ShieldAlert className="h-4 w-4" />
          ) : (
            <Clock className="h-4 w-4" />
          )}
          Status: {status}
        </Badge>
      </div>

      {submitAlert && (
        <Alert color={submitAlert.type} onDismiss={() => setSubmitAlert(null)}>
          {submitAlert.msg}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : (
        <div className="gsap-reveal grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                Credential Upload (multipart/form-data)
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="onb-cat" className="mb-1.5 block text-charcoal">
                    Primary Category
                  </Label>
                  <Select id="onb-cat" {...register('category', { required: true })}>
                    <option value="Home Services">Home Services</option>
                    <option value="Health Appointments">Health Appointments</option>
                    <option value="Bills">Bills</option>
                    <option value="Tutoring">Tutoring</option>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="onb-exp" className="mb-1.5 block text-charcoal">
                    Years of Experience
                  </Label>
                  <TextInput
                    id="onb-exp"
                    type="number"
                    {...register('experienceYears', {
                      required: 'Experience is required',
                      min: { value: 1, message: 'Minimum 1 year' },
                    })}
                  />
                  {errors.experienceYears && (
                    <p className="mt-1 text-xs text-red-700">{errors.experienceYears.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="onb-city" className="mb-1.5 block text-charcoal">
                    City
                  </Label>
                  <Select id="onb-city" {...register('city', { required: true })}>
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="onb-area" className="mb-1.5 block text-charcoal">
                    Service Area
                  </Label>
                  <TextInput
                    id="onb-area"
                    placeholder="Gulberg III"
                    {...register('area', { required: 'Area is required' })}
                  />
                  {errors.area && (
                    <p className="mt-1 text-xs text-red-700">{errors.area.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="onb-cnic" className="mb-1.5 block text-charcoal">
                  CNIC Number
                </Label>
                <TextInput
                  id="onb-cnic"
                  placeholder="35202-1234567-1"
                  {...register('cnicNumber', {
                    required: 'CNIC number is required',
                    minLength: { value: 10, message: 'Enter valid CNIC format' },
                  })}
                />
                {errors.cnicNumber && (
                  <p className="mt-1 text-xs text-red-700">{errors.cnicNumber.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="onb-cnic-file" className="mb-1.5 block text-charcoal">
                  CNIC Front/Back Scan (PDF, JPG, PNG)
                </Label>
                <FileInput
                  id="onb-cnic-file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  {...register('cnicDocument', { required: 'CNIC scan file is required' })}
                />
                {errors.cnicDocument && (
                  <p className="mt-1 text-xs text-red-700">{errors.cnicDocument.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="onb-cert-file" className="mb-1.5 block text-charcoal">
                  Trade License / PMDC / Academic Certificate (PDF, JPG, PNG)
                </Label>
                <FileInput
                  id="onb-cert-file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  {...register('certificateDocument', {
                    required: 'Certificate file is required',
                  })}
                />
                {errors.certificateDocument && (
                  <p className="mt-1 text-xs text-red-700">
                    {errors.certificateDocument.message}
                  </p>
                )}
              </div>

              <Button type="submit" color="default" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Spinner size="sm" className="me-2" />
                ) : (
                  <Upload className="me-1.5 h-4 w-4" />
                )}
                {t('submitDocuments')}
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-brand">
                <FileCheck2 className="h-5 w-5" />
                <h2 className="font-display text-lg font-semibold text-charcoal">
                  Current Submission
                </h2>
              </div>

              {!submission ? (
                <div className="rounded-xl border border-warm-border bg-porcelain p-5 text-sm text-stone-muted">
                  No documents submitted yet. Complete the form to enter the Admin verification
                  queue.
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="rounded-xl border border-warm-border bg-porcelain p-4">
                    <p className="text-xs text-stone-muted">Verification Decision</p>
                    <p className="mt-1 font-display text-lg font-bold text-charcoal">
                      {submission.status}
                    </p>
                    {submission.reviewNote && (
                      <p className="mt-1 text-xs text-stone-muted">{submission.reviewNote}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-stone-muted">Category &amp; Area</p>
                    <p className="font-medium text-charcoal">
                      {submission.category} · {submission.area}, {submission.city}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-muted">CNIC Reference</p>
                    <p className="font-mono text-xs text-charcoal tabular-nums">
                      {submission.cnicNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-muted">Uploaded Files</p>
                    <ul className="mt-1 space-y-1 font-mono text-xs text-emerald-brand">
                      <li>• {submission.cnicFileName}</li>
                      <li>• {submission.certificateFileName}</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs text-stone-muted">Submitted At</p>
                    <p className="font-mono text-xs text-stone-muted tabular-nums">
                      {new Date(submission.submittedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
