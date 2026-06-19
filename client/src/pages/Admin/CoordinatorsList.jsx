import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function CoordinatorList() {
  const [coordinators, setCoordinators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCoordinators = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/newcoordinator');
        setCoordinators(res.data);
      } catch (err) {
        console.error('❌ Failed to fetch coordinators:', err);
        setError('Failed to fetch coordinators.');
      } finally {
        setLoading(false);
      }
    };

    fetchCoordinators();
  }, []);

  // 🗑️ DELETE COORDINATOR
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coordinator?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/newcoordinator/${id}`);
      setCoordinators((prev) => prev.filter((coord) => coord._id !== id));
      alert("Coordinator deleted successfully");
    } catch (err) {
      console.error("❌ Failed to delete coordinator:", err);
      alert("Failed to delete coordinator");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-b from-purple-600 to-orange-300">
        <p className="text-white text-xl font-semibold">Loading coordinators...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-b from-purple-600 to-orange-300">
        <p className="text-red-800 text-xl font-semibold">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] p-6">
      <button
        onClick={() => window.history.back()}
        className="mt-20 bg-white px-4 py-2 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
      >
        <span className="text-purple-900 font-bold text-2xl">&lt;</span>
      </button>

      <div className="mt-10">
        <div className="bg-white/20 rounded-xl shadow-md overflow-hidden mt-10">
          <div className="text-center m-8">
            <h2 className="italic font-semibold text-3xl text-black hover:underline">
              List of Coordinators
            </h2>
          </div>

          {/* Header Row with Action Column */}
          <div className="grid grid-cols-6 bg-white/30 backdrop-blur-md font-semibold text-center py-3 text-xl">
            <div>Name</div>
            <div>Branch</div>
            <div>Phno</div>
            <div>Email</div>
            <div>Password</div>
            <div>Action</div>
          </div>

          <div className="divide-y divide-gray-300">
            {coordinators.length > 0 ? (
              coordinators.map((coord, index) => (
                <div
                  key={index}
                  className="grid grid-cols-6 text-center py-3 hover:bg-purple-100 transition"
                >
                  <div>{coord.name}</div>
                  <div>{coord.branch}</div>
                  <div>{coord.phno}</div>
                  <div>
                    {coord.emails && coord.emails.length > 0
                      ? coord.emails.join(', ')
                      : 'N/A'}
                  </div>
                  <div>
                    {coord.passwords && coord.passwords.length > 0
                      ? coord.passwords.join(', ')
                      : 'N/A'}
                  </div>
                  <div>
                    <button
                      onClick={() => handleDelete(coord._id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500">
                No coordinators available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
