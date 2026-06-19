import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function AddResults() {
  const { eventid } = useParams(); // event ID from URL
  const [participants, setParticipants] = useState([]);
  const [winners, setWinners] = useState([]); // store selected winners
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const token = localStorage.getItem("token"); // auth token
        const res = await axios.get(
          `http://localhost:5000/api/participants/event/${eventid}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setParticipants(res.data);
      } catch (err) {
        console.error("Failed to fetch participants:", err);
        toast.error(
          err.response?.data?.message || "Failed to fetch participants",
          { position: "top-center", autoClose: 2500 }
        );
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, [eventid]);

  const handleWinnerChange = (participantId) => {
    setWinners((prev) =>
      prev.includes(participantId)
        ? prev.filter((id) => id !== participantId)
        : [...prev, participantId]
    );
  };

  const handleSaveWinners = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/participants/winners/${eventid}`,
        { winners },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("✅ Winners saved successfully!", {
        position: "top-center",
        autoClose: 2500,
      });
    } catch (err) {
      console.error("Error saving winners:", err);
      toast.error(
        err.response?.data?.message || "Failed to save winners",
        { position: "top-center", autoClose: 2500 }
      );
    }
  };

  if (loading)
    return (
      <p className="text-center mt-20 text-black font-semibold">Loading...</p>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] p-4 md:p-8 pt-20">
      {/* Added pt-20 to prevent overlap with navbar */}
      <ToastContainer />
      <div className="flex justify-between items-center mb-8 px-6">
        <button
          onClick={() => window.history.back()}
          className="bg-white w-14 h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
        >
          <span className="text-purple-900 font-bold text-2xl">&lt;</span>
        </button>
        <button
          onClick={handleSaveWinners}
          className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition flex-shrink-0"
        >
          Save Winners
        </button>
      </div>

      {/* Table Headings */}
      <div className="bg-white/30 italic bg-gray-200 rounded-lg mb-4 p-4 grid grid-cols-7 gap-4 font-bold text-xl">
        <div>Name</div>
        <div>USN</div>
        <div>Branch</div>
        <div>Sem</div>
        <div>Phone</div>
        <div>Winner</div>
        <div>Certificate</div>
      </div>

      {/* Table Content */}
      <div className="space-y-3">
        {participants.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No participants found
          </div>
        ) : (
          participants.map((p) => (
            <div
              key={p._id}
              className="bg-white/30 rounded-lg p-4 grid grid-cols-7 gap-4 hover:shadow-md transition-shadow items-center"
            >
              <div>{p.name}</div>
              <div>{p.usn}</div>
              <div>{p.branch}</div>
              <div>{p.sem}</div>
              <div>{p.phone}</div>
              <div className="flex justify-center">
                <input
                  type="checkbox"
                  checked={winners.includes(p._id)}
                  onChange={() => handleWinnerChange(p._id)}
                  className="w-5 h-5"
                />
              </div>
              <div className="flex justify-center">
                {winners.includes(p._id) && (
                  <a
                    href={`http://localhost:5000/api/participants/certificate/${p._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    Download
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
