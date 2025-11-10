import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // External CSS

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    let newErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const response = await fetch("http://localhost:5001/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Store JWT token and user info in localStorage
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("auth_user", JSON.stringify(data.user));

        alert("✅ Login successful!");
        navigate("/movies"); // Redirect to Movies page
      } else {
        alert(`❌ ${data.message || "Login failed. Try again!"}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Server error. Please check backend connection.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">🍿 Welcome Back to MovieBox</h2>
        <p className="login-subtitle">Login to continue watching your favorite movies.</p>

        <form onSubmit={handleSubmit} className="login-form">
          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>

        <p className="signup-option">
          Don’t have an account?{" "}
          <a href="/signup" className="signup-link">
            Sign up here
          </a>
        </p>
        <p className="signup-option">
          Forgot your password?{" "}
          <a href="/forgot-password" className="signup-link">
            Reset here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
