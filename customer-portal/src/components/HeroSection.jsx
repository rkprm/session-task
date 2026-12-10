import React from "react";

export default function HeroSection({ passengerContext, setPassengerContext, onManageTrip }) {
  return (
    <header className="hero">
      <div className="hero-content">
        <h1>Fly Beyond Expectations</h1>
        <p>
          Manage your upcoming journeys, track real-time flight updates, or connect instantly
          with our 24/7 global travel concierge.
        </p>

        <div className="booking-card">
          <input type="text" defaultValue="DEL - New Delhi" placeholder="Origin" />
          <input type="text" defaultValue="LHR - London Heathrow" placeholder="Destination" />
          <input
            type="text"
            value={passengerContext.BookingPNR}
            onChange={(e) =>
              setPassengerContext({ ...passengerContext, BookingPNR: e.target.value })
            }
            placeholder="Booking PNR"
          />
          <button onClick={onManageTrip}>Manage Trip</button>
        </div>
      </div>
    </header>
  );
}
