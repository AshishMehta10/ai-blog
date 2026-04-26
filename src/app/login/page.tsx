"use client";

import { useState } from "react";
import { supabase } from "@/src/lib/supabaseClient";

export default function Login() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("viewer"); // selected role
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);

  // 📩 Send OTP
  const sendOtp = async () => {
    if (!email) return alert("Enter email");

    // store selected role temporarily
    localStorage.setItem("selectedRole", role);

    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });

    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      setStep("otp");
    }
  };

  // 🔐 Verify OTP + Role Check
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

    // 🔍 get role from DB
    const { data: dbUser, error: dbError } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    let finalRole = "viewer";

    const selectedRole = localStorage.getItem("selectedRole") || "viewer";

    // 🧠 Role validation
    if (dbUser?.role) {
      finalRole = dbUser.role; // DB is source of truth
    } else {
      // first time user → assign based on selection (optional)
      finalRole = selectedRole;

      await supabase.from("users").insert({
        id: user.id,
        email: user.email,
        role: finalRole,
      });
    }

    // 🚫 extra protection (optional whitelist)
    const ADMIN_EMAILS = ["admin@example.com"];
    const AUTHOR_EMAILS = ["author@example.com"];

    if (finalRole === "admin" && !ADMIN_EMAILS.includes(user.email!)) {
      finalRole = "viewer";
    }

    if (finalRole === "author" && !AUTHOR_EMAILS.includes(user.email!)) {
      finalRole = "viewer";
    }

    localStorage.removeItem("selectedRole");

    setLoading(false);

    // 🚀 redirect
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-gray-100 px-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Login 🔐
        </h1>

        {step === "email" ? (
          <>
            {/* Email */}
            <input
              type="email"
              placeholder="Enter email"
              className="w-full border p-3 rounded-lg mb-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {/* Role selection */}
            <select
              className="w-full border p-3 rounded-lg mb-4"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="viewer">Viewer</option>
              <option value="author">Author</option>
              <option value="admin">Admin</option>
            </select>

            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-3 rounded-lg"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </>
        ) : (
          <>
            {/* OTP */}
            <input
              type="text"
              placeholder="Enter OTP"
              className="w-full border p-3 rounded-lg mb-4"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <button
              onClick={verifyOtp}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
