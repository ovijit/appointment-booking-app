import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    service: "",
    date: "",
    time: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchServices();
    fetchBookings();
  }, []);

  async function fetchServices() {
    const res = await fetch("http://localhost:5001/services");
    const data = await res.json();
    setServices(data);
  }

  async function fetchBookings() {
    const res = await fetch("http://localhost:5001/bookings");
    const data = await res.json();
    setBookings(data);
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const res = await fetch("http://localhost:5001/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage("Booking created successfully");

      setForm({
        name: "",
        phone: "",
        service: "",
        date: "",
        time: "",
      });

      fetchBookings();
    } else {
      setMessage(data.message);
    }
  }

  async function updateStatus(id, status) {
    await fetch(`http://localhost:5001/bookings/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    fetchBookings();
  }

  async function deleteBooking(id) {
    await fetch(`http://localhost:5001/bookings/${id}`, {
      method: "DELETE",
    });

    fetchBookings();
  }

  return (
    <div className="page">
      <h1>Appointment Booking App</h1>
      <p className="subtitle">Book services and manage appointments</p>

      <div className="container">
        <form onSubmit={handleSubmit} className="card">
          <h2>Book Appointment</h2>

          <input
            type="text"
            name="name"
            placeholder="Your name"
            value={form.name}
            onChange={handleChange}
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone number"
            value={form.phone}
            onChange={handleChange}
          />

          <select name="service" value={form.service} onChange={handleChange}>
            <option value="">Select service</option>

            {services.map((service) => (
              <option key={service.id} value={service.name}>
                {service.name} - ₹{service.price}
              </option>
            ))}
          </select>

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
          />

          <input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
          />

          <button type="submit">Book Now</button>

          {message && <p className="message">{message}</p>}
        </form>

        <div className="card">
          <h2>All Bookings</h2>

          {bookings.length === 0 ? (
            <p>No bookings yet.</p>
          ) : (
            bookings.map((booking) => (
              <div key={booking.id} className="booking">
                <h3>{booking.name}</h3>
                <p>Phone: {booking.phone}</p>
                <p>Service: {booking.service}</p>
                <p>
                  Date: {booking.date} at {booking.time}
                </p>
                <p>Status: {booking.status}</p>

                <div className="actions">
                  <button onClick={() => updateStatus(booking.id, "confirmed")}>
                    Confirm
                  </button>

                  <button onClick={() => updateStatus(booking.id, "cancelled")}>
                    Cancel
                  </button>

                  <button onClick={() => deleteBooking(booking.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;