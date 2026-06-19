import React from "react";
import "./EventList.css";
import NavBar from "./NavBar.jsx";

function EventList() {
  const events = [
    { id: 1, name: "Event Name", poster: "Poster" },
    { id: 2, name: "Event Name", poster: "Poster" },
    { id: 3, name: "Event Name", poster: "Poster" },
    { id: 4, name: "Event Name", poster: "Poster" },
    { id: 5, name: "Event Name", poster: "Poster" },
    { id: 6, name: "Event Name", poster: "Poster" },
  ];

  return (
    <div className="event-page">
      {/* Navigation Bar */}
      <NavBar />
      {/* Back Arrow */}
      <div className="back-btn">←</div>

      {/* Filters */}
      <div className="filters">
        <label>
          Branch:
          <select>
            <option>All</option>
            <option>CSE</option>
            <option>ECE</option>
            <option>MECH</option>
          </select>
        </label>

        <label>
          Category:
          <select>
            <option>All</option>
            <option>Technical</option>
            <option>Non-Technical</option>
          </select>
        </label>
      </div>

      {/* Event Cards */}
      <div className="event-container">
        {events.map((event) => (
          <div key={event.id} className="event-card">
            <div className="poster">📷 {event.poster}</div>
            <div className="event-footer">
              <span className="event-name">{event.name}</span>
              <button className="details-btn">Details</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EventList;
