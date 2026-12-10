import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ToastContainer, ToastMessage } from './components/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { EventsDashboardPage } from './pages/EventsDashboardPage';
import { MyBookingsPage } from './pages/MyBookingsPage';

export function AppContent() {
  const { isAuthenticated } = useAuth();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-1), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage onNotify={notify} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413]">
      <Navbar onOpenCreateEvent={() => setCreateModalOpen(true)} />
      <Routes>
        <Route
          path="/"
          element={
            <EventsDashboardPage
              createModalOpen={createModalOpen}
              onCloseCreateModal={() => setCreateModalOpen(false)}
              onNotify={notify}
            />
          }
        />
        <Route path="/bookings" element={<MyBookingsPage onNotify={notify} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

