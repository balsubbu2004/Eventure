import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export default function AddBranchForm() {
  const navigate=useNavigate();
  const [branchName, setBranchName] = useState("");
  const [banner, setBanner] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");

 const handleBannerChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (event) => {
      img.src = event.target.result;
    };

    img.onload = () => {
      // Check image dimensions
      if (img.width === 1536 && img.height === 1024) {
        setBanner(file);
        setBannerPreview(img.src);
      } else {
        toast.error("Image must be exactly 1536px (width) x 1024px (height)");
        setBanner(null);
        setBannerPreview("");
      }
    };

    reader.readAsDataURL(file);
  }
};


  const handleSave = async () => {
    if (!branchName.trim() || !banner) {
      toast.warning("Please fill in both branch name and upload a banner image");
      return;
    }

    const formData = new FormData();
    formData.append("branchName", branchName);
    formData.append("banner", banner);

    try {
      const response = await fetch("http://localhost:5000/api/branches", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast.success(`Branch "${branchName}" saved successfully!`);
        setBranchName("");
        setBanner(null);
        setBannerPreview("");
        navigate("/index");
      } else {
        const errorData = await response.json();
        toast.error(`Error: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Error saving branch:", error);
      toast.error("Failed to save branch");
    }
  };

  const isFormValid = branchName.trim() !== "" && banner !== null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] flex items-center justify-center p-4 relative">
      {/* Toast container */}
      <ToastContainer position="top-center" autoClose={2500} />

      <div className="absolute top-6 left-6">
        <button
          onClick={() => window.history.back()}
          className="mt-20 bg-white w-12 h-12 rounded-lg shadow-md border-2 border-purple-200 hover:bg-purple-50 transition flex items-center justify-center"
        >
          <span className="text-purple-900 font-bold text-2xl">&lt;</span>
        </button>
      </div>

      <div className="bg-white/30 bg-opacity-90 backdrop-blur-sm rounded-3xl shadow-2xl p-12 w-full max-w-xl">
        <h1 className="text-3xl font-bold text-center mb-12 text-black-800 italic hover:underline">
          Add Branch
        </h1>

        <div className="space-y-10 ">
          {/* Branch Name Input */}
          <div className="flex items-center gap-6 ">
            <label className="text-xl font-semibold text-black-800 w-48 ">
              Branch Name:
            </label>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              placeholder="Branch Name:"
              className="flex-1 px-6 py-3 bg-transparent text-black rounded-full border-2 border-gray-300 focus:border-purple-400 focus:outline-none placeholder-black hover:border-purple-400"
            />
          </div>

          {/* Banner Upload */}
          <div className="flex items-center gap-6 ">
            <label className="text-xl font-semibold text-gray-800 w-48 ">Banner:</label>
            <div className="flex-1 ">
              <label className="block cursor-pointer ">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden "
                />
                <div className="px-6 py-3 rounded-full border-2 border-gray-300 hover:border-purple-400 text-black-400  transition-colors">
                  {banner ? banner.name : "Add image"}
                </div>
              </label>
              {bannerPreview && (
                <div className="mt-4">
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="w-full h-32 object-cover rounded-2xl"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-center pt-6">
            <button
              onClick={handleSave}
              disabled={!isFormValid}
              className={`font-semibold px-16 py-3 rounded-full shadow-lg transition-all duration-200 text-xl ${
                isFormValid
                  ? "bg-purple-700 hover:bg-purple-800 text-white hover:shadow-xl cursor-pointer"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
