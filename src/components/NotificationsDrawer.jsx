import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Button, Drawer, DrawerHeader, DrawerItems } from 'flowbite-react';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../context/SocketContext';

export function NotificationsDrawer({ open, onClose }) {
  const { notifications, unreadCount, markRead, markAllRead } = useSocket();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleOpenTracking = async (id, trackingNumber, read) => {
    if (!read) {
      await markRead(id);
    }
    if (trackingNumber) {
      onClose();
      navigate(`/track/${trackingNumber}`);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} position="right" className="w-full max-w-md bg-white">
      <DrawerHeader
        title={`${t('notificationsTitle')} (${unreadCount})`}
        titleIcon={() => <Bell className="me-2 h-4 w-4 text-emerald-brand" />}
      />
      <DrawerItems className="mt-4 space-y-4">
        <div className="flex items-center justify-between border-b border-warm-border pb-3">
          <span className="text-xs font-medium text-stone-muted">
            {unreadCount} unread updates
          </span>
          {unreadCount > 0 && (
            <Button size="xs" color="light" onClick={markAllRead}>
              <CheckCheck className="me-1.5 h-3.5 w-3.5 text-emerald-brand" />
              {t('markAllRead')}
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="rounded-xl border border-warm-border bg-porcelain px-4 py-8 text-center text-sm text-stone-muted">
            {t('noNotifications')}
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition-colors ${
                  item.read
                    ? 'border-warm-border bg-white'
                    : 'border-emerald-brand/30 bg-emerald-soft/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-charcoal">{item.title}</h4>
                  <time className="shrink-0 font-mono text-[11px] tabular-nums text-stone-muted">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-stone-muted">{item.message}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  {item.trackingNumber ? (
                    <button
                      type="button"
                      onClick={() => handleOpenTracking(item.id, item.trackingNumber, item.read)}
                      className="font-mono text-xs font-medium text-emerald-brand underline-offset-2 hover:underline cursor-pointer"
                    >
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
            ))}
          </div>
        )}
      </DrawerItems>
    </Drawer>
  );
}
