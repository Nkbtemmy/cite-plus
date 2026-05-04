import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

/**
 * Mailer — wraps nodemailer with HTML templates for CitePlus auth flows.
 *
 * SMTP is configured from environment variables. If SMTP_HOST is not set,
 * the mailer falls back to a "logger transport" that just prints the email
 * (and the magic link inside it) to the server log — useful for local dev.
 */

const SMTP_HOST   = process.env.SMTP_HOST;
const SMTP_PORT   = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_USER   = process.env.SMTP_USER;
const SMTP_PASS   = process.env.SMTP_PASS;
const SENDER_NAME = process.env.SENDER_NAME  || 'CitePlus Rwanda';
const SENDER_EMAIL = process.env.SENDER_EMAIL || SMTP_USER || 'noreply@citeplus.rw';
const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();

let transporter = null;
let isReal = false;

if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  isReal = true;
  logger.info(`Mailer ready (SMTP ${SMTP_HOST}:${SMTP_PORT})`);
} else {
  logger.warn(
    'Mailer running in DEV mode — SMTP_HOST/SMTP_USER/SMTP_PASS not set. Emails will be logged, not sent.'
  );
}

const baseLayout = ({ heading, body, ctaLabel, ctaUrl, footerNote }) => `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f5f5;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="540" cellspacing="0" cellpadding="0" border="0"
               style="max-width:540px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 6px 24px rgba(0,0,0,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#16a34a 0%,#15803d 100%);padding:28px 32px;color:#fff;">
              <div style="font-size:18px;font-weight:800;letter-spacing:-0.3px;">CitePlus Rwanda</div>
              <div style="font-size:12px;opacity:.85;margin-top:2px;">Image Rwanda · Visit Rwanda</div>
            </td>
          </tr>
          <tr>
            <td style="padding:34px 32px 8px;">
              <h1 style="font-size:22px;font-weight:800;color:#0f172a;margin:0 0 12px;letter-spacing:-0.4px;">${heading}</h1>
              <div style="font-size:15px;line-height:1.65;color:#475569;">${body}</div>
            </td>
          </tr>
          ${
            ctaUrl
              ? `<tr>
                   <td style="padding:18px 32px 24px;">
                     <a href="${ctaUrl}"
                        style="display:inline-block;background:#16a34a;color:#ffffff;
                               padding:13px 28px;border-radius:10px;font-weight:700;
                               font-size:14px;text-decoration:none;letter-spacing:0.2px;">
                       ${ctaLabel}
                     </a>
                     <div style="margin-top:14px;font-size:12px;color:#94a3b8;line-height:1.5;">
                       Or copy this link into your browser:<br />
                       <span style="color:#15803d;word-break:break-all;">${ctaUrl}</span>
                     </div>
                   </td>
                 </tr>`
              : ''
          }
          <tr>
            <td style="padding:18px 32px 28px;border-top:1px solid #f1f5f9;">
              <div style="font-size:12px;line-height:1.55;color:#94a3b8;">
                ${footerNote || ''}
                <br /><br />
                — The CitePlus team<br />
                <a href="${FRONTEND_URL}" style="color:#16a34a;text-decoration:none;">${FRONTEND_URL.replace(/^https?:\/\//, '')}</a>
              </div>
            </td>
          </tr>
        </table>
        <div style="margin-top:14px;font-size:11px;color:#94a3b8;">© ${new Date().getFullYear()} IMAGE Rwanda · CitePlus</div>
      </td>
    </tr>
  </table>
</body>
</html>`;

const stripHtml = (html) =>
  html.replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

async function sendMail({ to, subject, html, text }) {
  const plainText = text || stripHtml(html);

  if (!isReal) {
    // Dev fallback: log the email instead of sending it
    logger.info(
      `\n──────────── DEV EMAIL (would send) ────────────\n` +
      `To:      ${to}\nSubject: ${subject}\n────────────────────────────────────────────────\n` +
      `${plainText}\n────────────────────────────────────────────────\n`
    );
    return { delivered: false, dev: true };
  }

  try {
    const info = await transporter.sendMail({
      from: `"${SENDER_NAME}" <${SENDER_EMAIL}>`,
      to,
      subject,
      html,
      text: plainText,
    });
    logger.info(`Email sent to ${to} (subject: "${subject}", messageId: ${info.messageId})`);
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    logger.error(`Email send failed for ${to}`, { message: err.message });
    throw err;
  }
}

export async function sendVerificationEmail(user, token) {
  const url = `${FRONTEND_URL}/verify-email/${token}`;
  const html = baseLayout({
    heading: `Welcome, ${user.firstName}!`,
    body: `
      Thanks for joining CitePlus — your gateway to exploring Rwanda.
      <br /><br />
      To finish setting up your account, please confirm your email address by
      tapping the button below. The link is valid for <strong>24 hours</strong>.
    `,
    ctaLabel: 'Verify my email',
    ctaUrl: url,
    footerNote: `If you didn't create a CitePlus account, you can safely ignore this email.`,
  });

  return sendMail({
    to: user.email,
    subject: 'Verify your CitePlus email',
    html,
  });
}

export async function sendPasswordResetEmail(user, token) {
  const url = `${FRONTEND_URL}/reset-password/${token}`;
  const html = baseLayout({
    heading: 'Reset your password',
    body: `
      Hi ${user.firstName}, we received a request to reset the password for your
      CitePlus account.
      <br /><br />
      Tap the button below to choose a new password. This link expires in
      <strong>30 minutes</strong> for your safety.
    `,
    ctaLabel: 'Reset my password',
    ctaUrl: url,
    footerNote: `Didn't request a reset? You can safely ignore this email — your password will stay the same.`,
  });

  return sendMail({
    to: user.email,
    subject: 'Reset your CitePlus password',
    html,
  });
}

export async function sendWelcomeEmail(user) {
  const url = FRONTEND_URL;
  const html = baseLayout({
    heading: `You're in, ${user.firstName} 🌍`,
    body: `
      Your CitePlus account is verified and ready to go.
      <br /><br />
      Browse our hand-crafted itineraries — from gorilla trekking and Lake Kivu
      escapes to Kigali culture tours and coffee plantations.
    `,
    ctaLabel: 'Explore Rwanda',
    ctaUrl: `${url}/itinerary`,
  });

  return sendMail({
    to: user.email,
    subject: 'Welcome to CitePlus Rwanda',
    html,
  });
}

export const mailerStatus = () => ({ ready: isReal, sender: SENDER_EMAIL });

export default { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail, mailerStatus };
