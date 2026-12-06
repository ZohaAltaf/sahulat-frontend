import { axiosClient } from './axiosClient';

export const authApi = {
  getAdminSetupStatus: async () => {
    const { data } = await axiosClient.get('/auth/admin-setup-status');
    return data;
  },
  login: async (payload) => {
    const { data } = await axiosClient.post('/auth/login', payload);
    return data;
  },
  register: async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data;
  },
  getSession: async () => {
    const { data } = await axiosClient.get('/auth/session');
    return data;
  },
  getMe: async () => {
    const { data } = await axiosClient.get('/auth/me');
    return data.user;
  },
  logout: async () => {
    await axiosClient.post('/auth/logout');
  },
};

export const servicesApi = {
  list: async (params) => {
    const { data } = await axiosClient.get('/services', { params });
    return data.services;
  },
};

export const bookingsApi = {
  list: async () => {
    const { data } = await axiosClient.get('/bookings');
    return data.bookings;
  },
  getById: async (idOrTracking) => {
    const { data } = await axiosClient.get(`/bookings/${encodeURIComponent(idOrTracking)}`);
    return data.booking;
  },
  trackPublic: async (trackingNumber) => {
    const { data } = await axiosClient.get(
      `/bookings/track/${encodeURIComponent(trackingNumber)}`,
    );
    return data.tracking;
  },
  create: async (payload) => {
    const { data } = await axiosClient.post('/bookings', payload);
    return data.booking;
  },
  updateStatus: async (bookingId, status, note) => {
    const { data } = await axiosClient.patch(`/bookings/${bookingId}/status`, {
      status,
      note,
    });
    return data.booking;
  },
};

export const walletApi = {
  getWallet: async () => {
    const { data } = await axiosClient.get('/wallet');
    return data;
  },
  topUp: async (amountPkr) => {
    const { data } = await axiosClient.post('/wallet/topup', { amountPkr });
    return data;
  },
  payBooking: async (bookingId, idempotencyKey) => {
    const { data } = await axiosClient.post(
      '/wallet/pay',
      { bookingId },
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
    );
    return data;
  },
};

export const providerApi = {
  getOnboarding: async () => {
    const { data } = await axiosClient.get('/providers/onboarding');
    return data;
  },
  submitOnboarding: async (formData) => {
    const { data } = await axiosClient.post('/providers/onboarding', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.submission;
  },
};

export const notificationsApi = {
  list: async () => {
    const { data } = await axiosClient.get('/notifications');
    return data;
  },
  markRead: async (id) => {
    const { data } = await axiosClient.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllRead: async () => {
    const { data } = await axiosClient.post('/notifications/read-all');
    return data;
  },
};

export const adminApi = {
  getOverview: async () => {
    const { data } = await axiosClient.get('/admin/overview');
    return data;
  },
  verifyProvider: async (submissionId, status, reviewNote) => {
    const { data } = await axiosClient.patch(`/admin/providers/${submissionId}/verify`, {
      status,
      reviewNote,
    });
    return data.submission;
  },
};

export const supportApi = {
  createTicket: async (payload) => {
    const { data } = await axiosClient.post('/support', payload);
    return data;
  },
};

export const articlesApi = {
  listPublic: async (params) => {
    const { data } = await axiosClient.get('/articles', { params });
    return data.articles;
  },
  listMine: async () => {
    const { data } = await axiosClient.get('/articles/my');
    return data.articles;
  },
  listAdminAll: async (params) => {
    const { data } = await axiosClient.get('/articles/admin/all', { params });
    return data.articles;
  },
  getById: async (id) => {
    const { data } = await axiosClient.get(`/articles/${encodeURIComponent(id)}`);
    return data.article;
  },
  create: async (formData) => {
    const { data } = await axiosClient.post('/articles', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.article;
  },
  updateStatus: async (id, statusOrAction, reviewNote) => {
    const payload =
      statusOrAction === 'toggle'
        ? { action: 'toggle', reviewNote }
        : { status: statusOrAction, reviewNote };
    const { data } = await axiosClient.patch(`/articles/${encodeURIComponent(id)}/status`, payload);
    return data.article;
  },
  remove: async (id) => {
    const { data } = await axiosClient.delete(`/articles/${encodeURIComponent(id)}`);
    return data;
  },
};
