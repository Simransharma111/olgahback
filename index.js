import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import roomsRoutes from "./routes/roomRoutes.js";
import bookingsRoutes from "./routes/bookingRoutes.js";
import razorpayRoute from "./routes/razorpayRoute.js";
import cors from "cors";

dotenv.config(); // MUST be before everything

const app = express();
app.use(
  cors({
    origin: "*",          // allow all origins
    methods: "GET,POST,PUT,DELETE",
    allowedHeaders: "Content-Type, Authorization",
  })
);

app.use(express.json());

// Debug Razorpay keys
console.log("RAZORPAY_KEY_ID:", process.env.RAZORPAY_KEY_ID);
console.log("RAZORPAY_KEY_SECRET:", process.env.RAZORPAY_KEY_SECRET ? "Loaded" : "Missing");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

app.use("/api/rooms", roomsRoutes);
app.use("/api/bookings", bookingsRoutes);

app.use("/api/razorpay", razorpayRoute);

app.listen(process.env.PORT, () => 
  console.log(`Server running on ${process.env.PORT}`)
);
