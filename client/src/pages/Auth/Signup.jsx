// src/pages/Register.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    usn: "",
    branch: "",
    sem: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [branches, setBranches] = useState([]); // Dynamic branches state

  // ✅ Static departments (same as Home)
  const staticDepartments = ["CSE", "ISE", "AIML", "DS", "EEE", "MECH", "ECE", "CIVIL", "CBS"];

  // ✅ Fetch branches when component mounts
  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/branches");
      const data = res.data || [];

      // Get all branch names (static + dynamic)
      const dynamicBranchNames = data.map((b) => b.branchName);
      
      // Combine static and dynamic branches, removing duplicates
      const allBranches = [
        ...staticDepartments,
        ...dynamicBranchNames.filter(
          (name) => !staticDepartments.some(
            (staticName) => staticName.toLowerCase() === name.toLowerCase()
          )
        )
      ];

      setBranches(allBranches);
    } catch (err) {
      console.error("❌ Branch Fetch Error:", err.response?.data || err.message);
      // Fallback to static branches if fetch fails
      setBranches(staticDepartments);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", formData);
      toast.success(res.data.message || "Registered successfully!");
      
      // Wait for toast to be visible before navigating
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679]">
      <button
        onClick={() => window.history.back()}
        className="mt-24 absolute top-4 left-4 sm:top-6 sm:left-6 bg-white w-10 h-10 sm:w-12 sm:h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-lg sm:text-xl">&lt;</span>
      </button>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white/20 backdrop-blur-lg rounded-xl shadow-lg px-8 py-10"
      >
        <h2 className="text-2xl font-bold text-center mb-6">Student Register</h2>

        <div className="grid grid-cols-2 gap-6">
          
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          <input
            type="text"
            name="usn"
            placeholder="USN"
            value={formData.usn}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          
          <select
            name="branch"
            value={formData.branch}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400 bg-white"
            required
          >
            <option value="">Select Branch</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          <input
            type="number"
            name="sem"
            placeholder="Sem"
            value={formData.sem}
            onChange={handleChange}
            min="1"
            max="8"
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="border rounded-full px-4 py-2 w-full focus:ring-2 focus:ring-purple-400"
            required
          />
        </div>

        <button
          type="submit"
          className="block mt-6 bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 w-35 transition mx-auto"
        >
          Register
        </button>

      </form>

      {/* Toast container */}
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}

export default Signup;