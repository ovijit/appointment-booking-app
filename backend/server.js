require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Booking App Backend Running");
});

app.get("/services", (req, res) => {
  const services = [
    { id: 1, name: "Doctor Consultation", price: 500 },
    { id: 2, name: "Dental Checkup", price: 800 },
    { id: 3, name: "Fitness Training", price: 1000 },
    { id: 4, name: "Business Consultation", price: 1500 },
  ];

  res.json(services);
});

app.post("/bookings", (req, res) => {
  const { name, phone, service, date, time } = req.body;

  if (!name || !phone || !service || !date || !time) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const sql = `
    INSERT INTO bookings (name, phone, service, date, time)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [name, phone, service, date, time], function (err) {
    if (err) {
      return res.status(500).json({ message: "Failed to create booking" });
    }

    res.json({
      message: "Booking created successfully",
      bookingId: this.lastID,
    });
  });
});

app.get("/bookings", (req, res) => {
  db.all("SELECT * FROM bookings ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Failed to fetch bookings" });
    }

    res.json(rows);
  });
});

app.patch("/bookings/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  db.run(
    "UPDATE bookings SET status = ? WHERE id = ?",
    [status, id],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Failed to update booking" });
      }

      res.json({ message: "Booking status updated" });
    }
  );
});

app.delete("/bookings/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM bookings WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ message: "Failed to delete booking" });
    }

    res.json({ message: "Booking deleted" });
  });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});