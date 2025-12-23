import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
const HomePage = lazy(() => import('./pages/HomePage'));
const GamesPage = lazy(() => import('./pages/GamesPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ArtilleryTycoonPage = lazy(() => import('./pages/ArtilleryTycoonPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.tsx'));
const BlogManagementPage = lazy(() => import('./pages/BlogManagementPage'));
const GameManagementPage = lazy(() => import('./pages/GameManagementPage'));
const NewsManagementPage = lazy(() => import('./pages/NewsManagementPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
import Header from './components/Header';
import Footer from './components/Footer';
import TargetCursor from './components/TargetCursor';
import BackToTopButton from './components/BackToTopButton';
import ScrollToTop from './components/ScrollToTop';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="relative bg-dark-bg font-sans min-h-screen">
          <TargetCursor targetSelector={".cursor-target, button, a, [role='button']"} spinDuration={2} hideDefaultCursor={true} />
          {/* Optional: Add a subtle noise overlay for texture */}
          <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: 'url(https://www.transparenttextures.com/patterns/subtle-noise.png)' }}></div>
          <div className="relative z-10">
            <Header />
            <main>
              <Suspense fallback={<div className="py-24 text-center text-gray-400">Loading...</div>}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:id" element={<BlogPostPage />} />
                  <Route path="/games" element={<GamesPage />} />
                  <Route path="/games/artillery-tycoon" element={<ArtilleryTycoonPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsOfServicePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute requireAdmin={true}>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/blogs"
                    element={
                      <ProtectedRoute requireAdmin={true}>
                        <BlogManagementPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/games"
                    element={
                      <ProtectedRoute requireAdmin={true}>
                        <GameManagementPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/news"
                    element={
                      <ProtectedRoute requireAdmin={true}>
                        <NewsManagementPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/news" element={<NewsPage />} />
                  <Route path="/news/:id" element={<NewsDetailPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <BackToTopButton />
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;