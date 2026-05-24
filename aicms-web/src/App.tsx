import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Home from './pages/public/Home';
import Blogs from './pages/public/Blogs';
import BlogDetail from './pages/public/BlogDetail';
import Contact from './pages/public/Contact';
import NotFound from './pages/public/NotFound';
import Privacy from './pages/public/Privacy';
import Terms from './pages/public/Terms';
import SocialCallback from './pages/auth/SocialCallback';
import AdminLogin from './pages/auth/AdminLogin';
import AdminDashboard from './pages/admin/Dashboard';
import SliderManager from './pages/admin/SliderManager';
import BannerManager from './pages/admin/BannerManager';
import MenuManager from './pages/admin/MenuManager';
import SettingsManager from './pages/admin/SettingsManager';
import BlogsManager from './pages/admin/BlogsManager';
import UsersManager from './pages/admin/UsersManager';
import CategoriesManager from './pages/admin/CategoriesManager';
import ContactManager from './pages/admin/ContactManager';
import AdminMenuManager from './pages/admin/AdminMenuManager';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');
  if (!token || !user) return <Navigate to="/admin/login" replace />;
  if (roles && !roles.includes(user.role)) return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white"><div className="text-center"><div className="text-5xl mb-4">🚫</div><p className="text-xl font-bold">Хандах эрхгүй</p></div></div>;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<BlogDetail />} />
            <Route path="/:slug" element={<BlogDetail isPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/contacts" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/auth/callback" element={<SocialCallback />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/cms/sliders" element={<SliderManager />} />
            <Route path="/admin/cms/banners" element={<BannerManager />} />
            <Route path="/admin/cms/menus" element={<MenuManager />} />
            <Route path="/admin/cms/settings" element={<SettingsManager />} />
            <Route path="/admin/blogs" element={<BlogsManager />} />
            <Route path="/admin/users" element={<UsersManager />} />
            <Route path="/admin/categories" element={<CategoriesManager />} />
            <Route path="/admin/contacts" element={<ContactManager />} />
            <Route path="/admin/menus-order" element={<AdminMenuManager />} />
          </Route>
        </Routes>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
