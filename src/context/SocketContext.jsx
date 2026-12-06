import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { notificationsApi } from '../services/api/sahulatApi';
import { useAuth } from './AuthContext';

const SocketContext = createContext(undefined);

export function SocketProvider({ children }) {
  const { token, user, refreshUser } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveBanner, setLiveBanner] = useState(null);

  const bookingListeners = useRef(new Set());
  const newJobListeners = useRef(new Set());
  const catalogListeners = useRef(new Set());
  const verificationListeners = useRef(new Set());

  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  const refreshNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      seenIdsRef.current = new Set();
      initializedRef.current = false;
      return;
    }
    try {
      const data = await notificationsApi.list();
      const incoming = Array.isArray(data.notifications) ? data.notifications : [];
      if (initializedRef.current) {
        const newestUnread = incoming.find(
          (item) => !item.read && !seenIdsRef.current.has(item.id),
        );
        if (newestUnread) {
          setLiveBanner(newestUnread);
        }
      }
      seenIdsRef.current = new Set(incoming.map((item) => item.id));
      initializedRef.current = true;
      setNotifications(incoming);
      setUnreadCount(data.unreadCount ?? incoming.filter((item) => !item.read).length);
    } catch {
      // Ignore transient polling errors
    }
  }, [token]);

  useEffect(() => {
    refreshNotifications();
    if (!token || !user) return undefined;
    const pollId = setInterval(() => {
      refreshNotifications();
    }, 4000);
    return () => clearInterval(pollId);
  }, [refreshNotifications, token, user?.id]);

  useEffect(() => {
    if (!token || !user) {
      setConnected(false);
      setSocket(null);
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const s = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    s.on('connect', () => {
      setConnected(true);
    });

    s.on('disconnect', () => {
      setConnected(false);
    });

    s.on('booking:status_updated', (booking) => {
      bookingListeners.current.forEach((fn) => fn(booking));
    });

    s.on('booking:new_job', (booking) => {
      newJobListeners.current.forEach((fn) => fn(booking));
    });

    s.on('catalog:updated', () => {
      catalogListeners.current.forEach((fn) => fn());
    });

    s.on('provider:verified', (sub) => {
      verificationListeners.current.forEach((fn) => fn(sub));
      refreshUser();
    });

    setSocket(s);

    return () => {
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [token, user?.id, refreshUser]);

  const markRead = useCallback(async (id) => {
    try {
      const res = await notificationsApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount(res.unreadCount);
    } catch {
      // Ignore transient errors
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      const res = await notificationsApi.markAllRead();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Ignore transient errors
    }
  }, []);

  const dismissLiveBanner = useCallback(() => setLiveBanner(null), []);

  const onBookingUpdate = useCallback((handler) => {
    bookingListeners.current.add(handler);
    return () => {
      bookingListeners.current.delete(handler);
    };
  }, []);

  const onNewJob = useCallback((handler) => {
    newJobListeners.current.add(handler);
    return () => {
      newJobListeners.current.delete(handler);
    };
  }, []);

  const onCatalogUpdate = useCallback((handler) => {
    catalogListeners.current.add(handler);
    return () => {
      catalogListeners.current.delete(handler);
    };
  }, []);

  const onProviderVerified = useCallback((handler) => {
    verificationListeners.current.add(handler);
    return () => {
      verificationListeners.current.delete(handler);
    };
  }, []);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        notifications,
        unreadCount,
        liveBanner,
        dismissLiveBanner,
        refreshNotifications,
        markRead,
        markAllRead,
        onBookingUpdate,
        onNewJob,
        onCatalogUpdate,
        onProviderVerified,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return ctx;
}
