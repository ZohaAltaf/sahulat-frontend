import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  Alert,
  Button,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from 'flowbite-react';
import { resolveMediaUrl } from '../services/api/axiosClient';
import { articlesApi } from '../services/api/sahulatApi';

function ArticleThumb({ imageUrl, title }) {
  const [failed, setFailed] = useState(false);
  const src = resolveMediaUrl(imageUrl);
  if (!src || failed) {
    return (
      <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-warm-border bg-porcelain">
        <BookOpen className="h-4 w-4 text-emerald-brand" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-11 w-14 shrink-0 rounded-lg border border-warm-border object-cover"
    />
  );
}

export function AdminArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionAlert, setActionAlert] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const loadArticles = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const list = await articlesApi.listAdminAll();
      setArticles(list);
      setErrorMsg('');
    } catch (err) {
      if (!silent) {
        setErrorMsg(
          err?.response?.data?.message || 'Unable to load articles for admin review.',
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  // Poll every 5 seconds so new user articles appear without reload
  useEffect(() => {
    const pollId = setInterval(() => {
      loadArticles({ silent: true });
    }, 5000);
    return () => clearInterval(pollId);
  }, [loadArticles]);

  const handleStatusChange = async (articleId, statusOrAction) => {
    setUpdatingId(articleId);
    setActionAlert(null);
    try {
      const updated = await articlesApi.updateStatus(articleId, statusOrAction);
      setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setActionAlert({
        type: 'success',
        msg: `"${updated.title}" updated to ${updated.status}. Author notified.`,
      });
    } catch (err) {
      setActionAlert({
        type: 'failure',
        msg: err?.response?.data?.message || 'Could not update article status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const needle = searchTerm.trim().toLowerCase();
  const filteredArticles = articles.filter((art) => {
    if (statusFilter !== 'All' && art.status !== statusFilter.toLowerCase()) return false;
    if (!needle) return true;
    return (
      art.title.toLowerCase().includes(needle) ||
      art.authorName.toLowerCase().includes(needle) ||
      art.category.toLowerCase().includes(needle)
    );
  });

  const pendingCount = articles.filter((a) => a.status === 'pending').length;
  const approvedCount = articles.filter((a) => a.status === 'approved').length;
  const rejectedCount = articles.filter((a) => a.status === 'rejected').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-warm-border pb-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-brand hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Console
          </Link>
          <h1 className="font-display text-2xl font-bold text-charcoal">
            Articles Moderation Queue
          </h1>
          <p className="text-xs text-stone-muted">
            Approve, reject, or inspect user-submitted community articles. Authors receive instant polling notifications.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search articles or authors..."
            className="w-full rounded-xl border border-warm-border bg-white py-2 ps-9 pe-3 text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-warm-border bg-white p-4">
          <p className="text-xs text-stone-muted">Total Articles</p>
          <p className="mt-1 font-mono text-2xl font-bold text-charcoal tabular-nums">
            {articles.length}
          </p>
        </div>
        <div className="rounded-2xl border border-warm-border bg-white p-4">
          <p className="text-xs text-stone-muted">Pending Review</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-warm-border bg-white p-4">
          <p className="text-xs text-stone-muted">Approved</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-brand tabular-nums">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-warm-border bg-white p-4">
          <p className="text-xs text-stone-muted">Rejected</p>
          <p className="mt-1 font-mono text-2xl font-bold text-red-700 tabular-nums">
            {rejectedCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-ivory p-1 w-fit">
        {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === tab
                ? 'bg-white text-emerald-brand shadow-sm'
                : 'text-stone-muted hover:text-charcoal'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {actionAlert && (
        <Alert color={actionAlert.type} onDismiss={() => setActionAlert(null)}>
          {actionAlert.msg}
        </Alert>
      )}

      {errorMsg && (
        <Alert color="failure">
          <div className="flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <Button size="xs" color="light" onClick={() => loadArticles()}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center">
          <Spinner size="lg" color="success" />
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-warm-border bg-white px-6 py-14 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-stone-muted" />
          <p className="mt-3 font-display text-base font-semibold text-charcoal">
            No articles created yet.
          </p>
          <p className="mt-1 text-xs text-stone-muted">
            When signed-in users submit articles from the Articles page, they will appear in this table for approval.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-warm-border bg-white">
          <Table hoverable>
            <TableHead>
              <TableRow>
                <TableHeadCell>Article</TableHeadCell>
                <TableHeadCell>Author</TableHeadCell>
                <TableHeadCell>Category</TableHeadCell>
                <TableHeadCell>Status</TableHeadCell>
                <TableHeadCell>Submitted</TableHeadCell>
                <TableHeadCell className="text-end">Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredArticles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-stone-muted">
                    No articles match the selected filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredArticles.map((art) => {
                  const statusTone =
                    art.status === 'approved'
                      ? 'text-emerald-700'
                      : art.status === 'rejected'
                        ? 'text-red-700'
                        : 'text-amber-700';
                  return (
                    <TableRow key={art.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <ArticleThumb imageUrl={art.imageUrl} title={art.title} />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-charcoal">{art.title}</p>
                            <p className="truncate text-xs text-stone-muted">{art.summary}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-charcoal">
                        <p className="font-medium">{art.authorName}</p>
                        <p className="text-stone-muted">{art.authorEmail}</p>
                      </TableCell>
                      <TableCell className="text-xs text-charcoal whitespace-nowrap">
                        {art.category}
                      </TableCell>
                      <TableCell className={`text-xs font-semibold capitalize ${statusTone}`}>
                        {art.status}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-stone-muted tabular-nums whitespace-nowrap">
                        {new Date(art.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="xs"
                            color="default"
                            disabled={updatingId === art.id || art.status === 'approved'}
                            onClick={() => handleStatusChange(art.id, 'approved')}
                          >
                            <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            size="xs"
                            color="failure"
                            disabled={updatingId === art.id || art.status === 'rejected'}
                            onClick={() => handleStatusChange(art.id, 'rejected')}
                          >
                            <XCircle className="me-1 h-3.5 w-3.5" />
                            Reject
                          </Button>
                          <Button
                            size="xs"
                            color="light"
                            disabled={updatingId === art.id}
                            onClick={() => handleStatusChange(art.id, 'toggle')}
                            title="Toggle Approved / Rejected"
                          >
                            <RefreshCw className="me-1 h-3.5 w-3.5" />
                            Toggle
                          </Button>
                          <Button
                            as={Link}
                            to={`/articles/${art.id}`}
                            size="xs"
                            color="light"
                          >
                            <Eye className="me-1 h-3.5 w-3.5" />
                            View
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
