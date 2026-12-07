import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail(
  to: string,
  name: string,
  token: string,
  origin?: string
) {
  const baseUrl =
    origin || process.env.APP_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "Verify your email address",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="margin-bottom: 12px;">Verify your email address</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering. Please click the button below to verify your email address. After verification, an administrator will review and approve your account.</p>
        <p style="margin: 24px 0;">
          <a href="${verifyUrl}" style="background: #18181b; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; display: inline-block;">
            Verify Email
          </a>
        </p>
        <p style="font-size: 12px; color: #71717a;">If the button doesn't work, copy and paste this link into your browser:<br />${verifyUrl}</p>
      </div>
    `,
  });
}
