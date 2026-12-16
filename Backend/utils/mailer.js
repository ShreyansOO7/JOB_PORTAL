import nodemailer from "nodemailer";

let cachedTransporter = null;

/**
 * Returns a reusable Nodemailer transporter configured for Gmail SMTP (STARTTLS on port 587).
 * Credentials are read exclusively from Backend/.env.
 */
export const getTransporter = () => {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const { EMAIL_USER, EMAIL_PASS, SMTP_HOST, SMTP_PORT } = process.env;

  if (!EMAIL_USER || !EMAIL_PASS) {
    throw new Error("Gmail SMTP credentials (EMAIL_USER / EMAIL_PASS) are missing in Backend/.env.");
  }

  const port = Number(SMTP_PORT) || 587;

  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST || "smtp.gmail.com",
    port,
    secure: false, // STARTTLS on port 587
    requireTLS: true,
    pool: true,
    maxConnections: 5,
    auth: {
      user: EMAIL_USER.trim(),
      pass: EMAIL_PASS.trim(),
    },
  });

  return cachedTransporter;
};

/**
 * Verifies live SMTP connectivity and authentication.
 */
export const verifyMailer = async () => {
  const transporter = getTransporter();
  return transporter.verify();
};

const buildEmailTemplate = ({ heading, intro, otp, footerNote }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f5f7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background-color:#1e3a5f;padding:24px 28px;text-align:center;">
              <span style="font-size:26px;font-weight:bold;color:#ffffff;letter-spacing:0.5px;">
                Job <span style="color:#fa4f09;">Hunt</span>
              </span>
              <p style="margin:6px 0 0 0;font-size:12px;color:#cbd5e1;letter-spacing:0.4px;">
                MERN Recruitment &amp; Career Portal
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 12px 0;font-size:20px;color:#111827;">${heading}</h2>
              <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#4b5563;">
                ${intro}
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;">
                <tr>
                  <td align="center" style="background-color:#f5f3ff;border:1px dashed #6b3ac2;border-radius:10px;padding:18px 16px;">
                    <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#6b3ac2;font-weight:bold;margin-bottom:6px;">
                      One-Time Verification Code
                    </span>
                    <span style="font-size:34px;font-weight:bold;letter-spacing:10px;color:#1e3a5f;font-family:'Courier New',monospace;">
                      ${otp}
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin:16px 0 8px 0;font-size:13px;line-height:1.5;color:#374151;">
                <strong>Validity:</strong> This verification code will expire in <strong>10 minutes</strong>.
              </p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#b91c1c;background-color:#fef2f2;border-left:3px solid #dc2626;padding:10px 12px;border-radius:4px;">
                <strong>Security Notice:</strong> Never share this OTP with anyone. Job Hunt representatives will never ask for your verification code.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:16px 28px;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;color:#6b7280;">
              ${footerNote}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

/**
 * Send account verification 6-digit OTP via Gmail SMTP.
 */
export const sendOtpEmail = async (to, otp) => {
  const transporter = getTransporter();
  const mailOptions = {
    from: `"Job Hunt" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Verify Your Job Hunt Account",
    html: buildEmailTemplate({
      heading: "Welcome to Job Hunt!",
      intro:
        "Thank you for registering with Job Hunt. Please enter the six-digit verification code below to verify your email address and activate your account.",
      otp,
      footerNote: "If you did not create a Job Hunt account, you can safely ignore this email.",
    }),
  };

  return transporter.sendMail(mailOptions);
};

/**
 * Send password reset 6-digit OTP via Gmail SMTP.
 */
export const sendPasswordResetEmail = async (to, otp) => {
  const transporter = getTransporter();
  const mailOptions = {
    from: `"Job Hunt" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Reset Your Job Hunt Password",
    html: buildEmailTemplate({
      heading: "Password Reset Request",
      intro:
        "We received a request to reset your Job Hunt account password. Use the six-digit OTP below to complete your password reset.",
      otp,
      footerNote: "If you did not request a password reset, please ignore this email and keep your account secure.",
    }),
  };

  return transporter.sendMail(mailOptions);
};
