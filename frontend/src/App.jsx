// src/App.jsx
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import AppLayout from "./components/AppLayout";
import Home from "./pages/Home.jsx";
import VipPackagePage from "./pages/VipPackagePage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import PaymentReturnPage from "./pages/PaymentReturnPage.jsx";
import CancelBookingPage from "./pages/CancelBookingPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import AdminConsole from "./pages/AdminConsole.jsx";
import AdminCalendar from "./pages/AdminCalendar.jsx";
import AdminServices from "./pages/AdminServices.jsx";
import AdminGallery from "./pages/AdminGallery.jsx";
import AdminGuide from "./pages/AdminGuide.jsx";
import AdminHistory from "./pages/AdminHistory.jsx";
import "./index.css";

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="vip-package" element={<VipPackagePage />} />
          <Route path="booking" element={<BookingPage />} />
          <Route path="booking/payment-return" element={<PaymentReturnPage />} />
          <Route path="booking/cancel/:token" element={<CancelBookingPage />} />
          <Route path="terms" element={<LegalPage page="terms" />} />
          <Route path="privacy" element={<LegalPage page="privacy" />} />
          <Route path="accessibility" element={<LegalPage page="accessibility" />} />
        </Route>
        <Route path="/admin" element={<AdminConsole />} />
        <Route path="/admin/calendar" element={<AdminCalendar />} />
        <Route path="/admin/services" element={<AdminServices />} />
        <Route path="/admin/gallery" element={<AdminGallery />} />
        <Route path="/admin/history" element={<AdminHistory />} />
        <Route path="/admin/guide" element={<AdminGuide />} />
      </Routes>
    </AnimatePresence>
  );
}
