import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import { Alert, Button, Spinner } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { resolveMediaUrl } from '../services/api/axiosClient';
import { articlesApi } from '../services/api/sahulatApi';

export function ArticleDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const loadArticle = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await articlesApi.getById(id);
        setArticle(data);
        setErrorMsg('');
      } catch (err) {
        if (!silent) {
          setErrorMsg(
            err?.response?.data?.message || 'Unable to load this article.',
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  // Keep status synced via polling while viewing
  useEffect(() => {
    const pollId = setInterval(() => {
      loadArticle({ silent: true });
    }, 5000);
    return () => clearInterval(pollId);
  }, [loadArticle]);

  const handleStatusChange = async (status) => {
    setUpdating(true);
    setActionMsg('');
    try {
      const updated = await articlesApi.updateStatus(article.id, status);
      setArticle(updated);
      setActionMsg(`Article marked as ${updated.status}.`);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Could not update article status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Spinner size="lg" color="success" />
      </div>
    );
  }

  if (errorMsg || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-4">
        <Alert color="failure">{errorMsg || 'Article not found.'}</Alert>
        <Button as={Link} to="/articles" color="light" size="sm">
          <ArrowLeft className="me-1.5 h-4 w-4" />
          Back to Articles
        </Button>
      </div>
    );
  }

  const coverSrc = resolveMediaUrl(article.imageUrl);
  const statusLabel =
    article.status.charAt(0).toUpperCase() + article.status.slice(1);

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          as={Link}
          to={user?.role === 'admin' ? '/admin/articles' : '/articles'}
          color="light"
          size="sm"
        >
          <ArrowLeft className="me-1.5 h-4 w-4" />
          {user?.role === 'admin' ? 'Back to Admin Articles' : 'Back to Articles'}
        </Button>

        {user?.role === 'admin' && (
          <div className="flex items-center gap-2">
            <Button
              size="xs"
              color="default"
              disabled={updating || article.status === 'approved'}
              onClick={() => handleStatusChange('approved')}
            >
              <CheckCircle2 className="me-1 h-3.5 w-3.5" />
              Approve
            </Button>
            <Button
              size="xs"
              color="failure"
              disabled={updating || article.status === 'rejected'}
              onClick={() => handleStatusChange('rejected')}
            >
              <XCircle className="me-1 h-3.5 w-3.5" />
              Reject
            </Button>
          </div>
        )}
      </div>

      {actionMsg && (
        <Alert color="success" onDismiss={() => setActionMsg('')}>
          {actionMsg}
        </Alert>
      )}

      {article.status !== 'approved' && (
        <Alert color={article.status === 'rejected' ? 'failure' : 'warning'}>
          <span className="font-semibold">Status: {statusLabel}</span>
          {article.reviewNote ? ` — ${article.reviewNote}` : ' — Awaiting admin approval before public listing.'}
        </Alert>
      )}

      <div className="overflow-hidden rounded-2xl border border-warm-border bg-white">
        {coverSrc && !imgFailed ? (
          <img
            src={coverSrc}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="max-h-[420px] w-full object-cover"
          />
        ) : (
          <div className="flex h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-ivory to-porcelain px-6 text-center">
            <BookOpen className="h-9 w-9 text-emerald-brand" />
            <span className="mt-2 text-sm font-medium text-stone-muted">{article.title}</span>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-muted">
            <span className="font-semibold text-emerald-brand">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>By {article.authorName}</span>
            <span aria-hidden="true">·</span>
            <time className="font-mono tabular-nums">
              {new Date(article.createdAt).toLocaleString()}
            </time>
            <span aria-hidden="true">·</span>
            <span>Status: {statusLabel}</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            {article.title}
          </h1>

          <p className="border-b border-warm-border pb-5 text-base font-medium leading-relaxed text-stone-muted">
            {article.summary}
          </p>

          <div className="space-y-4 text-sm leading-7 text-charcoal whitespace-pre-line">
            {article.content}
          </div>
        </div>
      </div>
    </article>
  );
}
