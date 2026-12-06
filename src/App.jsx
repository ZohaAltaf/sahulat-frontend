import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from 'flowbite-react';
import { LayoutShell } from './components/LayoutShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { SocketProvider } from './context/SocketContext';
import { AdminArticlesPage } from './pages/AdminArticlesPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { BookingDetailPage } from './pages/BookingDetailPage';
import { BookingsPage } from './pages/BookingsPage';
import { LoginPage } from './pages/LoginPage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';
import { ProviderOnboardingPage } from './pages/ProviderOnboardingPage';
import { RegisterPage } from './pages/RegisterPage';
import { SafetySupportPage } from './pages/SafetySupportPage';
import { ServicesMarketplacePage } from './pages/ServicesMarketplacePage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { WalletPage } from './pages/WalletPage';
import { sahulatFlowbiteTheme } from './theme/flowbiteTheme';

export default function App() {
  return (
    <ThemeProvider theme={sahulatFlowbiteTheme}>
      <BrowserRouter>
        <LanguageProvider>
          <AuthProvider>
            <SocketProvider>
              <LayoutShell>
                <Routes>
                  <Route path="/" element={<ServicesMarketplacePage />} />
                  <Route path="/articles" element={<ArticlesPage />} />
                  <Route path="/articles/:id" element={<ArticleDetailPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/safety" element={<SafetySupportPage />} />
                  <Route
                    path="/track/:trackingNumber"
                    element={<BookingDetailPage isPublicTrack />}
                  />

                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'admin']}>
                        <UserDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings"
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'admin']}>
                        <BookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings/:id"
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'provider', 'admin']}>
                        <BookingDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/wallet"
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'admin']}>
                        <WalletPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/provider"
                    element={
                      <ProtectedRoute allowedRoles={['provider', 'admin']}>
                        <ProviderDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/provider/onboarding"
                    element={
                      <ProtectedRoute allowedRoles={['provider']}>
                        <ProviderOnboardingPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/articles"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminArticlesPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </LayoutShell>
            </SocketProvider>
          </AuthProvider>
        </LanguageProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
