// --- unchanged imports ---
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export default function EventRegister() {
  const navigate = useNavigate();
  const { id } = useParams(); 
  const [formData, setFormData] = useState({
    usn: "",
    name: "",
    branch: "",
    sem: "",
    phone: "",
    image: null,
  });
  const [teamMembers, setTeamMembers] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [qrFileName, setQrFileName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [branches, setBranches] = useState([]);
  const [teamSizeMax, setTeamSizeMax] = useState(1);

  const staticDepartments = ["CSE","ISE","AIML","DS","EEE","MECH","ECE","CIVIL","CBS"];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventRes = await axios.get(`http://localhost:5000/api/events/${id}`);
        const eventData = eventRes.data;

        if (eventData.qr) {
          const qrUrl = eventData.qr.startsWith("http")
            ? eventData.qr
            : `http://localhost:5000/uploads/${eventData.qr}`;
          setQrFileName(qrUrl);
          setImagePreview(qrUrl);
        }

        setTeamSizeMax(eventData.teamSizeMax || 1);
        if (eventData.teamSizeMax > 1) {
          setTeamMembers(Array(eventData.teamSizeMax - 1).fill({ name: "", usn: "" }));
        }

        const branchRes = await axios.get("http://localhost:5000/api/branches");
        const data = branchRes.data || [];
        const dynamicBranchNames = data.map(b => b.branchName);
        const allBranches = [
          ...staticDepartments,
          ...dynamicBranchNames.filter(name => !staticDepartments.some(staticName => staticName.toLowerCase() === name.toLowerCase()))
        ];
        setBranches(allBranches);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load event data", { position: "top-center", autoClose: 2500 });
        setBranches(staticDepartments);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTeamChange = (index, field, value) => {
    setTeamMembers(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Check if user is logged in
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("⚠️ You must be logged in to register!", {
        position: "top-center",
        autoClose: 2500,
      });
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    if (
      !formData.usn.trim() ||
      !formData.name.trim() ||
      !formData.branch.trim() ||
      !formData.sem.trim() ||
      !formData.phone.trim() ||
      !formData.image
    ) {
      toast.error("❌ Please fill in all fields and upload payment screenshot!", {
        position: "top-center",
        autoClose: 2500,
      });
      return;
    }

    // Validate additional team members
    for (let i = 0; i < teamMembers.length; i++) {
      if (!teamMembers[i].name.trim() || !teamMembers[i].usn.trim()) {
        toast.error(`❌ Please fill all details for Member ${i + 2}`, {
          position: "top-center",
          autoClose: 2500,
        });
        return;
      }
    }

    try {
      const data = new FormData();
      data.append("usn", formData.usn);
      data.append("name", formData.name);
      data.append("branch", formData.branch);
      data.append("sem", formData.sem);
      data.append("phone", formData.phone);
      data.append("paymentScreenshot", formData.image);
      data.append("teamMembers", JSON.stringify(teamMembers));

      await axios.post(`http://localhost:5000/api/registrations/${id}`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("✅ Registration submitted successfully!", {
        position: "top-center",
        autoClose: 2500,
        pauseOnHover: true,
      });

      // Reset form
      setFormData({ usn: "", name: "", branch: "", sem: "", phone: "", image: null });
      if (teamSizeMax > 1) setTeamMembers(Array(teamSizeMax - 1).fill({ name: "", usn: "" }));
      setImagePreview(qrFileName || null);

      setTimeout(() => navigate("/"), 2500);
    } catch (error) {
      console.error("Error during submission:", error);
      toast.error(
        error.response?.data?.message || "❌ Failed to register. Please try again.",
        { position: "top-center", autoClose: 2500 }
      );
    }
  };

  if (loading) return <p className="text-center mt-20 text-black font-semibold">Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] flex items-center justify-center p-4 md:p-8 relative" style={{ paddingTop: "190px" }}>
      <ToastContainer />
      <div className="absolute top-6 left-6">
        <button onClick={() => window.history.back()} className="mt-24 bg-white w-10 h-10 md:w-12 md:h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center">
          <span className="text-purple-900 font-bold text-xl md:text-2xl">&lt;</span>
        </button>
      </div>

      <div className="w-full max-w-lg md:max-w-2xl bg-white/30 backdrop-blur-sm rounded-3xl shadow-lg p-6 md:p-10">
        <h1 className="text-2xl md:text-3xl font-bold text-center mb-14 italic text-black">Event Registration</h1>
        <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
          <InputField label="USN" name="usn" value={formData.usn} onChange={handleInputChange} placeholder="Enter USN" />
          <InputField label="Name" name="name" value={formData.name} onChange={handleInputChange} placeholder="Enter Your Name" />

          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
            <label className="text-lg md:text-xl font-semibold w-32 text-black">Branch :</label>
            <select name="branch" value={formData.branch} onChange={handleInputChange} className="flex-1 px-5 py-3 rounded-full bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 text-base border" required>
              <option value="">Select Branch</option>
              {branches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          <InputField label="Sem" name="sem" value={formData.sem} onChange={handleInputChange} placeholder="Enter Semester" type="number" min="1" max="8" />
          <InputField label="Phone" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Enter Phone Number" type="tel" pattern="[0-9]{10}" />

          {teamMembers.length > 0 && teamMembers.map((member, i) => (
            <div key={i} className="space-y-2 md:space-y-0">
              <InputField label={`Member ${i+2} Name`} name={`memberName${i}`} value={member.name} onChange={e => handleTeamChange(i, "name", e.target.value)} placeholder="Enter Name" />
              <InputField label={`Member ${i+2} USN`} name={`memberUsn${i}`} value={member.usn} onChange={e => handleTeamChange(i, "usn", e.target.value)} placeholder="Enter USN" />
            </div>
          ))}

          <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
            <label className="text-lg md:text-xl font-semibold w-44 text-black pt-2">Upload Payment Screenshot :</label>
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
              <div className="w-32 h-32 bg-white rounded-lg shadow-sm flex items-center justify-center overflow-hidden">
                {imagePreview ? <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /> : <span className="text-gray-400 text-sm text-center">No image</span>}
              </div>

              {/* ✅ Only allow QR download if user is logged in */}
              {qrFileName && !formData.image && localStorage.getItem("token") && (
                <a
                  href={qrFileName}
                  download={`event-${id}-qr.png`}
                  className="px-4 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                  Download QR
                </a>
              )}

              <label className="flex items-center gap-2 px-5 py-3 bg-white rounded-full shadow-sm cursor-pointer hover:bg-gray-50 transition-colors text-gray-700 text-base font-medium">
                <span>Choose File</span>
                <span className="text-2xl font-light">+</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <button type="submit" className="px-10 py-3 bg-purple-700 text-white text-lg md:text-xl font-semibold rounded-full shadow-lg hover:bg-purple-800 transition-colors w-full md:w-auto">Submit</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const InputField = ({ label, name, value, onChange, placeholder, type = "text", min, max, pattern }) => (
  <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
    <label className="text-lg md:text-xl font-semibold w-32 text-black">{label} :</label>
    <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} min={min} max={max} pattern={pattern} className="flex-1 px-5 py-3 rounded-full bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 text-base" required />
  </div>
);
