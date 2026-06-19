import { useState, useEffect } from 'react';
import axios from 'axios';

export default function EventParticipants() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [branch, setBranch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const fetchMyRegistrations = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          'http://localhost:5000/api/registrations/mine',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setRegistrations(res.data);
      } catch (err) {
        console.error(err.response || err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRegistrations();
  }, []);

  const filteredRegs = registrations.filter((reg) => {
    const evt = reg.event || {};
    return (
      (branch === '' || evt.branch?.toLowerCase() === branch.toLowerCase()) &&
      (category === '' || evt.category?.toLowerCase() === category.toLowerCase())
    );
  });

  if (loading)
    return <p className="text-center mt-20 text-black font-semibold">Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679]" style={{ paddingTop: '120px' }}>
      {/* Filters */}
      <div className="flex justify-between items-center mb-8 px-6">
        <button
          onClick={() => window.history.back()}
          className="bg-white w-14 h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
        >
          <span className="text-purple-900 font-bold text-2xl">&lt;</span>
        </button>

        <div className="flex gap-4">
          <div className="bg-white rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="text-sm">Branch:</span>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm"
            >
              <option value="">All</option>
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
          </div>

          <div className="bg-white rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="text-sm">Category:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-transparent border-none outline-none text-sm"
            >
              <option value="">All</option>
              <option value="technical">Technical</option>
              <option value="non-technical">Non-Technical</option>
              <option value="sports">Sports</option>
              <option value="cultural">Cultural</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="px-6 mt-20">
        <div className="bg-white/30 italic bg-gray-200 rounded-lg mb-4 p-4 grid grid-cols-5 gap-28 font-bold text-xl">
          <div className="pl-8">Event name</div>
          <div>Branch</div>
          <div>Category</div>
          <div>Date & Time</div>
          <div>Venue</div>
        </div>

        {filteredRegs.length === 0 ? (
          <div className="text-center text-gray-500 py-12">No events registered</div>
        ) : (
          <div className="space-y-3">
            {filteredRegs.map((reg) => {
              const evt = reg.event || {};
              return (
                <div
                  key={reg._id}
                  className="bg-white/30 rounded-lg p-4 grid grid-cols-5 gap-28 hover:shadow-md transition-shadow"
                >
                  <div className="text-gray-800">{evt.eventTitle}</div>
                  <div className="text-gray-800">{evt.branch}</div>
                  <div className="text-gray-800">{evt.category}</div>
                  <div className="text-gray-800">
                    {evt.dateTime ? new Date(evt.dateTime).toLocaleString() : 'TBA'}
                  </div>
                  <div className="text-gray-800">{evt.venue || 'TBA'}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
