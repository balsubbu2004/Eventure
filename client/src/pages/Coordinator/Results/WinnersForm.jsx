import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";

export default function MyCertificates() {
  const navigate = useNavigate(); 
  const [certificates, setCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/participants/my-certificates",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!Array.isArray(res.data) || res.data.length === 0) {
          setCertificates([]);
          setError("No certificates found.");
          setLoading(false);
          return;
        }

        const formatted = res.data.map((item) => ({
          _id: item._id,
          eventTitle: item.event?.eventTitle || "Unknown Event",
          date: item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-",
          position: item.position || "-",
        }));

        setCertificates(formatted);
        setLoading(false);
      } catch (err) {
        console.error("❌ Error fetching certificates:", err);
        setError(err.response?.data?.message || "Failed to load certificates.");
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  const filteredCertificates = certificates.filter((c) =>
    c.eventTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full">
      {/* Secondary Navbar */}
      <div className="font-semibold mt-24 bg-white/30 text-black flex items-center justify-between px-10 py-4">
        <h2 className="italic font-semibold text-3xl text-black">My Certificates</h2>
        <div className="flex items-center gap-6">
          <div className="bg-white px-6 py-2 rounded-lg shadow-md border-2 border-purple-200">
            <span className="text-purple-900 font-semibold">
              Total: {certificates.length}
            </span>
          </div>
          <input
            type="text"
            placeholder="Search by event name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Back Button */}
      <button 
        onClick={() => window.history.back()} 
        className="m-6 bg-white px-4 py-2 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-2xl">&lt;</span>
      </button>

      {/* Certificates List */}
      <div className="px-6">
        <div className="bg-white/30 backdrop-blur-md rounded-lg p-4 text-center font-semibold text-3xl mb-3">
          All Certificates
        </div>

        <div className="grid grid-cols-4 gap-4 bg-white/30 backdrop-blur-md rounded-lg text-lg p-5 font-semibold">
          <span className="pl-8">Event</span>
          <span className="pl-8">Date</span>
          <span className="pl-8">Position</span>
          <span className="pl-6">Action</span>
        </div>

        <div className="bg-white/30 backdrop-blur-md rounded-lg p-4 pl-8 mt-3 min-h-[250px]">
          {loading ? (
            <p className="text-center text-gray-600 py-12">Loading certificates...</p>
          ) : error ? (
            <p className="text-center text-red-600 py-12">{error}</p>
          ) : filteredCertificates.length === 0 ? (
            <p className="text-center text-gray-600 py-12">No certificates found</p>
          ) : (
            filteredCertificates.map((c) => (
              <div 
                key={c._id} 
                className="grid grid-cols-4 gap-1 p-3 border-b border-gray-200 items-center hover:bg-white/20 transition"
              >
                <span className="pl-2 font-semibold">{c.eventTitle}</span>
                <span className="pl-4">{c.date}</span>
                <span className="pl-8 text-yellow-700 font-semibold">{c.position}</span>
                <div className="pl-10">
                  <button
                    onClick={() => navigate(`/certificate/${c._id}`)}
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    View / Download
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}