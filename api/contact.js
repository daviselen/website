// api/contact.js
import { Resend } from 'resend';
import { captureServerConversion, captureServerException } from "./posthog.js";
import { renderContactEmail } from "./contactEmail.js";
import { isKnownTopic, recipientFor } from "./contactRoutes.js";
import { CONTACT_EMAIL } from "../src/data/site.js";

// Built per request, not at load: `new Resend(undefined)` throws, and at module
// scope that crashes the function before the handler's try/catch can report it.
// Deploys without the key (previews, local) get a clear 503 instead.
function getResend() {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAX_NAME_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;

// Best-effort only: this Map lives in the function instance's memory, which
// a serverless platform can spin up fresh per request/region at any time —
// it will not catch every abuser across instances. It's still a real gate
// against the common case (one instance getting hammered), and costs
// nothing to add; a real fix needs a shared store (Redis/KV) if this
// endpoint ever sees abuse this doesn't stop.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const requestLog = new Map();

function isRateLimited(key) {
  const now = Date.now();
  const timestamps = (requestLog.get(key) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );

  timestamps.push(now);
  requestLog.set(key, timestamps);

  return timestamps.length > RATE_LIMIT_MAX_REQUESTS;
}

async function handleContact(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const resend = getResend();
  if (!resend) {
    // `preview` lets the form say why, on deploys where that's useful. Only
    // true off production, so the live site never explains its config.
    const preview = process.env.VERCEL_ENV === 'preview';
    await captureServerException(
      new Error('Contact form unavailable: RESEND_API_KEY is not set'),
    );
    return res
      .status(503)
      .json({ error: 'Email is not configured', code: 'not_configured', preview });
  }

  const clientIp =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const { name, email, message, topic, distinctId } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  if (name.length > MAX_NAME_LENGTH || message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ error: 'Field too long' });
  }

  // Strips any CR/LF a submitter put in the name field before it reaches
  // the email subject — defensive hardening against header/content
  // injection even though Resend's JSON API isn't raw SMTP.
  const safeName = name.replace(/[\r\n]+/g, ' ').trim();

  const knownTopic = isKnownTopic(topic) ? topic : null;

  // 1. Send Email Notification. The shared inbox sees every message: CC'd
  // when a topic routes elsewhere, and the recipient already otherwise.
  const to = recipientFor(knownTopic);
  const { error } = await resend.emails.send({
    from: 'Davis Elen <website@mail.daviselen.com>',
    to,
    cc: to === CONTACT_EMAIL ? undefined : CONTACT_EMAIL,
    subject: `New Inquiry${knownTopic ? ` (${knownTopic})` : ''} from ${safeName}`,
    replyTo: email,
    html: renderContactEmail({ name: safeName, email, topic: knownTopic, message }),
    text: `Name: ${safeName}\nEmail: ${email}\nTopic: ${knownTopic ?? 'Not specified'}\n\nMessage:\n${message}`,
  });

  // The SDK returns errors instead of throwing; surface them to the catch.
  if (error) throw new Error(`Resend: ${error.message}`);

  await captureServerConversion(distinctId, knownTopic);

  return res.status(200).json({ success: true });
}

export default async function handler(req, res) {
  try {
    return await handleContact(req, res);
  } catch (error) {
    console.error('Contact form submission failed:', error);
    await captureServerException(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}