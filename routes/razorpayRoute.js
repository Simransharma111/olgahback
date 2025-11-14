// routes/razorpayRoute.js
import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { Booking } from "../models/Booking.js";

const router = express.Router();

// Create Razorpay instance safely
function getRazorpayInstance() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) return null;

  // ❌ REMOVE ALL LOGS THAT SHOW KEYS
  // Do not log secrets or even masked versions.

  return new Razorpay({
    key_id,
    key_secret,
  });
}

// ==============================
// CREATE ORDER
// ==============================
router.post("/create-order", async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      return res.status(500).json({
        success: false,
        message: "Razorpay keys missing on server",
      });
    }

    const { amount, roomId } = req.body;

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}_${roomId}`,
    };

    const order = await razorpay.orders.create(options);

    return res.json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID, // frontend needs ONLY key_id
    });
  } catch (error) {
    console.error("create-order error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Order creation failed",
    });
  }
});

// ==============================
// VERIFY PAYMENT
// ==============================
router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingData } = req.body;

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Razorpay secret missing on server",
      });
    }

    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSign = crypto
      .createHmac("sha256", secret)
      .update(sign)
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    // Save booking
    const booking = new Booking(bookingData);
    const saved = await booking.save();

    return res.json({
      success: true,
      message: "Payment verified",
      bookingId: saved._id,
    });
  } catch (error) {
    console.error("verify error:", error.message);
    return res.status(500).json({ success: false });
  }
});

export default router;
