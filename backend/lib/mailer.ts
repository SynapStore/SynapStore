import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// SMTP config
const host = process.env.SMTP_HOST || "smtp.gmail.com";
const port = Number(process.env.SMTP_PORT || 587);
const user = process.env.SMTP_USER!;
const pass = process.env.SMTP_PASS!;
const from = process.env.EMAIL_FROM || user;

if (!user || !pass) {
  console.warn("SMTP_USER or SMTP_PASS missing - emails will not send");
}

// Transporter
export const transporter = nodemailer.createTransport({
  host,
  port,
  secure: false, // true for 465, false for other ports
  auth: { user, pass },
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});

// A connection failure must not become an uncaught EventEmitter error.
transporter.on("error", (err) => {
  console.error("[mailer] transporter error:", err);
});

// Generic email sender. Failures are logged and rethrown so callers can decide
// whether to surface them; fire-and-forget callers must attach .catch().
export async function sendMail(options: {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  attachments?: any[];
}) {
  const { to, subject, text, html, attachments } = options;

  try {
    // Tests stub mail so SMTP is never contacted.
    if (process.env.MAIL_STUB === "1") {
      return {
        accepted: [to],
        rejected: [],
        messageId: "stub",
        envelope: { from, to },
      };
    }

    return await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
      attachments,
    });
  } catch (err) {
    console.error("[mailer] failed to send email:", err);
    throw err;
  }
}
