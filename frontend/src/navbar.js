import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css"; // external CSS file

const Navbar = () => {
  const navigate = useNavigate();
  
  // Safely parse user data from localStorage
  let user = null;
  try {
    const userData = localStorage.getItem("auth_user");
    user = userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error("Error parsing user data:", error);
    localStorage.removeItem("auth_user");
  }
  
  const token = localStorage.getItem("auth_token");
  
  // Check if user is authenticated (has both token and user info)
  const isAuthenticated = user && token;

  const handleLogout = () => {
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_token");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="nav-logo">
          🎬 MovieBox
        </Link>
      </div>

      <div className="nav-right">
        <Link to="/" className="nav-link">
          Home
        </Link>
        <Link to="/help" className="nav-link">
          Help
        </Link>
        
        {/* Movies link only visible when user is authenticated */}
        {isAuthenticated && (
          <Link to="/movies" className="nav-link movies-link">
            🎬 Movies
          </Link>
        )}

        {!isAuthenticated && (
          <>
            <Link to="/signup" className="nav-link">
              Signup
            </Link>
            <Link to="/login" className="nav-link">
              Login
            </Link>
          </>
        )}

        {isAuthenticated && (
          <>
            <span className="welcome">Hi, {user.name}</span>
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
