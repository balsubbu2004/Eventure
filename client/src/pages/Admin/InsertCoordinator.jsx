import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export default function InsertCoordinator() {
  const navigate=useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    branch: "",
    phno: "",
  });

  const [coordinators, setCoordinators] = useState([]);
  const [branches, setBranches] = useState([]); // Dynamic branches state

  // ✅ Static departments (same as Home)
  const staticDepartments = ["CSE", "ISE", "AIML", "DS", "EEE", "MECH", "ECE", "CIVIL", "CBS"];

  // ✅ Fetch coordinators and branches when component mounts
  useEffect(() => {
    fetchCoordinators();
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

  const fetchCoordinators = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/newcoordinator");
      setCoordinators(res.data || []);
    } catch (err) {
      console.error("❌ Fetch Error:", err.response?.data || err.message);
      toast.error("Failed to fetch coordinators");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.branch || !formData.phno) {
      toast.warn("Please fill in all fields");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/newcoordinator/add",
        formData
      );

      toast.success("Coordinator added successfully");
      setFormData({ name: "", branch: "", phno: "" });
      // Refresh the list
      fetchCoordinators();
      navigate("/index");
    } catch (err) {
      console.error("❌ Submit Error:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to add coordinator");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-600 to-orange-300 flex items-center justify-center p-6 relative">
      {/* 🔙 Back Button */}
      <button
        onClick={() => window.history.back()}
        className="mt-24 absolute top-6 left-6 bg-white w-12 h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-2xl">&lt;</span>
      </button>

      {/* 🧾 Form Card */}
      <div className="bg-white/20 backdrop-blur-lg rounded-xl shadow-lg p-8 w-full max-w-md">
        <h2 className="text-center italic font-semibold text-2xl mb-9 hover:underline">
          Add Coordinator
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center">
            <label className="w-24 font-medium">Name :</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter name"
              className="flex-1 rounded-full border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div className="flex items-center">
            <label className="w-24 font-medium">Branch :</label>
            <select
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              className="flex-1 rounded-full border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
              required
            >
              <option value="">Select branch</option>
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center">
            <label className="w-24 font-medium">Phno :</label>
            <input
              type="text"
              name="phno"
              value={formData.phno}
              onChange={handleChange}
              placeholder="Enter phone number"
              className="flex-1 rounded-full border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
          </div>

          <div className="text-center pt-4">
            <button
              type="submit"
              className="bg-purple-700 hover:bg-purple-800 text-white font-semibold px-8 py-2 rounded-full shadow-md transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}