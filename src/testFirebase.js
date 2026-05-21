// src/testFirebase.js
import { auth } from "./firebase";
import { sendPasswordResetEmail } from "firebase/auth";

export const testPasswordReset = async (email) => {
  console.log("Testing password reset for:", email);
  console.log("Firebase auth object:", auth);
  
  try {
    const actionCodeSettings = {
      url: "http://localhost:3000/login",
      handleCodeInApp: true,
    };
    
    await sendPasswordResetEmail(auth, email, actionCodeSettings);
    console.log("✅ SUCCESS: Reset email sent!");
    return { success: true };
  } catch (error) {
    console.error("❌ ERROR DETAILS:");
    console.error("Code:", error.code);
    console.error("Message:", error.message);
    console.error("Full error:", error);
    return { success: false, error: error.code, message: error.message };
  }
};