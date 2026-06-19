// src/pages/EventView.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Link } from "react-router-dom";


export default function EventView() {
  const { id } = useParams(); // get event ID from URL
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    coordinator: "",
    phone: "",
    description: "",
    venue: "",
    date: "",
    time: "",
    banner: "", // banner filename
    maxTeamSize: "", // new field
    entryFee: "",    // new field
  });
  const [loading, setLoading] = useState(true);

  // Fetch event data from MongoDB
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/events/${id}`);
        const event = res.data;

        let date = "", time = "";
        if (event.dateTime) {
          const dt = new Date(event.dateTime);
          date = dt.toISOString().split("T")[0];
          time = dt.toTimeString().split(" ")[0].slice(0, 5);
        }

        setFormData({
          title: event.eventTitle || "",
          category: event.category || "",
          coordinator: event.coordinatorName || "",
          phone: event.phoneNo || "",
          description: event.description || "",
          venue: event.venue || "",
          date: date,
          time: time,
          banner: event.banner || "",
          maxTeamSize: event.teamSizeMax || "",
          entryFee: event.entryFee || "",
        });
      } catch (err) {
        console.error("Error fetching event:", err);
         toast.error("Failed to load event data"); 
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Banner background style
  const formBackgroundStyle = formData.banner
    ? {
        backgroundImage: `url(http://localhost:5000/uploads/${formData.banner})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {};

  if (loading) {
    return <p className="text-center mt-20 text-black font-semibold">Loading event details...</p>;
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center p-4 md:p-8"
      style={formBackgroundStyle}
    >
      {/* Back Button */}
      <div className="w-full flex justify-start mt-20 md:mt-20 mb-4">
        <button
          onClick={() => window.history.back()}
          className="bg-white w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition"
        >
          <span className="text-purple-900 font-bold text-2xl">&lt;</span>
        </button>
      </div>

      {/* Form Card */}
      <div className="bg-white/30 backdrop-blur-lg shadow-lg rounded-2xl p-6 md:p-12 w-full max-w-4xl flex flex-col gap-6">
        <h2 className="text-center text-3xl font-semibold mb-6 md:mb-10 text-black hover:underline">
          Event Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Event Title :</label>
            <input
              type="text"
              value={formData.title}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Category: </label>
            <input
              type="text"
              value={formData.category}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Coordinator Name:</label>
            <input
              type="text"
              value={formData.coordinator}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Phone No :</label>
            <input
              type="text"
              value={formData.phone}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Venue :</label>
            <input
              type="text"
              value={formData.venue}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Date :</label>
            <input
              type="date"
              value={formData.date}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Time :</label>
            <input
              type="time"
              value={formData.time}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          {/* New fields */}
          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Max Team Size :</label>
            <input
              type="number"
              value={formData.maxTeamSize}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium mb-1 text-black">Entry Fee :</label>
            <input
              type="number"
              value={formData.entryFee}
              readOnly
              className="w-full p-3 rounded-md border bg-white/80"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <label className="font-medium mb-1 text-black">Description :</label>
          <textarea
            value={formData.description}
            readOnly
            rows={10}
            className="w-full p-3 rounded-md border bg-white/80 resize-none"
          />
        </div>
        {/* Register Button (Centered) */}
        <div className="flex justify-center mt-8">
          <Link to={`/events/${id}/register`}>
            <button
              type="submit"
              className="px-10 py-3 rounded-full bg-purple-700 text-white font-semibold hover:bg-purple-800 transition duration-200"
            >
            Register
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}