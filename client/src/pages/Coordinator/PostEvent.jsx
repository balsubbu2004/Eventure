import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export default function PostEvent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    eventTitle: "", // ✅ renamed from title
    description: "",
    dateTime: "",
    venue: "",
    teamSizeMin: 1,
    teamSizeMax: 1,
    category: "",
    coordinatorName: "",
    branch: "",
    phoneNo: "",
    entryFee: 0,
  });

  const [files, setFiles] = useState({ banner: null, qr: null });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "teamSizeMin" || name === "teamSizeMax"
          ? Number(value)
          : value,
    }));
  };

  const handleFileChange = (e) => {
  const { name, files: selected } = e.target;
  const file = selected[0];

  if (!file) return;

  // Only validate banner size
  if (name === "banner") {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (event) => {
      img.src = event.target.result;
    };

    img.onload = () => {
      if (img.width === 1536 && img.height === 1024) {
        setFiles((prev) => ({ ...prev, [name]: file }));
      } else {
        toast.error("Banner must be 1536px (width) x 1024px (height)");
        setFiles((prev) => ({ ...prev, [name]: null }));
      }
    };

    reader.readAsDataURL(file);
  } else {
    // For QR or other files, no size validation
    setFiles((prev) => ({ ...prev, [name]: file }));
  }
};


  const userBranch = localStorage.getItem("branch"); // stored during login

const handleSubmit = async (e) => {
  e.preventDefault();

  // Restrict posting to own branch
  if (formData.branch !== userBranch) {
    toast.error(`You can only post events for your branch (${userBranch})`);
    return;
  }

  try {
    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== "" && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });
    if (files.banner) data.append("banner", files.banner);
    if (files.qr) data.append("qr", files.qr);

    const token = localStorage.getItem("token");
    await axios.post("http://localhost:5000/api/events/", data, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });

    toast.success("Event posted successfully!");
    setTimeout(() => navigate("/index"), 2000);
  } catch (err) {
    console.error(err.response || err);
    const errorMsg = err.response?.data?.message || "Failed to post event!";
    toast.error(errorMsg);
  }
};


  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679]">
      <button
        onClick={() => window.history.back()}
        className="mt-20 absolute top-6 left-6 bg-white w-12 h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-2xl">&lt;</span>
      </button>

      <form
        onSubmit={handleSubmit}
        className="mt-52 w-full max-w-5xl mx-auto bg-white/30 backdrop-blur-md p-8 rounded-2xl shadow-lg"
      >
        <h2 className="text-center text-3xl italic font-semibold mb-14 hover:underline">
          Post an Event
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Event Title:
              </label>
              <input
                type="text"
                name="eventTitle" // ✅ fixed name
                onChange={handleChange}
                placeholder="Enter event title"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Description:
              </label>
              <textarea
                name="description"
                onChange={handleChange}
                placeholder="Enter description"
                rows="5"
                className="w-full rounded-2xl px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Date & Time:
              </label>
              <input
                type="datetime-local"
                name="dateTime"
                onChange={handleChange}
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Venue:</label>
              <input
                type="text"
                name="venue"
                onChange={handleChange}
                placeholder="Enter venue"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Team Size:
              </label>
              <div className="flex gap-6">
                <input
                  type="number"
                  name="teamSizeMin"
                  onChange={handleChange}
                  placeholder="Min"
                  className="w-20 rounded-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="number"
                  name="teamSizeMax"
                  onChange={handleChange}
                  placeholder="Max"
                  className="w-20 rounded-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Upload QR:</label>
              <input
                type="file"
                name="qr"
                onChange={handleFileChange}
                className="w-full rounded-lg p-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-5">
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
            >
              <option value="">Select a category</option>
              <option value="Technical">Technical</option>
              <option value="Technical">Non Technical</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
            </select>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Coordinator Name:
              </label>
              <input
                type="text"
                name="coordinatorName"
                onChange={handleChange}
                placeholder="Coordinator name"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Phone Number:
              </label>
              <input
                type="text"
                name="phoneNo"
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Branch:</label>
              <input
                type="text"
                name="branch"
                onChange={handleChange}
                placeholder="Enter branch"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Entry Fee:</label>
              <input
                type="text"
                name="entryFee"
                onChange={handleChange}
                placeholder="Enter entry fee"
                className="w-full rounded-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Upload Banner:</label>
              <input
                type="file"
                name="banner"
                onChange={handleFileChange}
                className="w-full rounded-lg p-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-10">
          <button
            type="submit"
            className="bg-purple-700 text-white px-8 py-3 rounded-full font-semibold hover:bg-purple-800 transition"
          >
            Create Event
          </button>
        </div>
      </form>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}