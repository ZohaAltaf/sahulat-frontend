import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, FileText, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';

export function NavbarNotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead, refreshNotifications } = useSocket();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      refreshNotifications();
    }
  };

  const handleOpenTarget = async (item) => {
    if (!item.read) {
      await markRead(item.id);
    }
    if (item.articleId) {
      setOpen(false);
      navigate(
        item.type === 'article_review' ? '/admin/articles' : `/articles/${item.articleId}`,
      );
      return;
    }
    if (item.trackingNumber) {
      setOpen(false);
      navigate(`/track/${item.trackingNumber}`);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-warm-border bg-white text-charcoal transition-colors hover:bg-ivory cursor-pointer"
        aria-label="Open notifications"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4 text-emerald-brand" />
        {unreadCount > 0 && (
          <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-heather px-1 font-mono text-[10px] font-bold text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="User notifications"
          className="absolute end-0 top-11 z-50 w-80 sm:w-96 rounded-2xl border border-warm-border bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-warm-border px-4 py-3">
            <div>
              <h3 className="font-display text-sm font-semibold text-charcoal">
                {t('notificationsTitle')}
              </h3>
              <p className="text-[11px] text-stone-muted tabular-nums">
                {unreadCount} unread
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-lg border border-warm-border px-2.5 py-1 text-xs font-medium text-emerald-brand transition-colors hover:bg-porcelain cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {t('markAllRead')}
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto p-3 space-y-2">
            {notifications.length === 0 ? (
              <div className="rounded-xl border border-warm-border bg-porcelain px-4 py-7 text-center text-xs text-stone-muted">
                {t('noNotifications')}
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    item.read
                      ? 'border-warm-border bg-white'
                      : 'border-emerald-brand/30 bg-emerald-soft/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-semibold text-charcoal">{item.title}</h4>
                    <time className="shrink-0 font-mono text-[11px] tabular-nums text-stone-muted">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-stone-muted">{item.message}</p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    {item.articleId ? (
                      <button
                        type="button"
                        onClick={() => handleOpenTarget(item)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-brand hover:underline cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {item.type === 'article_review' ? 'Review in Admin' : 'View Article'}
                      </button>
                    ) : item.trackingNumber ? (
                      <button
                        type="button"
                        onClick={() => handleOpenTarget(item)}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-emerald-brand hover:underline cursor-pointer"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Track {item.trackingNumber}
                      </button>
                    ) : (
                      <span />
                    )}

                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => markRead(item.id)}
                        className="text-xs font-medium text-heather hover:text-charcoal cursor-pointer"
                      >
                        {t('markRead')}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
