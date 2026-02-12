const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Booking = require("../models/Booking");

// POST /api/bookings
router.post("/", async (req, res) => {
  try {
    const {
      userId,
      carId,
      carName,
      startDate,
      endDate,
      pricePerDay,
      name,
      contact,
      pickupLocation,
      dropoffLocation,
      payment,
      rentalType,
    } = req.body;

    console.log("Incoming booking request:", req.body);

    if (!carName || !startDate || !endDate || !pricePerDay || !name || !contact) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const validUser = userId && mongoose.Types.ObjectId.isValid(userId) ? userId : null;
    const validCar = carId && mongoose.Types.ObjectId.isValid(carId) ? carId : undefined;

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }
    if (end < start) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    const dayCount = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = dayCount * Number(pricePerDay);

    const newBooking = new Booking({
      userId: validUser,
      carId: validCar,
      carName,
      startDate: start,
      endDate: end,
      pickupLocation,
      dropoffLocation,
      payment,
      rentalType,
      contact,
      name,
      totalPrice,
    });

    const savedBooking = await newBooking.save();

    return res.status(201).json({
      message: "Booking successful",
      booking: savedBooking,
    });

  } catch (err) {
    console.error("BOOKING ROUTE ERROR:", err);
    console.log("Request body:", req.body);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/bookings
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).populate("userId", "name email");
    res.json(bookings);
  } catch (err) {
    console.error("BOOKINGS GET ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/bookings/:id
router.delete("/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking deleted successfully" });
  } catch (err) {
    console.error("DELETE BOOKING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
// PATCH /api/bookings/:id → approve booking
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (err) {
    console.error("APPROVE BOOKING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH /api/bookings/:id/return → mark as returned
router.patch("/:id/return", async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status: "Returned",
        returnedAt: new Date(),
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (err) {
    console.error("RETURN BOOKING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});