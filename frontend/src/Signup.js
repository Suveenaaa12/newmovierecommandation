import React, { useState } from "react";
import "./Signup.css"; // External CSS

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    phone: "",
    gender: "Other",
    email: "",
    password: "",
    genres: [],
  });

  const [errors, setErrors] = useState({});

  // Available movie genres
  const availableGenres = [
    "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
    "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery",
    "Romance", "Science Fiction", "Thriller", "War", "Western"
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleGenreChange = (e) => {
    const genre = e.target.value;
    const checked = e.target.checked;
    
    if (checked) {
      setFormData({
        ...formData,
        genres: [...formData.genres, genre]
      });
    } else {
      setFormData({
        ...formData,
        genres: formData.genres.filter(g => g !== genre)
      });
    }
    setErrors({ ...errors, genres: "" });
  };

  const validate = () => {
    let newErrors = {};

    if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
      newErrors.name = "Name should contain only letters.";
    }

    if (formData.age < 10 || formData.age > 100) {
      newErrors.age = "Please enter a valid age (10–100).";
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be exactly 10 digits.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (formData.genres.length === 0) {
      newErrors.genres = "Please select at least one genre.";
    }

    if (formData.genres.length > 5) {
      newErrors.genres = "Please select maximum 5 genres.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return; // Stop if validation fails

    try {
      const response = await fetch("http://localhost:5001/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Signup successful!");
        setFormData({ name: "", age: "", phone: "", gender: "Other", email: "", password: "", genres: [] });
      } else {
        alert(`❌ ${data.message || "Signup failed. Try again!"}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Server error. Please check backend connection.");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-box">
        <h2 className="signup-title">🎥 Join MovieBox</h2>
        <p className="signup-subtitle">
          Create your free account and start exploring amazing movies.
        </p>

        <form onSubmit={handleSubmit} className="signup-form">
          {/* Name */}
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
            />
            {errors.name && <p className="error-text">{errors.name}</p>}
          </div>

          {/* Gender */}
          <div className="form-group">
            <label>Gender</label>
            <div style={{ display: "flex", gap: 16 }}>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.gender === "Male"}
                  onChange={handleChange}
                />
                Male
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.gender === "Female"}
                  onChange={handleChange}
                />
                Female
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={formData.gender === "Other"}
                  onChange={handleChange}
                />
                Other
              </label>
            </div>
          </div>

          {/* Age */}
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              name="age"
              required
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter your age"
            />
            {errors.age && <p className="error-text">{errors.age}</p>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
            />
            {errors.phone && <p className="error-text">{errors.phone}</p>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>

          {/* Genres */}
          <div className="form-group">
            <label>Favorite Movie Genres</label>
            <p className="genre-subtitle">Select your preferred genres (1-5):</p>
            <div className="genres-container">
              {availableGenres.map((genre) => (
                <label key={genre} className="genre-option">
                  <input
                    type="checkbox"
                    value={genre}
                    checked={formData.genres.includes(genre)}
                    onChange={handleGenreChange}
                  />
                  <span className="genre-label">{genre}</span>
                </label>
              ))}
            </div>
            {errors.genres && <p className="error-text">{errors.genres}</p>}
            {formData.genres.length > 0 && (
              <p className="selected-genres">
                Selected: {formData.genres.join(", ")} ({formData.genres.length}/5)
              </p>
            )}
          </div>

          <button type="submit" className="signup-btn">
            Sign Up
          </button>
        </form>

        <p className="login-option">
          Already have an account?{" "}
          <a href="/login" className="login-link">
            Login here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;
