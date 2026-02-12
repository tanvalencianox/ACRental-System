// App.jsx
import { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./components/Home";
import Cars from "./components/Cars";
import Contact from "./components/Contact";
import About from "./components/About";
import Booking from "./components/Booking";
import AdminDashboard from "./components/AdminDashboard";
import ManageCars from "./components/ManageCars";
import Login from "./components/Login";
import Signup from "./components/Signup";

import "./App.css";

function App() {
  // ✅ Load user from localStorage if exists
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    return token && role ? { token, role } : null;
  });

  const navigate = useNavigate();

  // ✅ LOGIN HANDLER
  const handleLogin = (token, email, isAdmin) => {
    const role = isAdmin ? "admin" : "user";

    setUser({ token, role });
    localStorage.setItem("authToken", token);
    localStorage.setItem("userRole", role);

    navigate("/"); // redirect after login
  };

  // ✅ LOGOUT HANDLER
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  const isLoggedIn = !!user;
  const isAdmin = user?.role === "admin";

  return (
    <Routes>
      {/* 🔁 ROOT ROUTE */}
      <Route
        path="/"
        element={
          !isLoggedIn ? (
            <Navigate to="/login" replace />
          ) : isAdmin ? (
            <AdminDashboard onLogout={handleLogout} />
          ) : (
            <Home onLogout={handleLogout} />
          )
        }
      />

      {/* 🔓 PUBLIC ROUTES */}
      <Route path="/login" element={<Login onLogin={handleLogin} />} />
      <Route path="/signup" element={<Signup />} />

      {/* 👤 USER ROUTES */}
      {isLoggedIn && !isAdmin && (
        <>
          <Route path="/cars" element={<Cars />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/booking" element={<Booking />} />
        </>
      )}

      {/* 🔐 ADMIN ROUTES */}
      {isLoggedIn && isAdmin && <Route path="/manage-cars" element={<ManageCars />} />}

      {/* ❌ FALLBACK FOR UNKNOWN ROUTES */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ✅ WRAPPER TO PROVIDE ROUTER
export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}
