import React, { useCallback, useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { api } from "./services/api";
import { subscribeRealtime } from "./services/socket";
import Navbar from "./components/Navbar";
import InquiryDrawer from "./components/InquiryDrawer";
import LiveChatWidget from "./components/LiveChatWidget";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import MyBookingsPage from "./pages/MyBookingsPage";

function AppShell() {
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPrefill, setDrawerPrefill] = useState(null);
  const [toast, setToast] = useState("");

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(notify._t);
    notify._t = setTimeout(() => setToast(""), 3400);
  }, []);

  const refreshData = useCallback(async () => {
    const [vList, bList] = await Promise.all([api.getVenues(), api.getAllBookingsForAvailability()]);
    setVenues(vList);
    setBookings(bList);
  }, []);

  useEffect(() => {
    refreshData();
    const unsub = subscribeRealtime({
      onBookingChanged: () => refreshData(),
    });
    return unsub;
  }, [refreshData]);

  function openInquiry(prefill = null) {
    setDrawerPrefill(prefill);
    setDrawerOpen(true);
  }

  async function handleCreateBooking(payload) {
    const created = await api.createBooking(payload);
    await refreshData();
    notify(`Your ${created.bookingRef || "request"} has been saved successfully.`);
  }

  return (
    <>
      <Navbar onOpenInquiry={openInquiry} />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                venues={venues}
                bookings={bookings}
                onOpenInquiry={openInquiry}
                onToast={notify}
              />
            }
          />
          <Route path="/auth" element={<AuthPage onToast={notify} />} />
          <Route
            path="/my-bookings"
            element={<MyBookingsPage venues={venues} onOpenInquiry={openInquiry} onToast={notify} />}
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid" id="contact">
          <div>
            <div className="brand">
              <span className="brand__circle" aria-hidden="true">G</span>
              <span className="brand__text">
                <strong>GLOBAL MARQUEE</strong>
                <small>CELEBRATE BEAUTIFULLY</small>
              </span>
            </div>
            <p className="footer-note">
              A beautiful setting for memorable celebrations, with welcoming service and authentic Pakistani hospitality.
            </p>
          </div>
          <div>
            <span className="mono footer-label">OUR VENUES</span>
            <ul className="footer-links">
              <li>Grand Courtyard Marquee</li>
              <li>Royal Timber Pavilion</li>
              <li>Heritage Olive Courtyard</li>
            </ul>
          </div>
          <div>
            <span className="mono footer-label">PAKISTANI MENU</span>
            <ul className="footer-links">
              <li>Pakistani Starters</li>
              <li>Traditional Main Course</li>
              <li>BBQ, Live Tandoor &amp; Desserts</li>
            </ul>
          </div>
          <div>
            <span className="mono footer-label">VISITS &amp; TASTINGS</span>
            <p className="footer-contact">
              Tuesday – Sunday, 11:00 AM – 8:00 PM
              <br />
              concierge@globalmarquee.pk
              <br />
              +92 (42) 3578-4190
            </p>
          </div>
        </div>
      </footer>

      <InquiryDrawer
        open={drawerOpen}
        prefill={drawerPrefill}
        venues={venues}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleCreateBooking}
      />

      <LiveChatWidget onBookingSync={refreshData} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
