import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";
import { PreferencesProvider } from "./context/PreferencesContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { LanguageProvider } from "./context/LanguageContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AIAssistant from "./components/AIAssistant";

// ================= USER PAGES =================

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Flights from "./pages/Flights";
import FlightDetails from "./pages/FlightDetails";
import MyBookings from "./pages/MyBookings";
import SavedFlights from "./pages/SavedFlights";
import TicketView from "./pages/TicketView";
import Profile from "./pages/Profile";
import Reviews from "./pages/Reviews";
import RefundStatus from "./pages/RefundStatus";
import CancellationPolicy from "./pages/CancellationPolicy";
import FlightStatusBoard from "./pages/FlightStatusBoard";
import LiveFlightMap from "./pages/LiveFlightMap";
import PriceAlerts from "./pages/PriceAlerts";
import Rewards from "./pages/Rewards";
import CarbonFootprint from "./pages/CarbonFootprint";
import SplitPayView from "./pages/SplitPayView";
import NotFound from "./pages/NotFound";

// ================= ADMIN PAGES =================

import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import ManageFlights from "./pages/admin/ManageFlights";
import ManageAirlines from "./pages/admin/ManageAirlines";
import ManageAirports from "./pages/admin/ManageAirports";
import ManageAircrafts from "./pages/admin/ManageAircrafts";
import ManageSeats from "./pages/admin/ManageSeats";
import ManageBookings from "./pages/admin/ManageBookings";
import ManagePayments from "./pages/admin/ManagePayments";
import PaymentReport from "./pages/admin/PaymentReport";
import RiskWatch from "./pages/admin/RiskWatch";
import ManageTickets from "./pages/admin/ManageTickets";
import ManageUsers from "./pages/admin/ManageUsers";
import FlightStatus from "./pages/admin/FlightStatus";

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
      <ThemeProvider>
        <CurrencyProvider>
          <AuthProvider>
            <ToastProvider>
              <PreferencesProvider>

                <Navbar />

                <div className="app-body">

                  <Routes>

                    {/* ================= HOME ================= */}

                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* ================= FLIGHTS ================= */}

                    <Route path="/flights" element={<Flights />} />

                    <Route
                      path="/flights/:id"
                      element={<FlightDetails />}
                    />

                    {/* ================= REVIEWS ================= */}

                    <Route
                      path="/reviews"
                      element={<Reviews />}
                    />
                                        {/* ================= USER PROTECTED ROUTES ================= */}

                    <Route
                      path="/my-bookings"
                      element={
                        <ProtectedRoute>
                          <MyBookings />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/ticket/:bookingId"
                      element={
                        <ProtectedRoute>
                          <TicketView />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/saved-flights"
                      element={
                        <ProtectedRoute>
                          <SavedFlights />
                        </ProtectedRoute>
                      }
                    />

                    {/* ================= REFUND ================= */}

                    <Route
                      path="/refund-status"
                      element={
                        <ProtectedRoute>
                          <RefundStatus />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/cancellation-policy"
                      element={<CancellationPolicy />}
                    />

                    {/* ================= NEW: LIVE STATUS & ALERTS ================= */}

                    <Route
                      path="/flight-status"
                      element={<FlightStatusBoard />}
                    />

                    <Route
                      path="/live-map"
                      element={<LiveFlightMap />}
                    />

                    <Route
                      path="/price-alerts"
                      element={
                        <ProtectedRoute>
                          <PriceAlerts />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/rewards"
                      element={
                        <ProtectedRoute>
                          <Rewards />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/carbon-footprint"
                      element={
                        <ProtectedRoute>
                          <CarbonFootprint />
                        </ProtectedRoute>
                      }
                    />

                    {/* ================= GROUP SPLIT-PAY (public, no login required) ================= */}

                    <Route
                      path="/split/:bookingId/:participantId"
                      element={<SplitPayView />}
                    />

                    {/* ================= ADMIN ROUTES ================= */}

                    <Route
                      path="/admin"
                      element={
                        <AdminRoute>
                          <AdminLayout />
                        </AdminRoute>
                      }
                    >
                      <Route
                        index
                        element={<Dashboard />}
                      />

                      <Route
                        path="flight-status"
                        element={<FlightStatus />}
                      />

                      <Route
                        path="flights"
                        element={<ManageFlights />}
                      />

                      <Route
                        path="airlines"
                        element={<ManageAirlines />}
                      />

                      <Route
                        path="airports"
                        element={<ManageAirports />}
                      />

                      <Route
                        path="aircrafts"
                        element={<ManageAircrafts />}
                      />
                                            <Route
                        path="seats"
                        element={<ManageSeats />}
                      />

                      <Route
                        path="bookings"
                        element={<ManageBookings />}
                      />

                      <Route
                        path="payments"
                        element={<ManagePayments />}
                      />

                      <Route
                        path="payment-report"
                        element={<PaymentReport />}
                      />

                      <Route
                        path="risk-watch"
                        element={<RiskWatch />}
                      />

                      <Route
                        path="tickets"
                        element={<ManageTickets />}
                      />

                      <Route
                        path="users"
                        element={<ManageUsers />}
                      />

                    </Route>

                    {/* ================= 404 ================= */}

                    <Route
                      path="*"
                      element={<NotFound />}
                    />

                  </Routes>

                </div>

                <AIAssistant />

              </PreferencesProvider>

            </ToastProvider>

          </AuthProvider>

        </CurrencyProvider>

      </ThemeProvider>
      </LanguageProvider>

    </BrowserRouter>
  );
}

export default App;