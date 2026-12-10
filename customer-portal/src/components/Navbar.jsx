import React from "react";
import { Plane } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="brand">
        <Plane size={24} /> <span>AEROVISTA AIRLINES</span>
      </div>
      <div className="nav-links">
        <a href="#book">Book Flights</a>
        <a href="#manage">Manage Booking</a>
        <a href="#status">Flight Status</a>
        <a href="#loyalty">SkyClub</a>
      </div>
    </nav>
  );
}
