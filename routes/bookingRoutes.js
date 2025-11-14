import express from "express";
import { Booking } from "../models/Booking.js";
import Room from "../models/Room.js";

const router = express.Router();

// Check availability
router.post("/check-availability", async (req, res) => {
  const { roomId, checkIn, checkOut } = req.body;

  const bookings = await Booking.find({
    roomId,
    status: "confirmed",
    $or: [
      { checkIn: { $lte: new Date(checkOut) }, checkOut: { $gte: new Date(checkIn) } }
    ]
  });

  const room = await Room.findById(roomId);
  const availableRooms = room.totalRooms - bookings.length;

  res.json({ available: availableRooms > 0, availableRooms });
});

// Create booking
router.post("/create", async (req, res) => {
  const bookingId = Date.now().toString(); // simple unique ID
  const newBooking = await Booking.create({ ...req.body, bookingId });
  res.json({ success: true, bookingId: newBooking.bookingId });
});

export default router;
