import { Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { MySpacePage } from './pages/MySpacePage';
import { Explorer3DPage } from './pages/Explorer3DPage';
import { PlantDoctorPage } from './pages/PlantDoctorPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-space"
        element={
          <ProtectedRoute>
            <MySpacePage />
          </ProtectedRoute>
        }
      />
      <Route path="/explorer" element={<Explorer3DPage />} />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute>
            <PlantDoctorPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
