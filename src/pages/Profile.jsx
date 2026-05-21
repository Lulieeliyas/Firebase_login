// src/pages/Profile.jsx
import React, { useState, useEffect } from "react";
import { useDatabase } from "../contexts/DatabaseContext";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const { user, userData, writeUserData, updateUserData, readUserData, refreshUserData } = useDatabase();
  const [formData, setFormData] = useState({
    displayName: "",
    phone: "",
    bio: "",
    location: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      loadUserProfile();
    }
  }, [user]);

  const loadUserProfile = async () => {
    try {
      const result = await readUserData("profile");
      if (result.success && result.data) {
        setFormData({
          displayName: result.data.displayName || "",
          phone: result.data.phone || "",
          bio: result.data.bio || "",
          location: result.data.location || ""
        });
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Check if profile exists
      const existingProfile = await readUserData("profile");
      
      if (existingProfile.success && existingProfile.data) {
        // Update existing profile
        await updateUserData("profile", formData);
        setMessage({ type: "success", text: "Profile updated successfully!" });
      } else {
        // Create new profile
        await writeUserData("profile", formData);
        setMessage({ type: "success", text: "Profile created successfully!" });
      }
      
      await refreshUserData(); // Refresh user data in context
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save profile. Please try again." });
      console.error("Profile save error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>User Profile</h2>
        
        <div className="user-info">
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>User ID:</strong> {user?.uid}</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label htmlFor="displayName">Display Name</label>
            <input
              type="text"
              id="displayName"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="Enter your display name"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter your location"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself"
              rows="4"
              disabled={loading}
            />
          </div>

          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <div className="button-group">
            <button 
              type="submit" 
              className="save-button"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Profile"}
            </button>
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => navigate("/dashboard")}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}