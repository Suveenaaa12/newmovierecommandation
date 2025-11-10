import React, { useEffect, useState } from "react";

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
    gender: "Other",
    genres: [],
  });
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("auth_token");

  // ✅ Fetch user profile on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("Profile fetch error:", text);
          setMessage("⚠️ Failed to fetch profile");
          return;
        }

        const data = await res.json();
        if (data.user) {
          setFormData({
            name: data.user.name || "",
            email: data.user.email || "",
            age: data.user.age || "",
            phone: data.user.phone || "",
            gender: data.user.gender || "Other",
            genres: data.user.genres || [],
          });
        }
      } catch (error) {
        console.error("Fetch Profile Error:", error);
        setMessage("❌ Server error while fetching profile");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchProfile();
    else setMessage("⚠️ No authentication token found");
  }, [token]);

  // ✅ Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Handle profile update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch("http://localhost:5001/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          age: Number(formData.age),
          phone: formData.phone,
          gender: formData.gender,
          genres: formData.genres,
        }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        // ✅ Update localStorage for UI sync
        const user = JSON.parse(localStorage.getItem("auth_user") || "{}");
        localStorage.setItem("auth_user", JSON.stringify({ ...user, ...data.user }));
        setMessage("✅ Profile updated successfully!");
      } else {
        setMessage(data.message || "⚠️ Profile update failed");
      }
    } catch (error) {
      console.error("Profile Update Error:", error);
      setMessage("❌ Server error while updating profile");
    }
  };

  // ✅ Show loading state
  if (loading) return <p style={{ padding: 20 }}>Loading profile...</p>;

  return (
    <div
      className="profile-container"
      style={{
        maxWidth: 700,
        margin: "40px auto",
        padding: 20,
        background: "#f9f9f9",
        borderRadius: 12,
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", color: "#333", marginBottom: 20 }}>👤 Your Profile</h1>

      {message && (
        <p
          style={{
            textAlign: "center",
            color: message.startsWith("✅") ? "green" : "red",
            marginBottom: 20,
          }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="form-group" style={{ marginBottom: 15 }}>
          <label>Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-control"
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 15 }}>
          <label>Email</label>
          <input
            name="email"
            value={formData.email}
            disabled
            className="form-control"
            style={{ width: "100%", padding: 8, background: "#eee" }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 15 }}>
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            className="form-control"
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 15 }}>
          <label>Phone</label>
          <input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="form-control"
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 15 }}>
          <label>Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="form-control"
            style={{ width: "100%", padding: 8 }}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <button
          type="submit"
          className="save-btn"
          style={{
            background: "#007bff",
            color: "#fff",
            padding: "10px 20px",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default Profile;
