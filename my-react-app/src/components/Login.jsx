import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "./Auth.css";

function Login({ onLogin }) {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleLogin = async () => {
    const { email, password } = loginData;

    if (!email || !password) {
      setError("Email and password required");
      return;
    }

    // 🔹 Built-in admin check
    if (email === "admin@carrental.com" && password === "Admin@123") {
      onLogin("admin-token", email, true); // third param = isAdmin
      navigate("/"); // redirect to AdminDashboard
      return;
    }

    // 🔹 Normal API login
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // PASS RESULT TO APP.JSX
      onLogin(data.token, data.email, data.role === "admin");
      navigate("/"); // redirect after login
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again later.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Login</h2>

        <input
          type="email"
          name="email"
          value={loginData.email}
          onChange={handleChange}
          placeholder="Email"
          className="auth-input"
        />

        <input
          type="password"
          name="password"
          value={loginData.password}
          onChange={handleChange}
          placeholder="Password"
          className="auth-input"
        />

        {error && <p className="error-msg">{error}</p>}

        <button onClick={handleLogin} className="auth-btn">
          Login
        </button>

        <p className="auth-footer">
          Don't have an account?{" "}
          <span onClick={() => navigate("/signup")} className="link">
            Signup
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;
