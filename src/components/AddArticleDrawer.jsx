import { useEffect, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { Alert, Button, Label, Select, Textarea, TextInput } from 'flowbite-react';
import { articlesApi } from '../services/api/sahulatApi';

const CATEGORIES = [
  'Home Care Guides',
  'Health & Wellness',
  'Utility & Bills',
  'Education & Tutoring',
  'Community',
];

export function AddArticleDrawer({ open, onClose, onCreated }) {
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Home Care Guides');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) {
      setVisible(false);
      return undefined;
    }
    const raf = requestAnimationFrame(() => setVisible(true));
    const handleEsc = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open, submitting, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Cover image must be 5 MB or smaller.');
      return;
    }
    setErrorMsg('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setTitle('');
    setCategory('Home Care Guides');
    setSummary('');
    setContent('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    setErrorMsg('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (title.trim().length < 4) {
      setErrorMsg('Title must be at least 4 characters long.');
      return;
    }
    if (summary.trim().length < 10) {
      setErrorMsg('Summary must be at least 10 characters long.');
      return;
    }
    if (content.trim().length < 20) {
      setErrorMsg('Article content must be at least 20 characters long.');
      return;
    }
    if (!imageFile) {
      setErrorMsg('Please upload a cover image for your article.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('summary', summary.trim());
      formData.append('content', content.trim());
      formData.append('image', imageFile);

      const created = await articlesApi.create(formData);
      resetForm();
      onCreated?.(created);
      onClose();
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Unable to submit article right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className={`fixed inset-0 bg-charcoal/45 backdrop-blur-[2px] transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-article-drawer-title"
        className={`relative z-10 flex h-full w-full max-w-lg flex-col border-s border-warm-border bg-white shadow-2xl transition-transform duration-200 ease-out ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-warm-border px-6 py-4">
          <div>
            <h2
              id="add-article-drawer-title"
              className="font-display text-lg font-bold text-charcoal"
            >
              Submit Community Article
            </h2>
            <p className="text-xs text-stone-muted">
              Articles publish publicly once reviewed and approved by an admin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => !submitting && onClose()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-warm-border bg-porcelain text-charcoal transition-colors hover:bg-ivory cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between overflow-y-auto p-6">
          <div className="space-y-4">
            {errorMsg && (
              <Alert color="failure" onDismiss={() => setErrorMsg('')}>
                {errorMsg}
              </Alert>
            )}

            <div>
              <Label htmlFor="article-title" className="mb-1.5 block text-xs font-semibold text-charcoal">
                Article Title
              </Label>
              <TextInput
                id="article-title"
                type="text"
                required
                placeholder="e.g., Pre-Summer Split AC Checklist for Lahore Homes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="article-category" className="mb-1.5 block text-xs font-semibold text-charcoal">
                Category
              </Label>
              <Select
                id="article-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="article-summary" className="mb-1.5 block text-xs font-semibold text-charcoal">
                Short Summary
              </Label>
              <Textarea
                id="article-summary"
                rows={2}
                required
                placeholder="One or two sentences summarizing what readers will learn..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="article-content" className="mb-1.5 block text-xs font-semibold text-charcoal">
                Full Article Content
              </Label>
              <Textarea
                id="article-content"
                rows={6}
                required
                placeholder="Write clear, helpful steps, safety notes, and neighborhood insights..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="article-image" className="mb-1.5 block text-xs font-semibold text-charcoal">
                Cover Image (JPG, PNG, or WEBP, max 5 MB)
              </Label>
              <label
                htmlFor="article-image"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-warm-border bg-porcelain/70 p-4 text-center transition-colors hover:border-emerald-brand hover:bg-porcelain"
              >
                {previewUrl ? (
                  <div className="w-full space-y-2">
                    <img
                      src={previewUrl}
                      alt="Selected cover preview"
                      className="h-40 w-full rounded-lg object-cover"
                    />
                    <span className="block text-xs font-medium text-emerald-brand">
                      Click to replace cover image ({imageFile?.name})
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 py-3">
                    <ImagePlus className="h-6 w-6 text-emerald-brand" />
                    <span className="text-xs font-medium text-charcoal">
                      Choose cover image
                    </span>
                    <span className="text-[11px] text-stone-muted">
                      Stored securely via Cloudinary / Sahulat media vault
                    </span>
                  </div>
                )}
                <input
                  id="article-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-warm-border pt-4">
            <Button
              type="button"
              color="light"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" color="default" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="me-1.5 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Article'
              )}
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}
