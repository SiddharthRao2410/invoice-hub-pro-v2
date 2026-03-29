import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();

app.use(cors());
app.use(express.json());

app.post("/process-invoice", async (req, res) => {
  try {
    const { invoice_id, file_path, user_id } = req.body;

    console.log("🟡 Received request from frontend");
    console.log("Invoice ID:", invoice_id);
    console.log("File Path:", file_path);
    console.log("User ID:", user_id);

    console.log("🟡 Calling n8n webhook...");

    const response = await fetch(
      "http://localhost:5678/webhook-test/process-invoice",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          invoice_id,
          file_path,
          user_id,
        }),
      }
    );

    console.log("🟢 n8n status:", response.status);

    // For test webhook, do NOT force JSON parsing
    const text = await response.text();

    console.log("🟢 n8n response:", text);

    res.json({
      success: true,
      message: "Webhook triggered successfully",
    });

  } catch (error) {
    console.error("🔴 Backend error:", error);
    res.status(500).json({ error: "Failed to trigger AI processing" });
  }
});

app.listen(3001, () => {
  console.log("🚀 Backend running on http://localhost:3001");
});