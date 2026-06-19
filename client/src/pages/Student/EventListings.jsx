// src/pages/EventListings.jsx
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";

export default function EventListings() {
  const location = useLocation();
  const branch = location.state?.branch || "All"; // branch passed from Home.jsx

  const [category, setCategory] = useState("All");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch events
 // inside useEffect
useEffect(() => {
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      // Include Authorization header only if token exists
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : {};

      const res = await axios.get("http://localhost:5000/api/events", config);
      setEvents(res.data);
    } catch (err) {
      console.error("❌ Error fetching events:", err.response?.data || err.message);
      alert("Failed to fetch events. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  fetchEvents();
}, []);



  // Filter events by branch and category
  const filteredEvents = events.filter((event) => {
    const eventBranch = (event.branch || "").trim().toLowerCase();
    const branchFilter = branch.toLowerCase();

    const eventCategory = (event.category || "").trim().toLowerCase();
    const categoryFilter = category.toLowerCase();

    const branchMatch = branchFilter === "all" || eventBranch === branchFilter;
    const categoryMatch = categoryFilter === "all" || eventCategory === categoryFilter;

    return branchMatch && categoryMatch;
  });

  return (
    <div className="mt-20 min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] p-8">
      {/* Back Button */}
      <div className="w-full flex justify-start  mb-4">
        <button
          onClick={() => window.history.back()}
          className="bg-white w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition"
        >
          <span className="text-purple-900 font-bold text-2xl">&lt;</span>
        </button>
      </div>
      {/* Top Row: Branch Title and Category Filter */}
      <div className="flex justify-between items-center mb-6">
        {/* Display selected branch */}
        <div className="text-white font-semibold text-xl">
          Branch : <span className="font-semibold">{branch}</span>
        </div>

        {/* Category Filter in top-right */}
        <div className="bg-white rounded-lg px-3 py-2 flex items-center gap-2">
          <span className="text-sm">Category:</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-transparent border-none outline-none text-sm"
          >
            <option value="All">All</option>
            <option value="technical">Technical</option>
            <option value="non-technical">Non-Technical</option>
            <option value="cultural">Cultural</option>
            <option value="sports">Sports</option>
          </select>
        </div>
      </div>
    
      {/* ===== Branch Welcome Banner ===== */}
      <div
        className="w-full text-center my-6 p-6 rounded-lg"
        style={{ background: "linear-gradient(180deg, #e1c2f8ff, #c17bf7ff)" }}
      >
        <p className="text-2xl mb-3">
          Rao Bahadur Y Mahabaleshwarappa Engineering College, Bellary
        </p>
        <h1 className="text-3xl font-bold mb-3">
          Welcome to{" "}
          <span className="font-bold">
            {branch}-{new Date().getFullYear().toString().slice(-2)}
          </span>
        </h1>
        <p className="text-xl  mt-3">
          Hosted by the Department of {branch} 
        </p>
      </div>

      {/* Events Section */}
      {loading ? (
        <p className="text-center text-white text-lg">Loading events...</p>
      ) : filteredEvents.length === 0 ? (
        <p className="text-center text-white text-lg">
          No events found for {branch}.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-8">
          {filteredEvents.map((event) => (
            <div
              key={event._id}
              className="bg-gray-200 rounded-2xl overflow-hidden border-2 border-gray-300 h-[300px] flex flex-col justify-between hover:shadow-lg transition"
            >
              {/* Banner */}
              <div className="flex-1 flex items-center justify-center bg-gray-100 border-b-2 border-gray-300 relative">
  {event.banner ? (
    <img
      src={event.banner} // Use Cloudinary URL directly
      alt={event.eventTitle}
      className="w-full h-full object-cover"
    />
  ) : (
    <div className="text-center text-gray-500">
      <span className="text-sm">No Poster</span>
    </div>
  )}
</div>


              {/* Event Info */}
              <div className="p-4 flex justify-between items-center">
                <div >
                  <h3 className="font-medium text-lg">{event.eventTitle}</h3>
                  <p className="text-sm text-gray-600 ">
                    {event.category} | {event.branch}
                  </p>
                </div>
                <Link to={`/events/${event._id}`}>
                  <button className="bg-purple-600 text-white text-sm px-5 py-1.5 rounded-full hover:bg-purple-700 transition">
                    View
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}