import express from "express";
import crypto from "crypto";
import axios from "axios";

const router = express.Router();

const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;
const SALT_KEY = process.env.PHONEPE_SALT_KEY;
const SALT_INDEX = process.env.PHONEPE_SALT_INDEX;
const PHONEPE_URL = process.env.PHONEPE_BASE_URL;

// ------------------------
// CREATE ORDER
// ------------------------
router.post("/create-order", async (req, res) => {
  try {
    const { amount, roomId, userEmail } = req.body;

    const merchantTransactionId = "TXN" + Date.now();

    const payload = {
      merchantId: MERCHANT_ID,
      merchantTransactionId,
      merchantUserId: userEmail || "guest_user",
      amount: amount * 100, // convert to paisa
      redirectUrl: `${process.env.FRONTEND_URL}/payment-success?txnId=${merchantTransactionId}`,
      redirectMode: "POST",
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const payloadString = JSON.stringify(payload);
    const base64Payload = Buffer.from(payloadString).toString("base64");

    const checksum = crypto
      .createHash("sha256")
      .update(base64Payload + "/pg/v1/pay" + SALT_KEY)
      .digest("hex") + "###" + SALT_INDEX;

    const response = await axios.post(
      `${PHONEPE_URL}/pg/v1/pay`,
      { request: base64Payload },
      {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": checksum,
          "X-MERCHANT-ID": MERCHANT_ID,
        },
      }
    );

    return res.json({
      success: true,
      redirectUrl: response.data.data.instrumentResponse.redirectInfo.url,
    });

  } catch (error) {
    console.log("PhonePe Error:", error?.response?.data || error.message);
    res.status(500).json({ success: false, message: "Payment error" });
  }
});


export default router;
