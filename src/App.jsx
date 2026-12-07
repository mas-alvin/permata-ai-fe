import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import ShaderBackground from './components/MainContent/ShaderBackground';
import TopBar from './components/MainContent/TopBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';
import ProfilePage from './pages/ProfilePage';
import UsagePage from './pages/UsagePage';
import IotLearningPage from './pages/IotLearningPage';
import { ConfirmModalProvider } from './context/ConfirmModalProvider';
import { useFaviconTheme } from './hooks/useFaviconTheme';
import { useBootstrapAuth } from './hooks/useBootstrapAuth';

/**
 * Halaman akun (profil, pengaturan, usage, admin) — wajib login.
 * Cookie JWT httpOnly dicek saat boot; jika tidak ada, user dilempar ke /login.
 */
function ProtectedRoute({ children }) {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isAuthResolved = useSelector((state) => state.auth.isAuthResolved);

  // Tunggu sampai status login selesai dicek, agar tidak mengedip ke /login.
  if (!isAuthResolved) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.user?.role);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/chat/new" replace />;
  return children;
}

function ChatLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="text-slate-800 dark:text-slate-100 antialiased h-screen w-screen overflow-hidden flex font-sans relative bg-gradient-to-br from-[#F5F2EF] via-[#FAF8F5] to-[#F0EBE5] dark:from-[#090709] dark:via-[#0d0b0e] dark:to-[#120f14] p-0 gap-0 transition-colors">
      <Sidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} onClose={closeSidebar} />
      <div className="flex-1 min-w-0 h-full flex flex-col relative overflow-hidden">
        <Outlet context={{ onToggleSidebar: toggleSidebar, isSidebarOpen }} />
      </div>
    </div>
  );
}

export default function App() {
  // Favicon mengikuti tema aktif (terang → permata.svg, gelap → logodark.png).
  useFaviconTheme();
  // Validasi cookie JWT httpOnly saat boot: reload tidak menghapus sesi.
  useBootstrapAuth();

  return (
    <ConfirmModalProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth pages — standalone, tanpa sidebar */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Chat & IoT Learning Studio — boleh tanpa login (mode tamu). */}
          <Route element={<ChatLayout />}>
            <Route path="/chat/:id" element={<ChatPage />} />
            <Route path="/iot" element={<IotLearningPage />} />
          </Route>

          {/* Halaman akun — wajib login */}
          <Route element={<ProtectedRoute><ChatLayout /></ProtectedRoute>}>
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/usage" element={<UsagePage />} />
          </Route>

          {/* Admin panel — khusus role:admin, dengan sidebar */}
          <Route element={<AdminRoute><ChatLayout /></AdminRoute>}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/chat/new" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfirmModalProvider>
  );
}