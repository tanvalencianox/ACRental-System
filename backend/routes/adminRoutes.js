const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking");
const User = require("../models/user");
const Car = require("../models/Car");

// GET /api/admin/overview
router.get("/overview", async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalCars = await Car.countDocuments();

    const latestBooking = await Booking.findOne()
      .sort({ createdAt: -1 })
      .populate("userId", "name email");

    let activity = "No recent activity";

    if (latestBooking) {
      const carName = latestBooking.carName || "a car";
      const userName =
        latestBooking.userId?.name ||
        latestBooking.userId?.email ||
        "a user";

      activity = `Latest booking: ${carName} by ${userName}`;
    }

    res.json({
      totalBookings,
      totalUsers,
      totalCars,
      activity,
    });
  } catch (err) {
    console.error("Overview error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;