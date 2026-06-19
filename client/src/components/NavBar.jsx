import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import logo from "../assets/Rlogo.jpg";

function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const handleNavigation = (path) => {
    navigate(path);
    closeMenu();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const simplePages = ["/", "/login", "/signup"];
  const isSimpleNav = simplePages.includes(location.pathname);

  // 🔹 User info
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const isLoggedIn = !!token;
  const isStudent = role === "student";

  // 🔹 Sidebar should only appear when logged in and not on simple pages
  const showSidebar = !isSimpleNav && isLoggedIn;

  return (
    <>
      {/* 🔝 Top Navbar */}
      <header
        className="w-full flex items-center justify-between fixed top-0 left-0 shadow-md z-50"
        style={{
          backgroundColor: "rgb(90,45,130)",
          padding: "15px 25px",
          color: "white",
        }}
      >
        <div className="flex items-center space-x-3">
          <img
            src={logo}
            alt="Eventure Logo"
            className="w-10 h-10 object-cover rounded-full"
          />
          <h1 className="text-white text-xl font-bold">Eventure</h1>
        </div>

        {/* ☰ Hamburger (only if logged in and not simple page) */}
        {showSidebar && (
          <button
            onClick={toggleMenu}
            className="flex flex-col space-y-1.5 cursor-pointer"
            aria-label="Menu"
          >
            <span className="w-6 h-0.5 bg-white"></span>
            <span className="w-6 h-0.5 bg-white"></span>
            <span className="w-6 h-0.5 bg-white"></span>
          </button>
        )}
      </header>

      {/* 📂 Sidebar */}
      {showSidebar && (
        <>
          <div
            className={`fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ${
              isMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-800">Menu</h3>
              <button
                onClick={closeMenu}
                className="text-gray-600 hover:text-gray-800 text-xl"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <nav className="flex flex-col p-4">
              {/* 🏠 Home */}
              <button
                onClick={() => handleNavigation("/")}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
              >
                <i className="fas fa-home w-5"></i>
                <span>HOME</span>
              </button>
              <button
                onClick={() => handleNavigation("/eventparticipants")}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
              >
                <i className="fas fa-home w-5"></i>
                <span>REGISTERED EVENTS</span>
              </button>
              <button
                onClick={() => handleNavigation("/my-certificates")}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
              >
                <i className="fas fa-home w-5"></i>
                <span>MY CERTIFICATES</span>
              </button>
              {/* 🎟 Conditional link */}
              {/* Admin/Coordinator view */}
{!isStudent && (
  <>
    <Link
      to="/postevent"
      className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
    >
      <i className="fas fa-plus-circle w-5"></i>
      <span>POST EVENT</span>
    </Link>

    <Link
      to="/index"
      className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
    >
      <i className="fas fa-calendar-alt w-5"></i>
      <span>EVENT LIST</span>
    </Link>
  </>
)}

              {/* 🚪 Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-colors text-left"
              >
                <i className="fas fa-sign-out-alt w-5"></i>
                <span>LOGOUT</span>
              </button>
            </nav>
          </div>

          {/* Dim background overlay */}
          {isMenuOpen && (
            <div
              onClick={closeMenu}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
            ></div>
          )}
        </>
      )}
    </>
  );
}

export default NavBar;