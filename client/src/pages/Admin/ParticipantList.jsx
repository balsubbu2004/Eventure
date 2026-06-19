import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function ParticipantList() {
  const { id } = useParams(); // event ID
  const navigate = useNavigate();
  const [participants, setParticipants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [expandedTeamId, setExpandedTeamId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eventName, setEventName] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrImage, setQrImage] = useState(null);

  // Edit state
  const [showEditForm, setShowEditForm] = useState(false);
  const [editParticipant, setEditParticipant] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Fetch event name
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5000/api/events/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEventName(res.data.eventTitle);
      } catch (err) {
        console.error("Error fetching event:", err);
      }
    };

    if (id) fetchEvent();
  }, [id]);

  // Fetch participants
  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:5000/api/participants/event/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!Array.isArray(res.data)) {
          setParticipants([]);
          setError("No participants found.");
          setLoading(false);
          return;
        }

        const formatted = res.data.map((item) => ({
          _id: item._id,
          name: item.name,
          usn: item.usn,
          branch: item.branch,
          sem: item.sem,
          phone: item.phone,
          eventName: item.event?.eventTitle || "Event",
          teamMembers: Array.isArray(item.teamMembers)
            ? item.teamMembers
            : [],
          teamNumber: item.teamNumber || "-",
          paymentScreenshot: item.paymentScreenshot || null,
        }));

        setParticipants(formatted);
        setLoading(false);
      } catch (err) {
        console.error("❌ Error fetching participants:", err);
        setError(err.response?.data?.message || "Failed to load participants.");
        setLoading(false);
      }
    };

    if (id) fetchParticipants();
  }, [id]);

  const handleSelectWinner = (participant) => {
    setSelectedParticipant(participant);
    setShowWinnerModal(true);
  };

  const handlePositionSelect = (position) => setSelectedPosition(position);

  const filteredParticipants = participants.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.usn && p.usn.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleConfirmRank = async () => {
    if (!selectedParticipant || !selectedPosition) {
      toast.error("Please select a position before confirming!");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/participants/${selectedParticipant._id}/rank`,
        { position: String(selectedPosition) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`🏆 Rank ${selectedPosition} assigned to ${selectedParticipant.name}!`);

      setParticipants((prev) =>
        prev.map((p) =>
          p._id === selectedParticipant._id
            ? { ...p, position: selectedPosition }
            : p
        )
      );

      setShowWinnerModal(false);
      setSelectedParticipant(null);
      setSelectedPosition(null);

      navigate(`/participants/${id}`);
    } catch (err) {
      console.error("❌ Error saving rank:", err);
      toast.error(
        err.response?.data?.message || "Failed to save rank. Please try again."
      );
    }
  };

  // Edit handlers
  const handleEdit = (participant) => {
    setEditParticipant(participant);
    setEditFormData({
      name: participant.name,
      usn: participant.usn,
      branch: participant.branch,
      sem: participant.sem,
      phone: participant.phone,
    });
    setShowEditForm(true);
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/participants/${editParticipant._id}`,
        editFormData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setParticipants(
        participants.map((p) =>
          p._id === editParticipant._id ? { ...p, ...editFormData } : p
        )
      );

      setShowEditForm(false);
      setEditParticipant(null);
      setEditFormData({});
      toast.success("Participant updated successfully");
    } catch (err) {
      console.error("Failed to update participant:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to update participant");
    }
  };

  const handleDelete = async (participantId) => {
    if (!window.confirm("Are you sure you want to delete this participant?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/participants/${participantId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setParticipants(participants.filter((p) => p._id !== participantId));
      toast.success("Participant deleted successfully");
    } catch (err) {
      console.error("Delete error:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  // PDF download using browser print
  const handleDownloadPDF = async () => {
    if (!participants.length) {
      toast.error("No participants to download!");
      return;
    }

    const printable = document.getElementById("printable-table");
    if (!printable) {
      toast.error("Printable section not found!");
      return;
    }

    // Make sure it's visible temporarily
    printable.style.display = "block";
    printable.style.backgroundColor = "#fff";

    // Wait a tick to ensure rendering
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      // Capture the table as an image
      const canvas = await html2canvas(printable, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#fff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth - 20; // padding
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let y = 10;
      if (imgHeight > pageHeight - 20) {
        let heightLeft = imgHeight;
        let position = 10;

        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - imgHeight + 10;
          pdf.addPage();
          pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
      } else {
        pdf.addImage(imgData, "PNG", 10, y, imgWidth, imgHeight);
      }

      pdf.save(`${eventName || "participants"}.pdf`);
      toast.success("✅ PDF downloaded successfully!");
    } catch (error) {
      console.error("❌ Error generating PDF:", error);
      toast.error("Failed to generate PDF. Check console for details.");
    } finally {
      // Hide the printable section again
      printable.style.display = "none";
    }
  };

  const handleViewQR = (participant) => {
    const imagePath = participant.paymentScreenshot;

    if (!imagePath) {
      toast.info("No payment screenshot uploaded for this participant.");
      return;
    }

    const imageUrl = imagePath.startsWith("http")
      ? imagePath
      : `http://localhost:5000/${imagePath}`;
    setQrImage(imageUrl);
    setShowQRModal(true);
  };

  return (
    <>
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-table,
            #printable-table * {
              visibility: visible;
            }
            #printable-table {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            @page {
              margin: 20mm;
            }
          }
        `}
      </style>

      <div className="min-h-screen bg-gradient-to-b from-purple-400 via-pink-300 to-yellow-200">
        <div className="p-6 mt-[100px]">
          {/* Header */}
          <div className="mb-6 flex justify-between items-center">
            <button
              onClick={() => window.history.back()}
              className="bg-white px-4 py-2 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
            >
              <span className="text-purple-900 font-bold text-2xl">&lt;</span>
            </button>

            <h2 className="italic font-semibold text-3xl text-black hover:underline">
              Participants for Event
            </h2>

            <div className="bg-white px-6 py-2 rounded-lg shadow-md border-2 border-purple-200">
              <span className="text-purple-900 font-semibold">
                No. of Participants: {participants.length}
              </span>
            </div>

            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold shadow-md mb-4"
            >
              Download PDF
            </button>
          </div>

          {/* Search */}
          <div className="mb-4 flex justify-end">
            <input
              type="text"
              placeholder="Search by name or USN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Edit Form */}
          {showEditForm && (
            <div className="bg-white/30 rounded-xl p-6 mb-6 shadow-lg backdrop-blur-md">
              <h3 className="text-3xl font-semibold text-purple-900 mb-4">Edit Participant</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: "Name", key: "name", type: "text" },
                  { label: "USN", key: "usn", type: "text" },
                  { label: "Branch", key: "branch", type: "text" },
                  { label: "Semester", key: "sem", type: "number" },
                  { label: "Phone", key: "phone", type: "text" },
                ].map((field) => (
                  <label key={field.key} className="flex flex-col">
                    <span className="font-semibold">{field.label}</span>
                    <input
                      type={field.type}
                      placeholder={field.label}
                      value={editFormData[field.key] || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, [field.key]: e.target.value })
                      }
                      className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </label>
                ))}
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleUpdate}
                  className="bg-purple-700 text-white px-6 py-2 rounded-lg hover:bg-purple-800 transition"
                >
                  Update
                </button>
                <button
                  onClick={() => {
                    setShowEditForm(false);
                    setEditParticipant(null);
                    setEditFormData({});
                  }}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Table */}
          {loading ? (
            <div className="text-center text-gray-800 py-12 text-lg">Loading participants...</div>
          ) : error ? (
            <div className="text-center text-red-600 py-12 text-lg">{error}</div>
          ) : (
            <div className="bg-white/30 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      {["Team No.", "Name", "USN", "Branch", "Sem", "Phone", "Action"].map((header) => (
                        <th
                          key={header}
                          className="px-6 py-4 text-left text-xl font-semibold text-gray-800"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredParticipants.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                          No participants found
                        </td>
                      </tr>
                    ) : (
                      filteredParticipants.map((p) => (
                        <React.Fragment key={p._id}>
                          <tr
                            className="border-b border-gray-200 hover:bg-pink-50 transition cursor-pointer"
                            onClick={() =>
                              p.teamMembers.length > 0
                                ? setExpandedTeamId(expandedTeamId === p._id ? null : p._id)
                                : null
                            }
                          >
                            <td className="px-6 py-4 font-semibold">{p.teamNumber || "-"}</td>

                            <td className="px-6 py-4 font-semibold">
                              {p.name} {p.teamMembers.length > 0 && "👥"}
                            </td>
                            <td className="px-6 py-4">{p.usn || "-"}</td>
                            <td className="px-6 py-4">{p.branch}</td>
                            <td className="px-6 py-4">{p.sem}</td>
                            <td className="px-6 py-4">{p.phone || "-"}</td>
                            <td className="px-6 py-4 flex gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectWinner(p);
                                }}
                                className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition font-semibold shadow-md text-sm"
                              >
                                Rank
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewQR(p);
                                }}
                                className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold shadow-md text-sm"
                              >
                                View Payment
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(p);
                                }}
                                className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-semibold shadow-md text-sm"
                              >
                                Edit
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(p._id);
                                }}
                                className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold shadow-md text-sm"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>

                          {/* Expanded team members */}
                          {expandedTeamId === p._id &&
                            p.teamMembers.map((member) => (
                              <tr key={member._id} className="bg-gray-100">
                                <td className="px-6 py-2"></td>
                                <td className="px-12 py-2 italic text-gray-700">{member.name}</td>
                                <td className="px-6 py-2">{member.usn}</td>
                                <td className="px-6 py-2">{member.branch}</td>
                                <td className="px-6 py-2">{member.sem}</td>
                                <td className="px-6 py-2">{member.phone}</td>
                                <td className="px-6 py-2"></td>
                              </tr>
                            ))}
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Hidden printable table */}
          <div id="printable-table" style={{ display: "none" }}>
            <h2
              style={{
                textAlign: "center",
                fontSize: "20px",
                fontWeight: "bold",
                marginBottom: "20px",
              }}
            >
              {eventName ? eventName : "Event Participants"}
            </h2>

            <table
              style={{
                borderCollapse: "collapse",
                width: "100%",
                fontSize: "12px",
              }}
            >
              <thead>
                <tr>
                  {["Team No.", "Name", "USN", "Branch", "Sem", "Phone"].map((header) => (
                    <th
                      key={header}
                      style={{
                        border: "1px solid #000",
                        padding: "6px",
                        backgroundColor: "#f2f2f2",
                        textAlign: "left",
                      }}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {participants.map((p) => (
                  <React.Fragment key={p._id}>
                    <tr>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>{p.teamNumber || "-"}</td>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>{p.name}</td>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>
                        {p.usn || "-"}
                      </td>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>{p.branch}</td>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>{p.sem}</td>
                      <td style={{ border: "1px solid #000", padding: "6px" }}>
                        {p.phone || "-"}
                      </td>
                    </tr>

                    {p.teamMembers.map((m) => (
                      <tr key={m._id}>
                        <td style={{ border: "1px solid #000", padding: "6px" }}></td>
                        <td
                          style={{
                            border: "1px solid #000",
                            padding: "6px",
                            paddingLeft: "20px",
                            fontStyle: "italic",
                          }}
                        >
                          {m.name} (Team)
                        </td>
                        <td style={{ border: "1px solid #000", padding: "6px" }}>{m.usn}</td>
                        <td style={{ border: "1px solid #000", padding: "6px" }}>{m.branch}</td>
                        <td style={{ border: "1px solid #000", padding: "6px" }}>{m.sem}</td>
                        <td style={{ border: "1px solid #000", padding: "6px" }}>{m.phone}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Winner Modal */}
          {showWinnerModal && selectedParticipant && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
              <div className="bg-white p-6 rounded-xl shadow-2xl w-96">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">
                    Select Position for {selectedParticipant.name}
                  </h3>
                  <X onClick={() => setShowWinnerModal(false)} className="cursor-pointer" />
                </div>
                <div className="flex flex-col gap-3">
                  {["1", "2", "3", "Participated"].map((pos) => (
                    <button
                      key={pos}
                      onClick={() => handlePositionSelect(pos)}
                      className={`px-4 py-2 rounded-lg font-semibold transition ${
                        selectedPosition === pos
                          ? "bg-yellow-500 text-white"
                          : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                      }`}
                    >
                      {pos === "Participated" ? pos : `${pos} Place`}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleConfirmRank}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* QR Modal */}
          {showQRModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
              <div className="bg-white p-6 rounded-xl shadow-2xl max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Payment Screenshot</h3>
                  <X onClick={() => setShowQRModal(false)} className="cursor-pointer" />
                </div>
                {qrImage && (
                  <img
                    src={qrImage}
                    alt="Payment Screenshot"
                    className="w-full h-auto rounded-lg"
                  />
                )}
              </div>
            </div>
          )}
        </div>

        <ToastContainer position="top-center" />
      </div>
    </>
  );
}