import { useState } from "react";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import "./Auth.css";

function Signup() {
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    number: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [numberError, setNumberError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordMatchError, setPasswordMatchError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSignupData({ ...signupData, [name]: value });

    if (name === "email") {
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      setEmailError(isValid || !value ? "" : "Invalid email format");
    }

    // Number validation (exactly 11 digits)
    if (name === "number") {
      const isValid = /^[0-9]{11}$/.test(value);
      setNumberError(isValid || !value ? "" : "Number must be exactly 11 digits");
    }

    if (name === "password") {
      let strength = "Weak";
      if (
        value.length >= 6 &&
        /[A-Z]/.test(value) &&
        /[0-9]/.test(value) &&
        /[^A-Za-z0-9]/.test(value)
      )
        strength = "Strong";
      else if (value.length >= 6) strength = "Medium";
      setPasswordStrength(value ? strength : "");
    }

    if (name === "confirmPassword" || name === "password") {
      const pass = name === "password" ? value : signupData.password;
      const confirm =
        name === "confirmPassword" ? value : signupData.confirmPassword;
      if (pass && confirm && pass !== confirm)
        setPasswordMatchError("Passwords do not match");
      else setPasswordMatchError("");
    }

    if (error) setError("");
  };

  const handleSignup = async () => {
    const { name, email, password, confirmPassword, number } = signupData;

    if (!name || !email || !password || !confirmPassword || !number) {
      setError("All fields are required");
      return;
    }

    if (!/^[0-9]{11}$/.test(number)) {
      setError("Number must be exactly 11 digits");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (emailError) {
      setError("Please fix your email");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, number }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      alert("Signup successful! Please login.");
      navigate("/login");
    } catch (err) {
      console.error(err);
      setError("Server error");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Signup</h2>

        <input
          name="name"
          value={signupData.name}
          onChange={handleChange}
          placeholder="Name"
          className="auth-input"
        />

        <input
          name="email"
          value={signupData.email}
          onChange={handleChange}
          placeholder="Email"
          className="auth-input"
        />
        {emailError && <p className="error-msg">{emailError}</p>}

        <input
          name="number"
          value={signupData.number}
          onChange={handleChange}
          placeholder="Number"
          className="auth-input"
        />
        {numberError && <p className="error-msg">{numberError}</p>}

        <input
          type="password"
          name="password"
          value={signupData.password}
          onChange={handleChange}
          placeholder="Password"
          className="auth-input"
        />
        {passwordStrength && (
          <p className={`password-strength ${passwordStrength.toLowerCase()}`}>
            Strength: {passwordStrength}
          </p>
        )}

        <input
          type="password"
          name="confirmPassword"
          value={signupData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm Password"
          className="auth-input"
        />
        {passwordMatchError && (
          <p className="error-msg">{passwordMatchError}</p>
        )}

        {error && <p className="error-msg">{error}</p>}

        <button onClick={handleSignup} className="auth-btn">
          Signup
        </button>

        <p className="auth-footer">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")} className="link">
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default Signup;