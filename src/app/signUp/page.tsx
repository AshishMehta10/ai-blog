"use client";

import { useState } from "react";
import { supabase } from "@/src/lib/supabaseClient";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);

  // 📩 Send OTP
  const sendOtp = async () => {
    if (!email) return alert("Enter email");

    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true, // auto create user
      },
    });

    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      setStep("otp");
    }
  };

  // 🔐 Verify OTP + Create Viewer
  const verifyOtp = async () => {
    if (!otp) return alert("Enter OTP");

    setLoading(true);

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "email",
    });

    if (error || !data.session) {
      setLoading(false);
      alert(error?.message || "Invalid OTP");
      return;
    }

    const user = data.session.user;

    // 🗄️ Insert into users table (default viewer)
    const { error: dbError } = await supabase.from("users").upsert({
      id: user.id,
      email: user.email,
      role: "viewer", // ✅ default role
    });

    if (dbError) {
      console.error("DB ERROR:", dbError);
    }

    setLoading(false);

    // 🚀 redirect
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-gray-100 px-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
          Create Account ✨
        </h1>

        <p className="text-gray-500 text-center mb-6">
          Sign up to start using the platform
        </p>

        {step === "email" ? (
          <>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full border p-3 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold"
            >
              {loading ? "Sending OTP..." : "Sign Up"}
            </button>
          </>
        ) : (
          <>
            <input
              type="text"
              placeholder="Enter OTP"
              className="w-full border p-3 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <button
              onClick={verifyOtp}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
