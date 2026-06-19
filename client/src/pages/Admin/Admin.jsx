import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Admin() {
  const [role, setRole] = useState("");
  const [branch, setBranch] = useState("All");
  const [category, setCategory] = useState("All");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showEditForm, setShowEditForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({});

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) setRole(storedRole);
  }, []);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const res = await axios.get("http://localhost:5000/api/events", config);
      setEvents(res.data);
    } catch (err) {
      console.error("Error fetching events:", err);
      toast.error("Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = (events, branch, category) => {
    const categoryMap = {
      all: "all",
      technical: "technical",
      "non-technical": "non technical",
      cultural: "cultural",
      sports: "sports",
    };

    const branchFilter = branch.trim().toLowerCase();
    const categoryFilter = categoryMap[category.toLowerCase()] || category.toLowerCase();

    return events.filter((event) => {
      const eventBranch = (event.branch || "").trim().toLowerCase();
      const eventCategory = (event.category || "").trim().toLowerCase();

      const branchMatch = branchFilter === "all" || eventBranch === branchFilter;
      const categoryMatch = categoryFilter === "all" || eventCategory === categoryFilter;

      return branchMatch && categoryMatch;
    });
  };

  const filteredEvents = filterEvents(events, branch, category);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("You must login first!");
        return;
      }

      await axios.delete(`http://localhost:5000/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setEvents(events.filter((evt) => evt._id !== id));
      toast.success("Event deleted successfully");
    } catch (err) {
      console.error("Delete error: ", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleEdit = (evt) => {
    setEditEvent(evt);
    setNewEvent({
      eventTitle: evt.eventTitle,
      category: evt.category,
      branch: evt.branch,
      description: evt.description,
      dateTime: evt.dateTime,
      venue: evt.venue,
      teamSizeMin: evt.teamSizeMin,
      teamSizeMax: evt.teamSizeMax,
      coordinatorName: evt.coordinatorName,
      phoneNo: evt.phoneNo,
      entryFee: evt.entryFee,
    });
    setShowEditForm(true);
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      Object.entries(newEvent).forEach(([key, value]) => {
        if (value !== undefined && value !== null) formData.append(key, value);
      });

      if (newEvent.bannerFile) formData.append("banner", newEvent.bannerFile);
      if (newEvent.qrFile) formData.append("qr", newEvent.qrFile);

      await axios.put(`http://localhost:5000/api/events/${editEvent._id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setEvents(events.map((evt) => (evt._id === editEvent._id ? { ...evt, ...newEvent } : evt)));
      setShowEditForm(false);
      setEditEvent(null);
      setNewEvent({});
      toast.success("Event updated successfully");
    } catch (err) {
      console.error("Failed to update event:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to update event");
    }
  };

  return (
    <div className="w-full">
      {/* Secondary Navbar */}
      <div className="font-semibold mt-24 bg-white/30 text-black flex items-center justify-between px-10 py-4">
        <div className="flex items-center gap-6 ml-auto">
          {role === "coordinator" && (
            <>
              <Link to="/" className="hover:underline">Home</Link>
              <Link to="/postevent" className="hover:underline">Post Event</Link>
            </>
          )}
          {role === "admin" && (
            <>
              <Link to="/" className="hover:underline">Home</Link>
              <Link to="/branches" className="hover:underline">Add Branch</Link>
              <Link to="/newcoordinator" className="hover:underline">Add Coordinator</Link>
              <Link to="/coordinators" className="hover:underline">CoordinatorList</Link>

              <select value={branch} onChange={(e) => setBranch(e.target.value)} className="px-2 py-1 rounded-lg border">
                <option>All</option>
                <option value="cse">CSE</option>
                <option value="ise">ISE</option>
                <option value="aiml">AIML</option>
                <option value="ds">DS</option>
                <option value="cbs">CBS</option>
                <option value="ece">ECE</option>
                <option value="eee">EEE</option>
                <option value="mech">MECH</option>
                <option value="civil">CIVIL</option>
              </select>
            </>
          )}

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-2 py-1 rounded-lg border">
            <option>All</option>
            <option value="technical">Technical</option>
            <option value="non-technical">Non Technical</option>
            <option value="cultural">Cultural</option>
            <option value="sports">Sports</option>
          </select>
        </div>
      </div>

      {/* Back Button */}
      <button onClick={() => window.history.back()} className="m-6 bg-white px-4 py-2 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center">
        <span className="text-purple-900 font-bold text-2xl">&lt;</span>
      </button>

      {/* Edit Form */}
      {showEditForm && (
        <div className="bg-white/30 rounded-xl p-6 mb-6 shadow-lg mx-6">
          <h3 className="text-3xl font-semibold text-purple-900 mb-4">Edit Event</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Event Title", key: "eventTitle", type: "text" },
              { label: "Category", key: "category", type: "text" },
              { label: "Branch", key: "branch", type: "text" },
              { label: "Description", key: "description", type: "text" },
              { label: "Date & Time", key: "dateTime", type: "datetime-local" },
              { label: "Venue", key: "venue", type: "text" },
              { label: "Team Size Min", key: "teamSizeMin", type: "number" },
              { label: "Team Size Max", key: "teamSizeMax", type: "number" },
              { label: "Coordinator Name", key: "coordinatorName", type: "text" },
              { label: "Phone Number", key: "phoneNo", type: "text" },
              { label: "Entry Fee", key: "entryFee", type: "number" },
            ].map((field) => (
              <label key={field.key} className="flex flex-col">
                <span className="font-semibold">{field.label}</span>
                <input
                  type={field.type}
                  placeholder={field.label}
                  value={newEvent[field.key] || ""}
                  onChange={(e) => setNewEvent({ ...newEvent, [field.key]: e.target.value })}
                  className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </label>
            ))}

            <label className="flex flex-col">
              <span className="font-semibold">Banner</span>
              <input type="file" onChange={(e) => setNewEvent({ ...newEvent, bannerFile: e.target.files[0] })} className="mt-1" />
            </label>

            <label className="flex flex-col">
              <span className="font-semibold">QR Code</span>
              <input type="file" onChange={(e) => setNewEvent({ ...newEvent, qrFile: e.target.files[0] })} className="mt-1" />
            </label>
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={handleUpdate} className="bg-purple-700 text-white px-6 py-2 rounded-lg hover:bg-purple-800 transition">Update</button>
            <button onClick={() => { setShowEditForm(false); setEditEvent(null); setNewEvent({}); }} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition">Cancel</button>
          </div>
        </div>
      )}

      {/* Event List */}
      <div className="px-6">
        <div className="bg-white/30 backdrop-blur-md rounded-lg p-4 text-center font-semibold text-3xl mb-3">All events</div>
        <div className="grid grid-cols-6 gap-4 bg-white/30 backdrop-blur-md rounded-lg text-lg p-5 font-semibold">
          <span className="pl-8">Event Name</span>
          <span className="pl-8">Category</span>
          <span className="pl-8">Branch</span>
          <span>Participant Lists</span>
          <span>Add Results</span>
          <span className="pl-6">Action</span>
        </div>

        <div className="bg-white/30 backdrop-blur-md rounded-lg p-4 pl-8 mt-3 min-h-[250px]">
          {loading ? (
            <p className="text-center text-gray-600">Loading...</p>
          ) : filteredEvents.length === 0 ? (
            <p className="text-center text-gray-600">No events available</p>
          ) : (
            filteredEvents.map((evt) => (
              <div key={evt._id} className="grid grid-cols-6 gap-1 p-3 border-b border-gray-200 items-center">
                <span className="pl-2">{evt.eventTitle}</span>
                <span className="pl-4">{evt.category}</span>
                <span className="pl-8">{evt.branch || "ISE"}</span>

                <Link to={`/participants/${evt._id}`} className="text-blue-600 hover:underline pl-2">Participants List</Link>
                <Link to={`/results/${evt._id}`} className="text-blue-600 hover:underline pl-3">Add Results</Link>

                <div className="flex gap-6 pl-10">
                  <button onClick={() => handleDelete(evt._id)} className="text-red-600 hover:underline">Delete</button>
                  <button onClick={() => handleEdit(evt)} className="text-green-600 hover:underline">Edit</button>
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
