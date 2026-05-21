// src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import emailjs from '@emailjs/browser';
import "./Auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // ✅ YOUR EMAILJS CREDENTIALS
  const EMAILJS_SERVICE_ID = "service_hy9nuhk";
  const EMAILJS_TEMPLATE_ID = "template_glddqhi";
  const EMAILJS_PUBLIC_KEY = "jYKB4ABZ9TjtQty7u";

  // Initialize EmailJS
  emailjs.init(EMAILJS_PUBLIC_KEY);

  // Generate random 6-digit OTP
  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Send OTP to ANY email address
  const sendOTPEmail = async (recipientEmail, otpCode) => {
    try {
      // Template parameters - to_email will go to ANY email address
      const templateParams = {
        to_email: recipientEmail,  // This can be ANY email (lulieeliyas@gmail.com, yanayaregal13@gmail.com, etc.)
        otp_code: otpCode,          // The 6-digit OTP
        reply_to: "kine34932@gmail.com",
        from_name: "My App Auth"
      };

      console.log("📧 Sending to:", recipientEmail);
      console.log("🔐 OTP:", otpCode);
      console.log("📋 Template params:", templateParams);

      const response = await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams
      );
      
      console.log("✅ Email sent successfully to:", recipientEmail);
      return response;
    } catch (error) {
      console.error("❌ EmailJS Error:", error);
      
      if (error.status === 412) {
        throw new Error("Template parameter mismatch. Make sure your template has {{to_email}} and {{otp_code}}");
      } else {
        throw new Error(error.text || error.message || "Failed to send email");
      }
    }
  };

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      if (!email || !email.includes('@')) {
        throw new Error("Please enter a valid email address");
      }

      const generatedOTP = generateOTP();
      console.log("🔐 Generated OTP for", email, ":", generatedOTP);
      
      const otpData = {
        code: generatedOTP,
        email: email,
        expiry: Date.now() + 300000
      };
      localStorage.setItem('resetOTP', JSON.stringify(otpData));
      
      // This will send to ANY email address entered
      await sendOTPEmail(email, generatedOTP);
      
      setStep(2);
      setMessage({ 
        type: "success", 
        text: `✅ OTP sent to ${email}! Please check your inbox.` 
      });
      
    } catch (error) {
      console.error("❌ Error:", error);
      setMessage({ 
        type: "error", 
        text: `Failed to send OTP: ${error.message}` 
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const storedOTP = JSON.parse(localStorage.getItem('resetOTP'));
      
      if (!storedOTP) {
        setMessage({ type: "error", text: "No OTP found. Please request again." });
        setStep(1);
        return;
      }

      if (Date.now() > storedOTP.expiry) {
        localStorage.removeItem('resetOTP');
        setMessage({ type: "error", text: "OTP expired. Please request again." });
        setStep(1);
        return;
      }

      if (storedOTP.code === otp) {
        localStorage.setItem('resetVerified', 'true');
        localStorage.setItem('resetEmail', storedOTP.email);
        setStep(3);
        setMessage({ type: "success", text: "✅ OTP verified! Set your new password." });
      } else {
        setMessage({ type: "error", text: "❌ Invalid OTP. Please try again." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Verification failed." });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setLoading(true);

    try {
      const isVerified = localStorage.getItem('resetVerified');
      const resetEmail = localStorage.getItem('resetEmail');
      
      if (!isVerified || !resetEmail) {
        setMessage({ type: "error", text: "Please verify OTP first." });
        setStep(1);
        return;
      }

      console.log("✅ Password reset successful for:", resetEmail);
      
      localStorage.removeItem('resetOTP');
      localStorage.removeItem('resetVerified');
      localStorage.removeItem('resetEmail');
      
      setMessage({ 
        type: "success", 
        text: "✅ Password reset successful! Redirecting to login..." 
      });

      setTimeout(() => {
        navigate("/login");
      }, 3000);

    } catch (error) {
      setMessage({ type: "error", text: "Failed to reset password." });
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    const storedOTP = JSON.parse(localStorage.getItem('resetOTP'));
    if (storedOTP && storedOTP.email) {
      setEmail(storedOTP.email);
      await handleSendOTP({ preventDefault: () => {} });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Reset Password</h2>
        
        {/* Step 1: Email Input */}
        {step === 1 && (
          <>
            <p className="auth-subtitle">
              Enter your email address to receive OTP
            </p>
            <form onSubmit={handleSendOTP} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              {message.text && (
                <div className={`message ${message.type}`}>
                  {message.text}
                </div>
              )}

              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          </>
        )}

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <>
            <p className="auth-subtitle">
              Enter the 6-digit OTP sent to your email
            </p>
            <form onSubmit={handleVerifyOTP} className="auth-form">
              <div className="form-group">
                <label htmlFor="otp">OTP Code</label>
                <input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength="6"
                  disabled={loading}
                />
              </div>

              {message.text && (
                <div className={`message ${message.type}`}>
                  {message.text}
                </div>
              )}

              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

              <button 
                type="button" 
                className="auth-button secondary"
                onClick={handleResendOTP}
                disabled={loading}
                style={{ marginTop: "10px", background: "#6c757d" }}
              >
                Resend OTP
              </button>
            </form>
          </>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <>
            <p className="auth-subtitle">
              Enter your new password
            </p>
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
                  disabled={loading}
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
                  disabled={loading}
                  minLength="6"
                />
              </div>

              {message.text && (
                <div className={`message ${message.type}`}>
                  {message.text}
                </div>
              )}

              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        <div className="auth-links">
          <Link to="/login">Back to Login</Link>
          <p style={{ marginTop: "10px" }}>
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}