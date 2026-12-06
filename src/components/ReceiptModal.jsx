import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'flowbite-react';
import { useLanguage } from '../context/LanguageContext';

export function ReceiptModal({ booking, open, onClose }) {
  const { t } = useLanguage();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const trackingUrl = booking
    ? `${window.location.origin}/track/${booking.trackingNumber}`
    : '';

  useEffect(() => {
    if (!open || !trackingUrl) return;
    let active = true;
    QRCode.toDataURL(trackingUrl, {
      width: 152,
      margin: 1,
      color: {
        dark: '#1E40AF',
        light: '#F4F6F9',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, trackingUrl]);

  if (!booking) return null;

  const receipt = booking.receipt;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal show={open} onClose={onClose} size="lg">
      <ModalHeader>{t('receiptTitle')}</ModalHeader>
      <ModalBody>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-warm-border bg-porcelain p-4">
            <div>
              <p className="text-xs text-stone-muted">{t('trackingCodeLabel')}</p>
              <p className="font-mono text-lg font-semibold text-emerald-brand tabular-nums">
                {booking.trackingNumber}
              </p>
            </div>
            <div className="text-end">
              <p className="text-xs text-stone-muted">Payment Status</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-brand">
                <ShieldCheck className="h-4 w-4" />
                {receipt?.paymentStatus ?? booking.paymentStatus}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-stone-muted">Service</p>
                <p className="font-medium text-charcoal">{booking.serviceTitle}</p>
              </div>
              <div>
                <p className="text-xs text-stone-muted">Provider</p>
                <p className="font-medium text-charcoal">{booking.providerName}</p>
              </div>
              <div>
                <p className="text-xs text-stone-muted">Amount Paid</p>
                <p className="font-mono text-base font-semibold text-charcoal tabular-nums">
                  PKR {(receipt?.amountPaidPkr ?? booking.pricePkr).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-muted">Paid At</p>
                <p className="font-mono text-xs text-charcoal tabular-nums">
                  {receipt?.paidAt
                    ? new Date(receipt.paidAt).toLocaleString()
                    : new Date(booking.updatedAt).toLocaleString()}
                </p>
              </div>
              {receipt?.idempotencyKey && (
                <div>
                  <p className="text-xs text-stone-muted">Idempotency Reference</p>
                  <p className="truncate font-mono text-xs text-stone-muted">
                    {receipt.idempotencyKey}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-warm-border bg-porcelain p-4 text-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${booking.trackingNumber}`}
                  className="h-36 w-36 rounded-lg border border-warm-border"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-lg border border-warm-border bg-white text-xs text-stone-muted">
                  QR Preview
                </div>
              )}
              <p className="mt-2.5 text-xs font-medium text-charcoal">{t('publicTrackLink')}</p>
              <p className="mt-0.5 max-w-[200px] truncate font-mono text-[11px] text-stone-muted">
                /track/{booking.trackingNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warm-border bg-ivory/40 px-4 py-3">
            <span className="truncate font-mono text-xs text-charcoal">{trackingUrl}</span>
            <div className="flex items-center gap-2">
              <Button size="xs" color="light" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="me-1.5 h-3.5 w-3.5 text-emerald-brand" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="me-1.5 h-3.5 w-3.5" />
                    {t('copyLink')}
                  </>
                )}
              </Button>
              <Button as={Link} to={`/track/${booking.trackingNumber}`} size="xs" color="default">
                <ExternalLink className="me-1.5 h-3.5 w-3.5" />
                Open
              </Button>
            </div>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button color="light" onClick={onClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
