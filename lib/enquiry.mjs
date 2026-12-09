// Pure logic for the contact form -> HubSpot enquiry. No network calls here,
// so it can be unit tested; api/enquiry.mjs does the HTTP.

export const SERVICES = [
  'Bookkeeping & BAS',
  'Payroll',
  'CFO & cash flow',
  'Accounts receivable & payable',
  'Tax returns',
  'Xero training',
  'Something else',
];

// Where an enquiry came from (hidden field on landing pages). Unknown values are ignored.
export const SOURCES = { ebs: 'EBS Summit' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_FILL_MS = 3000; // a human can't fill the form faster than this

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Returns { spam: true } for bot submissions (the caller replies "ok" without
// doing anything, so bots learn nothing), { errors } for bad input, or { data }.
export function validateEnquiry(body, now = Date.now()) {
  if (!body || typeof body !== 'object') return { errors: { form: 'Invalid request.' } };

  // Honeypot: hidden from people, filled in by bots.
  if (clean(body.website, 200)) return { spam: true };
  const started = Number(body.started);
  if (Number.isFinite(started) && started > 0 && now - started < MIN_FILL_MS) return { spam: true };

  const data = {
    firstname: clean(body.firstname, 100),
    lastname: clean(body.lastname, 100),
    email: clean(body.email, 254).toLowerCase(),
    phone: clean(body.phone, 40),
    company: clean(body.company, 200),
    service: clean(body.service, 100),
    message: clean(body.message, 5000),
    source: SOURCES[clean(body.source, 40)] || '',
  };

  const errors = {};
  if (!data.firstname) errors.firstname = 'Please enter your first name.';
  if (!EMAIL_RE.test(data.email)) errors.email = 'Please enter a valid email address.';
  if (data.service && !SERVICES.includes(data.service)) errors.service = 'Please pick a service from the list.';
  if (!data.message) errors.message = 'Please tell us a little about what you need.';
  return Object.keys(errors).length ? { errors } : { data };
}

export function contactProperties(d, ownerId) {
  const props = { email: d.email, firstname: d.firstname, lifecyclestage: 'lead' };
  if (ownerId) props.hubspot_owner_id = ownerId;
  if (d.lastname) props.lastname = d.lastname;
  if (d.phone) props.phone = d.phone;
  if (d.company) props.company = d.company;
  return props;
}

export function dealProperties(d, pipeline, stage, ownerId) {
  const who = d.company || [d.firstname, d.lastname].filter(Boolean).join(' ');
  const props = {
    dealname: `YFD website enquiry${d.source ? ` (${d.source})` : ''} - ${who}`,
    pipeline,
    dealstage: stage,
    description: noteBody(d),
  };
  if (ownerId) props.hubspot_owner_id = ownerId;
  return props;
}

export function noteBody(d) {
  const lines = ['Website enquiry (yourfinancedept.com.au)'];
  if (d.source) lines.push(`Source: ${d.source}`);
  if (d.service) lines.push(`Interested in: ${d.service}`);
  if (d.phone) lines.push(`Phone: ${d.phone}`);
  if (d.company) lines.push(`Company: ${d.company}`);
  lines.push('', d.message);
  return lines.join('\n');
}

// HubSpot answers a duplicate contact create with 409 and
// "Contact already exists. Existing ID: 12345".
export function existingContactId(message) {
  const m = /Existing ID:\s*(\d+)/.exec(message || '');
  return m ? m[1] : null;
}
