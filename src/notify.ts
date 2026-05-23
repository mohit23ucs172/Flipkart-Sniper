// src/notify.ts

import nodemailer from "nodemailer";

interface NotifyPayload {
  contact: string;
  contactType: "email" | "whatsapp";
  livePrice: number;
  targetPrice: number;
  affiliateUrl: string;
}

import * as tls from "tls";

const emailTransport = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

export async function sendNotification(payload: NotifyPayload): Promise<void> {
  if (payload.contactType === "email") {
    await sendEmail(payload);
  } else {
    await sendWhatsApp(payload);
  }
}

async function sendEmail(payload: NotifyPayload): Promise<void> {
  const { contact, livePrice, targetPrice, affiliateUrl } = payload;

  await emailTransport.sendMail({
    from: `"Flipkart Sniper" <${process.env.SMTP_USER}>`,
    to: contact,
    subject: `🎯 Price Drop Alert! Now ₹${livePrice}`,
    html: `
      <h2>Your target price was hit!</h2>
      <p>The product you were tracking dropped to <strong>₹${livePrice}</strong>
         (your target: ₹${targetPrice}).</p>
      <p>
        <a href="${affiliateUrl}" 
           style="background:#2874f0;color:white;padding:12px 24px;
                  text-decoration:none;border-radius:4px;font-size:16px;">
          Buy Now on Flipkart →
        </a>
      </p>
      <p style="font-size:11px;color:#888;">
        This is a time-sensitive deal. Price may change.
      </p>
    `,
  });
}

async function sendWhatsApp(payload: NotifyPayload): Promise<void> {
  // Using Twilio's WhatsApp API — replace with any provider
  const { contact, livePrice, targetPrice, affiliateUrl } = payload;

  const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID!;
  const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN!;
  const FROM_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER!; // "whatsapp:+14155238886"

  const message = `🎯 *Price Drop Alert!*\n\nYour tracked product just dropped to *₹${livePrice}* (target: ₹${targetPrice}).\n\nBuy now before price changes:\n${affiliateUrl}`;

  const body = new URLSearchParams({
    From: FROM_NUMBER,
    To: `whatsapp:${contact}`,
    Body: message,
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${TWILIO_SID}:${TWILIO_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    }
  );

  if (!response.ok) {
    throw new Error(`WhatsApp send failed: ${response.statusText}`);
  }
}