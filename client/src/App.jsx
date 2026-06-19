// App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Auth/Login";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Signup from "./pages/Auth/Signup";
import PostEvent from "./pages/Coordinator/PostEvent";
import ParticipantList from "./pages/Admin/ParticipantList.jsx";
import EventListings from "./pages/Student/EventListings.jsx";
import InsertCoordinator from "./pages/Admin/InsertCoordinator.jsx";
import AddResults from "./pages/Coordinator/Results/AddResults.jsx";
import WinnersForm from "./pages/Coordinator/Results/WinnersForm.jsx";
import EventView from "./pages/Student/EventView.jsx";
import CoordinatorList from "./pages/Admin/CoordinatorsList.jsx";
import AddBranchForm from "./pages/Admin/AddBranchForm.jsx";
import EventParticipants from "./pages/Student/EventParticipants.jsx";
import EventRegister from "./pages/Student/EventRegister.jsx";
import Admin from "./pages/Admin/Admin.jsx";
import { useEffect } from "react";

function App() {
   useEffect(() => {
    document.title = "Eventure";
  }, []);
  return (
    <Router>
      <div className="min-h-screen w-screen bg-gradient-to-b from-[#9a56d6] via-[#d19ad6] to-[#d9a679] flex flex-col">
        {/* ✅ Navbar at the top */}
        <NavBar />

        {/* ✅ Page routes */}
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} /> 
            <Route path="/postevent" element={<PostEvent/>} />
            <Route path="/participants/:id" element={<ParticipantList/>} />
            <Route path="/events" element={<EventListings/>} />
            <Route path="/newcoordinator" element={<InsertCoordinator/>} />
            <Route path="/results/:eventid" element={<AddResults/>} />
            <Route path="/results/:eventid/form" element={<WinnersForm/>} />
            <Route path="/events/:id" element={<EventView/>} />
            <Route path="/coordinators" element={<CoordinatorList/>} />
            <Route path="/branches" element={<AddBranchForm/>} />
            <Route path="/eventparticipants" element={<EventParticipants/>} />
            <Route path="/events/:id/register" element={<EventRegister/>} />
            <Route path="/index" element={<Admin/>} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
