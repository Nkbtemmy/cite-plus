import logger from '../utils/logger.js';

/**
 * SMS utility — wraps Africa's Talking REST API.
 *
 * Configured from environment variables. If credentials are missing, the
 * utility falls back to a "logger transport" that just prints the message
 * to the server log — matching the mailer's dev-mode behaviour.
 *
 * Env vars:
 *   AT_API_KEY       — Africa's Talking API key
 *   AT_USERNAME      — Africa's Talking username ("sandbox" for the sandbox)
 *   AT_SENDER_ID     — Optional sender ID or short code (e.g. "CITEPLUS")
 *   AT_ENVIRONMENT   — "sandbox" | "production" (default: "sandbox")
 */

const AT_API_KEY     = process.env.AT_API_KEY;
const AT_USERNAME    = process.env.AT_USERNAME;
const AT_SENDER_ID   = process.env.AT_SENDER_ID || undefined;
const AT_ENVIRONMENT = (process.env.AT_ENVIRONMENT || 'sandbox').toLowerCase();

const AT_BASE_URL = AT_ENVIRONMENT === 'production'
  ? 'https://api.africastalking.com'
  : 'https://api.sandbox.africastalking.com';

const isReal = Boolean(AT_API_KEY && AT_USERNAME);

if (isReal) {
  logger.info(`SMS ready (Africa's Talking ${AT_ENVIRONMENT}, user=${AT_USERNAME})`);
} else {
  logger.warn(
    "SMS running in DEV mode — AT_API_KEY/AT_USERNAME not set. SMS will be logged, not sent."
  );
}

// Africa's Talking expects E.164 phone numbers like "+250788123456".
// We don't try to guess country code; the caller is responsible for that.
function looksLikeE164(phone) {
  return typeof phone === 'string' && /^\+[1-9]\d{6,14}$/.test(phone.trim());
}

/**
 * Send an SMS. Returns { delivered, dev, providerResponse? } — never throws
 * for transport errors so the caller can decide whether a failed SMS should
 * block the user flow (typically: no, the OTP is still saved in the DB).
 */
export async function sendSms({ to, message }) {
  if (!to || !message?.trim()) {
    throw new Error('sendSms requires { to, message }.');
  }

  if (!isReal) {
    logger.info(
      `\n──────────── DEV SMS (would send) ────────────\n` +
      `To:      ${to}\n` +
      `Message: ${message}\n` +
      `─────────────────────────────────────────────`
    );
    return { delivered: false, dev: true };
  }

  if (!looksLikeE164(to)) {
    logger.warn(`SMS recipient is not in E.164 form ("${to}") — Africa's Talking may reject it.`);
  }

  const body = new URLSearchParams({
    username: AT_USERNAME,
    to,
    message,
  });
  if (AT_SENDER_ID) body.append('from', AT_SENDER_ID);

  try {
    const res = await fetch(`${AT_BASE_URL}/version1/messaging`, {
      method: 'POST',
      headers: {
        apiKey: AT_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body,
    });
    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      logger.error('SMS send failed (HTTP)', { status: res.status, body: json });
      return { delivered: false, dev: false, providerResponse: json, status: res.status };
    }

    const recipients = json?.SMSMessageData?.Recipients || [];
    const ok = recipients.length > 0 && recipients.every(r => r.status === 'Success' || r.statusCode === 101);
    if (!ok) {
      logger.warn('SMS send reported non-success per-recipient status', { json });
    } else {
      logger.info(`SMS sent to ${to} (cost: ${recipients[0]?.cost ?? 'n/a'})`);
    }
    return { delivered: ok, dev: false, providerResponse: json };
  } catch (err) {
    logger.error(`SMS send threw for ${to}`, { message: err.message });
    return { delivered: false, dev: false, error: err.message };
  }
}

export async function sendPhoneOtpSms(phone, code) {
  // Keep the wording short — many SMS gateways still segment at 160 chars.
  const message = `Your CitePlus verification code is ${code}. It expires in 10 minutes. Do not share this code with anyone.`;
  return sendSms({ to: phone, message });
}

export const smsStatus = () => ({ ready: isReal, environment: AT_ENVIRONMENT });

export default { sendSms, sendPhoneOtpSms, smsStatus };
