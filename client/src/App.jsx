import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import ReminderWatcher from "./components/ReminderWatcher";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import { Login, Register } from "./pages/AuthPages";
import Dashboard from "./pages/Dashboard";
import MedicineForm from "./pages/MedicineForm";
import Medicines from "./pages/Medicines";
import Schedule from "./pages/Schedule";
import History from "./pages/History";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loading">Loading your care space…</div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return <><ReminderWatcher /><Routes><Route path="/" element={<Home />} /><Route path="/login" element={<GuestRoute><Login /></GuestRoute>} /><Route path="/register" element={<GuestRoute><Register /></GuestRoute>} /><Route element={<ProtectedRoute />}><Route element={<AppLayout />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/medicines" element={<Medicines />} /><Route path="/medicines/new" element={<MedicineForm />} /><Route path="/medicines/edit/:id" element={<MedicineForm />} /><Route path="/schedule" element={<Schedule />} /><Route path="/history" element={<History />} /><Route path="/profile" element={<Profile />} /></Route></Route><Route path="*" element={<NotFound />} /></Routes></>;
}
