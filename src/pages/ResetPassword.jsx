import React, { useState, useEffect } from "react";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../firebase";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Auth.css";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [validCode, setValidCode] = useState(false);
  const [email, setEmail] = useState("");
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const verifyCode = async () => {
      const params = new URLSearchParams(location.search);
      const oobCode = params.get("oobCode");

      if (!oobCode) {
        setMessage({ type: "error", text: "Invalid or missing reset code." });
        return;
      }

      try {
        const recoveredEmail = await verifyPasswordResetCode(auth, oobCode);
        setEmail(recoveredEmail);
        setValidCode(true);
        setMessage({ type: "success", text: "Please enter your new password." });
      } catch (error) {
        console.error("Code verification error:", error);
        setMessage({ type: "error", text: "Invalid or expired reset code. Please request a new one." });
      }
    };

    verifyCode();
  }, [location]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    // Validate passwords
    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters long." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams(location.search);
      const oobCode = params.get("oobCode");

      await confirmPasswordReset(auth, oobCode, newPassword);
      
      setMessage({ 
        type: "success", 
        text: "Password has been reset successfully! Redirecting to login..." 
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate("/login");
      }, 3000);

    } catch (error) {
      console.error("Password reset error:", error);
      
      switch (error.code) {
        case "auth/weak-password":
          setMessage({ type: "error", text: "Password is too weak. Please use a stronger password." });
          break;
        case "auth/expired-action-code":
          setMessage({ type: "error", text: "Reset link has expired. Please request a new one." });
          break;
        case "auth/invalid-action-code":
          setMessage({ type: "error", text: "Invalid reset link. Please request a new one." });
          break;
        default:
          setMessage({ type: "error", text: "Failed to reset password. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!validCode && message.type === "error") {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Reset Password</h2>
          <div className="message error">{message.text}</div>
          <div className="auth-links">
            <Link to="/forgot-password">Request New Reset Link</Link>
          </div>
          <div className="auth-links">
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Reset Password</h2>
        
        {email && (
          <p className="auth-subtitle">
            Reset password for: <strong>{email}</strong>
          </p>
        )}

        <form onSubmit={handleResetPassword} className="auth-form">
          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={loading || !validCode}
              minLength="6"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading || !validCode}
              minLength="6"
            />
          </div>

          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || !validCode}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}