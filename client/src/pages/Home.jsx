import React, { useEffect, useState } from "react";
import csImg from "../assets/cs.png";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  const isStudentLoggedIn = role === "student" && token;
  const isAdminLoggedIn = role === "admin" && token;
  const isCoorLoggedIn = role === "coordinator" && token;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const staticDepartments = [
    { img: csImg, name: "CSE" },
    { img: "/src/assets/ise.png", name: "ISE" },
    { img: "/src/assets/aiml.png", name: "AIML" },
    { img: "/src/assets/ds.png", name: "DS" },
    { img: "/src/assets/eee.png", name: "EEE" },
    { img: "/src/assets/mech.png", name: "MECH" },
    { img: "/src/assets/ece.png", name: "ECE" },
    { img: "/src/assets/civil.png", name: "CIVIL" },
    { img: "/src/assets/cbs.png", name: "CBS" },
  ];

  const [branches, setBranches] = useState([]); // Only dynamic branches

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/branches");
        const data = await res.json();

        const dynamicBranches = data
          .filter(
            (b) =>
              !staticDepartments.some(
                (d) => d.name.toLowerCase() === b.branchName.toLowerCase()
              )
          )
          .map((b) => ({
            id: b._id,
            name: b.branchName,
            img: b.banner
              ? `http://localhost:5000${b.banner}`
              : "/src/assets/default.png",
          }));

        setBranches(dynamicBranches);
      } catch (err) {
        console.error("Failed to fetch branches:", err);
      }
    };
    fetchBranches();
  }, []);

  const handleCardClick = (dept) => {
    navigate("/events", { state: { branch: dept.name } });
  };

  const handleDeleteBranch = async (branchId) => {
    if (!window.confirm("Are you sure you want to delete this branch?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/branches/${branchId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        setBranches((prev) => prev.filter((b) => b.id !== branchId));
      } else {
        console.error("Failed to delete branch");
      }
    } catch (err) {
      console.error("Error deleting branch:", err);
    }
  };

  const allDepartments = [...staticDepartments, ...branches];

  return (
    <div className="min-h-screen text-black font-sans" style={{ background: "linear-gradient(180deg, #eaffe8, #fff4e8)" }}>
      {/* Login / Logout */}
      <div className="absolute top-[100px] text-xl right-10 z-40 flex gap-8">
        {!isStudentLoggedIn && !isAdminLoggedIn && !isCoorLoggedIn ? (
          <>
            <Link to="/login" className="text-[#ffffff] font-semibold hover:underline transition mt-3">Login</Link>
            <Link to="/signup" className="text-[#ffffff] font-semibold hover:underline transition mt-3">Signup</Link>
          </>
        ) : (
          <button onClick={handleLogout} className="mt-3 text-[#ffffff] font-semibold hover:underline transition">Logout</button>
        )}
      </div>

      {/* Hero Section */}
      <section
        className="relative flex flex-col justify-center items-center h-[800px] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/src/assets/home2.jpg')" }}
      >
        <div className="max-w-[1280px] w-full mx-auto px-6 relative">
          <div className="text-center text-white transform -translate-y-60 mt-40">
            <h1 className="text-[60px] font-bold">Eventure</h1>
            <p className="italic text-[30px] mt-1">"Where Every College Event Finds its Spark"</p>
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <div className="max-w-[1280px] w-full mx-auto px-6">
        <div className="text-center py-8 text-lg hover:underline">
          <h2 className="text-2xl font-bold text-4xl">Events</h2>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 py-10">
          {allDepartments.map((dept, i) => (
            <div
              key={i}
              className="relative bg-white border-[3px] border-black rounded-md text-center flex flex-col justify-end font-bold text-[18px] transition-transform duration-300 hover:scale-110 hover:bg-[#ede2ff] cursor-pointer group"
              onClick={() => handleCardClick(dept)}
            >
              <div className="w-full aspect-[3/2] overflow-hidden rounded-t-md">
                <img src={dept.img} alt={dept.name} className="w-full h-full object-cover object-center" />
              </div>

              <span className="w-full text-center py-[15px] border-t-[3px] border-[#5a2d82] bg-white relative">
                {dept.name}
                {isAdminLoggedIn && dept.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteBranch(dept.id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-red-700 text-white text-sm font-bold rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    Delete
                  </button>
                )}
              </span>
            </div>
          ))}
        </section>
      </div>

      {/* Footer */}
      {/* <footer className="w-full bg-black/70 py-6 shadow-inner">
        <div className="max-w-[1280px] w-full mx-auto px-6 text-center">
          <h2 className="text-[22px] text-white mb-6 hover:underline">
            Designed & Developed By
          </h2>
          <div className="flex flex-wrap justify-center gap-[80px]">
            {[
              {
                img: "/src/images/pragna.jpg",
                name: "Pragna Phalguni",
                branch: "BRANCH: ISE",
              },
              {
                img: "/src/images/3VC22IS046_PANCHAKSHARI_ISE.jpg",
                name: "Panchakshari",
                branch: "BRANCH: ISE",
              },
              {
                img: "/src/images/darshan.jpg",
                name: "Darshan",
                branch: "BRANCH: ISE",
              },
                {
                img: "/src/images/subbu.jpg",
                name: "Balasubramanyam",
                branch: "BRANCH: ISE",
              },
            ].map((designer, i) => (
              <div key={i} className="flex flex-col items-center text-white">
                <img
                  src={designer.img}
                  alt={designer.name}
                  className="w-[120px] h-[120px] rounded-full object-cover border-[3px] border-[#5a2d82] shadow-md transition-transform duration-300 hover:scale-110"
                />
                <div className="mt-2 text-center transition-transform duration-300 hover:scale-110 hover:underline">
                  <p className="font-bold">{designer.name}</p>
                  <p>{designer.branch}</p>
                </div>
              </div>
            ))}
          </div>
          <div class="container text-white mt-10">
            <p>© Eventure@2025  All rights reserved.</p>
        </div>
        </div>
      </footer> */}
    </div>
  );
}