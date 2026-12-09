import { CONTACT_EMAIL, CONTACT_TOPICS } from '../src/data/site.js';

// The topic names themselves live in src/data/site.js, shared with the Contact
// form's subject list. A topic with no entry here goes to the shared inbox.
const TOPIC_RECIPIENTS = {
  'New Business Inquiry': 'newbiz@daviselen.com',
  'Public Relations': 'communications@daviselen.com',
  'Media Planning & Buying': 'mediaplanning@daviselen.com',
  'Media Billing': 'mediabilling@daviselen.com',
  'Social Media & UGC': 'socialmedia@daviselen.com',
  'Careers': 'careers@daviselen.com',
};
const DEFAULT_RECIPIENT = CONTACT_EMAIL;

export const isKnownTopic = (topic) => CONTACT_TOPICS.includes(topic);

// Only real production traffic reaches the department inboxes; local and
// preview deploys all land in the shared inbox. Unknown topics (including the
// combobox's free-text option) also go to the shared inbox.
export function recipientFor(topic, vercelEnv = process.env.VERCEL_ENV) {
  if (vercelEnv !== 'production' || !isKnownTopic(topic)) return DEFAULT_RECIPIENT;
  return Object.hasOwn(TOPIC_RECIPIENTS, topic) ? TOPIC_RECIPIENTS[topic] : DEFAULT_RECIPIENT;
}
