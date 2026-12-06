import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Plus, Search } from 'lucide-react';
import { Alert, Button, Spinner } from 'flowbite-react';
import { AddArticleDrawer } from '../components/AddArticleDrawer';
import { useAuth } from '../context/AuthContext';
import { resolveMediaUrl } from '../services/api/axiosClient';
import { articlesApi } from '../services/api/sahulatApi';

const CATEGORIES = [
  'All',
  'Home Care Guides',
  'Health & Wellness',
  'Utility & Bills',
  'Education & Tutoring',
  'Community',
];

function StatusLabel({ status }) {
  const styles = {
    approved: 'text-emerald-700',
    pending: 'text-amber-700',
    rejected: 'text-red-700',
  };
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending';
  return (
    <span className={`text-xs font-semibold ${styles[status] || 'text-stone-muted'}`}>
      {label}
    </span>
  );
}

function ArticleCover({ imageUrl, title }) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(imageUrl);

  if (!resolved || failed) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-ivory to-porcelain px-4 text-center">
        <BookOpen className="h-7 w-7 text-emerald-brand" />
        <span className="mt-2 line-clamp-2 text-xs font-medium text-stone-muted">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
    />
  );
}

export function ArticlesPage() {
  const { user } = useAuth();
  const [publicArticles, setPublicArticles] = useState([]);
  const [myArticles, setMyArticles] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');

  const loadArticles = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const [pubList, mineList] = await Promise.all([
          articlesApi.listPublic({
            category: category === 'All' ? undefined : category,
            q: search.trim() || undefined,
          }),
          user ? articlesApi.listMine() : Promise.resolve([]),
        ]);
        setPublicArticles(pubList);
        setMyArticles(mineList);
        setErrorMsg('');
      } catch (err) {
        if (!silent) {
          setErrorMsg(err?.response?.data?.message || 'Unable to load articles.');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [category, search, user],
  );

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  // Poll every 5 seconds so admin approvals/rejections sync without reload
  useEffect(() => {
    const pollId = setInterval(() => {
      loadArticles({ silent: true });
    }, 5000);
    return () => clearInterval(pollId);
  }, [loadArticles]);

  const handleCreated = (created) => {
    setSubmitSuccess(
      `"${created.title}" has been submitted for admin review. It will publish automatically once approved.`,
    );
    loadArticles({ silent: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-warm-border pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal">
            Community Guides &amp; Articles
          </h1>
          <p className="mt-2 text-sm text-stone-muted">
            Practical neighborhood tips on home maintenance, healthcare visits, utility bills, and tutoring written by Sahulat members.
          </p>
        </div>

        <div className="shrink-0">
          {user ? (
            <Button color="default" onClick={() => setDrawerOpen(true)}>
              <Plus className="me-1.5 h-4 w-4" />
              Add Article
            </Button>
          ) : (
            <Button as={Link} to="/login" color="default">
              Sign In to Add Article
            </Button>
          )}
        </div>
      </div>

      {submitSuccess && (
        <Alert color="success" onDismiss={() => setSubmitSuccess('')}>
          {submitSuccess}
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

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-ivory p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-white text-emerald-brand shadow-sm'
                  : 'text-stone-muted hover:text-charcoal'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search published articles..."
            className="w-full rounded-xl border border-warm-border bg-white py-2 ps-9 pe-3 text-sm text-charcoal focus:border-emerald-brand focus:outline-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-charcoal">
            Published Articles
          </h2>
          <span className="font-mono text-xs text-stone-muted tabular-nums">
            {publicArticles.length} published
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <Spinner size="lg" color="success" />
          </div>
        ) : publicArticles.length === 0 ? (
          <div className="rounded-2xl border border-warm-border bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-charcoal">No published articles yet.</p>
            <p className="mt-1 text-xs text-stone-muted">
              Approved community articles appear here automatically after admin review.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publicArticles.map((art) => (
              <Link
                key={art.id}
                to={`/articles/${art.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-warm-border bg-white transition-colors hover:border-emerald-brand/50"
              >
                <ArticleCover imageUrl={art.imageUrl} title={art.title} />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-muted">
                      <span className="font-medium text-emerald-brand">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <time className="font-mono tabular-nums">
                        {new Date(art.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-charcoal group-hover:text-emerald-brand">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-muted">
                      {art.summary}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-brand">
                    Read article
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {user && (
        <section className="space-y-4 border-t border-warm-border pt-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-charcoal">
                My Submitted Articles
              </h2>
              <p className="text-xs text-stone-muted">
                Status updates automatically as soon as an admin approves or rejects your submission.
              </p>
            </div>
            <span className="font-mono text-xs text-stone-muted tabular-nums">
              {myArticles.length} total
            </span>
          </div>

          {myArticles.length === 0 ? (
            <div className="rounded-2xl border border-warm-border bg-white px-6 py-8 text-center text-sm text-stone-muted">
              You have not submitted any articles yet. Click Add Article to write your first post.
            </div>
          ) : (
            <div className="divide-y divide-warm-border overflow-hidden rounded-2xl border border-warm-border bg-white">
              {myArticles.map((art) => (
                <div
                  key={art.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <StatusLabel status={art.status} />
                      <span aria-hidden="true" className="text-stone-muted">·</span>
                      <span className="text-stone-muted">{art.category}</span>
                      <span aria-hidden="true" className="text-stone-muted">·</span>
                      <time className="font-mono text-stone-muted tabular-nums">
                        {new Date(art.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3 className="truncate font-display text-base font-semibold text-charcoal">
                      {art.title}
                    </h3>
                    {art.reviewNote && (
                      <p className="text-xs text-stone-muted">Admin note: {art.reviewNote}</p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <Button as={Link} to={`/articles/${art.id}`} size="xs" color="light">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <AddArticleDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
