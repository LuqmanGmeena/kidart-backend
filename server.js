import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Pesapal Keys (zitoke kwa account yako)
const consumerKey = "Gq2O01OQoP54aT+NS+hZc8Q2e5oVAjzu";
const consumerSecret = "Tnq5C8fOl2gik4bDIhnYVhJqBmA=";

// Endpoint ya kupokea request kutoka frontend
app.post("/api/pay", async (req, res) => {
  try {
    const { amount, phone, userId, description } = req.body;

    // STEP 1: pata OAuth token kutoka Pesapal
    const tokenRes = await fetch("https://pay.pesapal.com/v3/api/Auth/RequestToken", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consumer_key: consumerKey,
        consumer_secret: consumerSecret,
      }),
    });
    const tokenData = await tokenRes.json();
    const token = tokenData.token;

    // STEP 2: Create order (pesapal API)
    const orderRes = await fetch("https://pay.pesapal.com/v3/api/Transactions/SubmitOrderRequest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: userId,
        currency: "TZS",
        amount,
        description,
        callback_url: "https://kid-art-studio.web.app/payment-success", 
        notification_id: "YOUR-NOTIFICATION-ID", // hii ni IPN id kutoka pesapal
        billing_address: {
          phone_number: phone,
          email_address: "user@example.com",
          country_code: "TZ",
          first_name: "KidArt",
          last_name: "User",
        },
      }),
    });

    const orderData = await orderRes.json();

    return res.json(orderData);
  } catch (err) {
    console.error("Payment error:", err);
    return res.status(500).json({ error: "Payment failed" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
