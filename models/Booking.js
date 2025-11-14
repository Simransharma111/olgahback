import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
  customerName: String,
  email: String,
  phone: String,
  checkIn: Date,
  checkOut: Date,
  guests: Number,
  status: { type: String, default: "pending" },
  bookingId: String
});

export const Booking = mongoose.model("Booking", bookingSchema);
