import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!role || !email || !password) {
      toast.error("All fields are required!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        toast.success("Login successful!");
        localStorage.setItem("role", role);
        localStorage.setItem("userId", data.user._id);
        
        if (role === "coordinator") {
    localStorage.setItem("branch", data.user.branch); // make sure API returns branch
  }
        setTimeout(() => {
          if (role === "admin" || role === "coordinator") {
            navigate("/index");
          } else {
            navigate("/");
          }
        }, 1500);
      } else {
        toast.error(data.message || "Login failed!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Try again.");
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      toast.error("Enter your email first!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("OTP sent to your email!");
        setOtpSent(true);
      } else {
        toast.error(data.message || "Failed to send OTP!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Try again.");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!email || !otp || !newPassword) {
      toast.error("Enter all fields!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Password reset successful!");
        setForgotMode(false);
        setOtp("");
        setNewPassword("");
        setOtpSent(false);
      } else {
        toast.error(data.message || "Reset failed!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Try again.");
    }
  };

  return (
    <div className="min-h-screen w-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] flex flex-col">
      {/* Back button */}
      <button
        onClick={() => window.history.back()}
        className="mt-24 absolute top-4 left-4 sm:top-6 sm:left-6 bg-white w-10 h-10 sm:w-12 sm:h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-lg sm:text-xl">&lt;</span>
      </button>

      {/* Navbar */}
      <header className="w-full bg-[#5a2f86] flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-3 gap-2 sm:gap-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-300" />
          <h1 className="text-lg sm:text-xl font-semibold text-white">Eventure</h1>
        </div>
        <img
          src="/college-logo.png"
          alt="College Logo"
          className="h-8 sm:h-10 object-contain"
        />
      </header>

      {/* Main */}
      <main className="flex flex-1 items-center justify-center px-3 py-6 sm:py-0">
        <div className="w-full max-w-sm sm:max-w-md bg-white/20 backdrop-blur-md rounded-xl shadow px-5 sm:px-6 py-6 sm:py-8">
          {!forgotMode ? (
            <>
              <h2 className="text-center text-2xl sm:text-3xl italic font-semibold mb-8 hover:underline">
                Login
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role */}
                <div className="flex flex-col sm:flex-row items-center">
                  <label className="w-full sm:w-[110px] text-[16px] text-black sm:text-right mb-1 sm:mb-0 sm:mr-3">
                    Login as :
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full sm:flex-1 rounded-full border px-4 py-2 text-sm italic"
                  >
                    <option value="">Login as:</option>
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                    <option value="coordinator">Coordinator</option>
                  </select>
                </div>

                {/* Email */}
                <div className="flex flex-col sm:flex-row items-center">
                  <label className="w-full sm:w-[110px] text-[16px] text-black sm:text-right mb-1 sm:mb-0 sm:mr-3">
                    Email :
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full sm:flex-1 rounded-full border px-4 py-2 text-sm italic"
                  />
                </div>

                {/* Password */}
                <div className="flex flex-col sm:flex-row items-center">
                  <label className="w-full sm:w-[110px] text-[16px] text-black sm:text-right mb-1 sm:mb-0 sm:mr-3">
                    Password :
                  </label>
                  <div className="relative w-full sm:flex-1">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full rounded-full border px-4 py-2 text-sm italic"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end mt-1 pr-2">
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-sm italic text-black underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-full bg-purple-700 text-white font-semibold hover:bg-purple-800 transition duration-200 w-full sm:w-auto"
                  >
                    login
                  </button>
                </div>

                <p className="text-center text-sm italic mt-2">
                  Don't have an account?{" "}
                  <Link to="/signup" className="underline">
                    Signup
                  </Link>
                </p>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-center text-xl sm:text-2xl font-semibold mb-6 italic hover:underline">
                Reset Password
              </h2>

              {!otpSent ? (
                <div className="space-y-4">
                  <label className="text-xm font-bold text-black-700 w-20">E-mail :</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full rounded-full border px-4 py-2 italic outline-none"
                  />
                  <div className="flex justify-center mt-6">
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="px-6 py-2.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold shadow"
                    >
                      Send OTP
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    className="w-full rounded-full border px-4 py-2 italic outline-none"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password"
                    className="w-full rounded-full border px-4 py-2 italic outline-none"
                  />
                  <div className="flex justify-center mt-6">
                    <button
                      type="submit"
                      className="px-6 py-2 rounded-full bg-purple-600 text-white font-semibold shadow hover:bg-purple-700"
                    >
                      Reset Password
                    </button>
                  </div>
                </form>
              )}

              <p className="text-center text-sm italic mt-4">
                Back to{" "}
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setOtpSent(false);
                  }}
                  className="underline"
                >
                  Login
                </button>
              </p>
            </>
          )}
        </div>
      </main>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}
