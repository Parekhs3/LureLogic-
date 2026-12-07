const assets = {};
const modules = [
  {
    id: 'suspicious-email', title: 'Spotting suspicious emails', category: 'Email literacy', minutes: 5,
    description: 'Recognize pressure, unexpected attachments, and requests for sensitive information.',
    lesson: 'Read the full sender address. Display names are easy to imitate. An unexpected request to reset a password or share a code deserves a separate check.\n\nPause when a message threatens a deadline or asks you to keep the request private. If you know the organization, open a saved bookmark or its official app and verify the request there.',
    example: 'A message claims your mailbox will close today unless you verify your password. Open your mail provider directly and check your account notices.',
  },
  {
    id: 'website-addresses', title: 'Reading website addresses', category: 'Link literacy', minutes: 4,
    description: 'Read the host name and spot misleading website addresses before visiting.',
    lesson: 'Find the host name before the first slash after the scheme. In portal.example.org, example.org is the parent domain. A familiar name inside a different domain or elsewhere in the link gives you little evidence about who owns it.\n\nHTTPS encrypts the connection to the site you reached. Check the actual address and use a known route to any account page.',
    example: 'A message displays “Member Portal” but the visible address is https://portal.example.test. The host belongs to example.test. Check your saved bookmark for the correct portal.',
  },
  {
    id: 'responding-safely', title: 'Responding to a suspicious message', category: 'Incident awareness', minutes: 6,
    description: 'Choose a safe next step and document a suspicious message for review.',
    lesson: 'Pause before replying or opening an attachment. Confirm unexpected requests through a known contact method or report the message through your organization’s reporting process.\n\nInclude the channel, what the message claimed, and what it asked you to do. Remove passwords, codes, personal identifiers, and account numbers before submitting a class report.',
    example: 'You receive an unexpected text asking for a delivery fee. Open the delivery company’s official app to check your package, and describe the request in a report without copying personal details.',
  },
];

const question = (prompt, choices, correct, explanation) => ({ prompt, choices, correct, explanation });

const quizzes = [
  {
    id: 'email-basics', moduleId: 'suspicious-email', title: 'Suspicious email check',
    questions: [
      question('How should you verify an unexpected password reset request?', ['Reply to the sender', 'Use the account’s official app or known website', 'Forward the message to friends', 'Click the message link first'], 1, 'Going directly to the official service gives you an independent way to verify the request.'),
      question('Which detail deserves a closer look?', ['A familiar greeting', 'A plain text message', 'An unexpected attachment that promises a refund', 'A message you requested'], 2, 'Unexpected attachments and financial promises deserve verification before opening.'),
      question('What should you check behind a familiar sender display name?', ['The full sender address', 'The email font', 'The signature color', 'The time of day'], 0, 'A display name can be imitated. The full address provides more information about the sender.'),
      question('Someone asks for a sign-in verification code by email. What should you do?', ['Send only part of the code', 'Share the code by text instead', 'Click Reply to ask why', 'Keep it private and verify the request independently'], 3, 'A one-time code can give someone access to your account.'),
      question('What is a good first step when a message demands immediate action?', ['Pause and check through a trusted channel', 'Act before the deadline', 'Open the attachment for context', 'Add the sender to contacts'], 0, 'Slowing down gives you time to check the request before taking action.'),
    ],
  },
  {
    id: 'links-basics', moduleId: 'website-addresses', title: 'Website address check',
    questions: [
      question('Which host belongs to example.org?', ['example.org.support.test', 'support.example.org', 'support-example.test', 'example.test/example.org'], 1, 'support.example.org is a subdomain of example.org.'),
      question('What does HTTPS tell you about a site?', ['Its claims are true', 'The site has no harmful content', 'The connection to that host is encrypted', 'The sender is trustworthy'], 2, 'HTTPS describes the connection. The domain still needs to be verified.'),
      question('How should you open your account after an unexpected text?', ['Use your saved bookmark or official app', 'Use the text link', 'Copy the text to a group chat', 'Follow the shortened link for details'], 0, 'A route you already trust avoids relying on the message link.'),
    ],
  },
  {
    id: 'report-basics', moduleId: 'responding-safely', title: 'Safe response check',
    questions: [
      question('What belongs in a class report?', ['Your password', 'A verification code', 'A description of the unexpected request', 'Your account number'], 2, 'A useful report describes the message without disclosing sensitive information.'),
      question('You receive a delivery payment text you weren’t expecting. What should you check first?', ['Your package status in the official app', 'The payment form from the text', 'The sender’s attachment', 'The replies from strangers'], 0, 'The official delivery service can show whether any action is required.'),
      question('What should you save after submitting a LureLogic report?', ['Your sign-in password in the report', 'The tracking number', 'The original sender’s contact', 'A screenshot of every page'], 1, 'The tracking number helps you identify the report when checking its status.'),
    ],
  },
];

const scenarios = [
  { id: 'mailbox-warning', title: 'Unexpected mailbox warning', channel: 'Email', example: 'From: Mail Desk <help@example.test>\nSubject: Mailbox closure today\n\nYour mailbox will close today unless you confirm your password. Contact your usual support desk only after responding to this message.', answer: 'Phishing', explanation: 'The message creates urgency, asks for a password, and tries to stop you from using your normal support channel.' },
  { id: 'study-session', title: 'Study group reminder', channel: 'Text message', example: 'From: Your classmate Mina, in your existing study group chat\n\nStill on for our library study session at 4? I grabbed the table by the window. Just bring your notes!', answer: 'Legitimate', explanation: 'The message matches a conversation you recognize and the meeting you already planned. It asks for no sensitive information or new action involving a link.' },
  { id: 'delivery-fee', title: 'Unplanned delivery fee', channel: 'Text message', example: 'Parcel notice: A delivery is on hold. Pay a small release fee today to avoid a return to sender. The alert includes an unfamiliar web address.', answer: 'Phishing', explanation: 'The unexpected fee, time pressure and unfamiliar address are warning signs. Check your order through the delivery service you already use.' },
  { id: 'class-notice', title: 'Course announcement', channel: 'Course portal', example: 'In your signed-in course portal: Final project presentations begin at the usual class time. The schedule is in this week’s module.', answer: 'Legitimate', explanation: 'The notice appears inside a course portal you opened independently and fits the activity you expect.' },
];

const resources = [
  { id: 'independent-check', title: 'Verify a request independently', description: 'When a message asks you to sign in or share a code, open the organization’s app or a bookmark you already trust. Check for the same request there before responding.', link: '' },
  { id: 'ftc-phishing', title: 'Recognize and avoid phishing scams', description: 'Examples of phishing messages, ways to verify an unexpected request, and steps to take if you responded.', link: 'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams' },
  { id: 'cisa-online', title: 'Four ways to stay safe online', description: 'A cybersecurity tip sheet on recognizing phishing, using strong passwords, enabling MFA, and updating software.', link: 'https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-4-Easy-Ways-Stay-Safe-Online-Tip-Sheet.pdf' },
  { id: 'ftc-alert', title: 'Phishing scams can be hard to spot', description: 'Find out how ordinary stories about deliveries, bills, and invitations can disguise a phishing attempt.', link: 'https://consumer.ftc.gov/consumer-alerts/2024/12/phishing-scams-can-be-hard-spot' },
];

const catalog = { modules, quizzes, scenarios, resources };

const emailRules = [
  { label: 'Time pressure', detail: 'A deadline or threat can make it harder to pause and verify.', weight: 1, test: /\b(urgent|immediately|final warning|act now|within (?:\d+|a few) hours|today or|close today)\b/i },
  { label: 'Sensitive information requested', detail: 'Unexpected requests for passwords, payment details, or sign-in codes need independent verification.', weight: 2, test: /\b(?:verify|confirm|enter|share|reply with|send|provide|submit|update)\b[^.!?\n]{0,36}\b(?:password|verification code|one.time code|social security|card number|payment details|credentials)\b/i },
  { label: 'Account threat', detail: 'Threats to close, lock, or suspend an account may pressure readers into acting.', weight: 1, test: /\b(?:account|mailbox|access)\b[^.!?\n]{0,32}\b(?:suspend(?:ed)?|close(?:d)?|lock(?:ed)?|terminat(?:e|ed))\b/i },
  { label: 'Unexpected money request or offer', detail: 'Unexpected payments, prizes, or refunds should be checked with the organization independently.', weight: 2, test: /\b(gift cards?|wire transfer|release fee|claim (?:your|a) (?:prize|refund)|pay (?:a |the )?processing fee)\b/i },
  { label: 'Risky attachment wording', detail: 'Avoid unexpected files, particularly when the message asks you to enable content.', weight: 2, test: /\b(enable macros|enable content|open the (?:zip|attached executable))\b/i },
];
const shortHosts = new Set(['bit.ly', 't.co', 'tinyurl.com', 'is.gd', 'rebrand.ly', 'cutt.ly']);

function parseWebAddress(raw) {
  if (!raw || raw.length > 2048 || /[\s\\\u0000-\u001f\u007f]/u.test(raw)) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.replace(/\.$/, '');
    if (!host.includes('.') && !host.startsWith('[')) return null;
    if (!host.startsWith('[') && !host.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
    return url;
  } catch {
    return null;
  }
}

function urlFindings(url) {
  const host = url.hostname.replace(/\.$/, '');
  const indicators = [
    [Boolean(url.username || url.password), 'Misleading address prefix', 'Text before the @ sign can hide the actual destination host.', 3],
    [/^\d+(\.\d+){3}$/.test(host) || host.startsWith('['), 'Numeric destination', 'An IP address makes it harder to recognize the organization behind the page.', 2],
    [host.split('.').some(label => label.startsWith('xn--')), 'Internationalized host name', 'Some letters from different scripts look alike. Check the spelling independently.', 2],
    [shortHosts.has(host), 'Shortened address', 'The visible link hides the final destination.', 2],
    [url.protocol === 'http:', 'Unencrypted connection', 'The address explicitly uses HTTP. Avoid entering sensitive information.', 1],
    [host.split('.').length >= 5, 'Deeply nested host name', 'A long host name can make the destination easy to misread.', 1],
    [/(?:^|[.-])(?:verify|signin|secure|account|billing|reset)(?:[.-]|$)/i.test(host.split('.').slice(0, -1).join('.')), 'Account-action wording in the host', 'The host tries to look like a place to verify or access an account. Compare it with the address you know.', 2],
    [Boolean(url.port), 'Unusual port', 'An explicit nonstandard port is worth checking with the organization.', 1],
  ];
  return indicators.filter(([flag]) => flag).map(([, label, detail, weight]) => ({ label, detail, weight }));
}

function assessment(type, raw) {
  const invalid = message => fail(400, message, { value:message });
  let findings;
  if (type === 'email') {
    if (!raw.trim()) invalid('Enter the email text you want to check.');
    if ([...raw].length > 10000) invalid('Email text must be 10,000 characters or fewer.');
    findings = emailRules.filter(rule => rule.test.test(raw));
    const links = raw.match(/https?:\/\/[^\s<>"']+/gi) ?? [];
    const observed = new Map();
    for (const link of links.slice(0, 40)) {
      const url = parseWebAddress(link.replace(/[.,)]+$/, ''));
      if (!url) continue;
      for (const signal of urlFindings(url)) observed.set(signal.label, signal);
    }
    findings = [...findings, ...observed.values()];
  } else {
    const address = raw.trim();
    if (!address) invalid('Enter a website link.');
    if (address.length > 2048) invalid('The URL is too long to scan.');
    const url = parseWebAddress(address);
    if (!url) invalid('Enter a valid website address.');
    findings = urlFindings(url);
  }
  const flagged = findings.reduce((total, {weight}) => total + weight, 0) >= 2;
  return {
    label: flagged ? 'Likely phishing' : 'Likely legitimate', flagged,
    findings: findings.map(({label, detail}) => ({label, detail})),
    actions: flagged
      ? ['Pause before opening the link, replying, or sharing information.', 'Verify the message through a known website, app, or phone number.', 'Use the Reports page to document a redacted example for class review.']
      : ['Check the sender and destination independently if you have any doubts.', 'Use your official app or a saved bookmark before entering sensitive information.'],
  };
}

const challengeCases = [
  {
    id: 'campus-warning',
    channel: 'Email',
    sender: 'Campus Help Desk <notice@campus-alert.example>',
    subject: 'Your campus account closes in 20 minutes',
    message: 'We could not verify your account. Sign in using the link from this email within 20 minutes to avoid losing access.',
    answer: 'Phishing',
    reasons: [
      'A short deadline pressures you to act before verifying.',
      'An unexpected message asks you to sign in through its link.',
      'Open the campus portal through your usual bookmark to check your account.',
    ],
  },
  {
    id: 'study-reminder',
    channel: 'Group chat',
    sender: 'Mina · Your existing study group',
    subject: 'Library room for today',
    message: 'We’re still meeting at 4 in the room we booked yesterday. Bring your notes and the practice questions.',
    answer: 'Legitimate',
    reasons: [
      'The sender and chat are familiar.',
      'The message repeats plans you already made.',
      'There is no link, payment request, or request for account information.',
    ],
  },
  {
    id: 'unexpected-fee',
    channel: 'Text message',
    sender: 'Unknown number',
    subject: 'Delivery held for a release fee',
    message: 'Your parcel is being held. Pay a release fee today through the address in this message or the package will be returned.',
    answer: 'Phishing',
    reasons: [
      'The message uses an unexpected fee and a same-day deadline.',
      'The sender is an unfamiliar number.',
      'Check your delivery from the seller’s or carrier’s app you already use.',
    ],
  },
];

const databaseTables = {
  accounts: 'Learner and administrator accounts',
  sessions: 'Sign-in sessions and expiration',
  auth_limits: 'Rate limits for authentication and demo submissions',
  content: 'Published learning content and drafts',
  completions: 'Completed learning modules',
  module_section_reviews: 'Sections opened by each learner',
  attempts: 'Quiz attempts, grades, and feedback',
  practice_results: 'Signed-in practice answers',
  scan_results: 'Latest assessment per learner and scan type',
  reports: 'Submitted reports, status, and reviewer notes',
  demo_attempts: 'Fictional challenge responses',
};

const demoRetention = 24 * 60 * 60 * 1000;
const demoIdentifier = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

function presentDemoRow(row) {
  const scenario = challengeCases.find(item => item.id === row.scenario_id);
  return {
    id: 'D-' + row.id.slice(0, 8).toUpperCase(),
    scenario: scenario?.subject ?? 'Archived demo case',
    choice: row.choice,
    correct: Boolean(row.is_correct),
    createdAt: row.created_at,
  };
}

async function demoApi(db, request, action) {
  if (action === 'scenarios' && request.method === 'GET') {
    return json({ scenarios: challengeCases.map(({ answer, reasons, ...scenario }) => scenario) });
  }
  if (action !== 'entries' || !['GET', 'POST'].includes(request.method)) {
    fail(404, 'This demo action is unavailable.');
  }
  const viewer = request.headers.get('x-lurelogic-demo') ?? '';
  if (!demoIdentifier.test(viewer)) fail(400, 'Reopen the demo in your browser and try again.');
  const owner = await digest(viewer);
  const now = stamp();
  if (request.method === 'GET') {
    const cutoff = now - demoRetention;
    const [recent, total] = await Promise.all([
      rows(db, 'SELECT id, scenario_id, choice, is_correct, created_at FROM demo_attempts WHERE viewer_hash = ? AND created_at > ? ORDER BY created_at DESC, rowid DESC LIMIT 20', owner, cutoff),
      query(db, 'SELECT COUNT(*) AS count FROM demo_attempts WHERE viewer_hash = ? AND created_at > ?', owner, cutoff).first(),
    ]);
    return json({ entries:recent.map(presentDemoRow), total:total.count, checkedAt: now });
  }

  const data = await body(request);
  const scenario = challengeCases.find(item => item.id === data.scenarioId);
  if (!scenario || !classifications.includes(data.choice) || !demoIdentifier.test(str(data.id))) {
    fail(400, 'Select an answer to one of the demo cases and try again.');
  }
  if (await digest(data.id) === owner) fail(400, 'Refresh the demo and try again.');

  const existing = () => query(db, 'SELECT id, scenario_id, choice, is_correct, created_at FROM demo_attempts WHERE id = ? AND viewer_hash = ?',
    data.id, owner).first();
  let saved = await existing();
  let status = 200;
  if (!saved) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'preview';
    await rateLimit(db, 'demo-ip:' + await digest(ip), 150);
    await rateLimit(db, 'demo-viewer:' + owner, 24);
    await db.batch([
      query(db, 'DELETE FROM demo_attempts WHERE id IN (SELECT id FROM demo_attempts WHERE created_at <= ? ORDER BY created_at LIMIT 200)', now - demoRetention),
      query(db, 'INSERT INTO demo_attempts (id, viewer_hash, scenario_id, choice, is_correct, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
        data.id, owner, scenario.id, data.choice, Number(data.choice === scenario.answer), now),
    ]);
    saved = await existing();
    status = 201;
  }
  if (!saved || saved.scenario_id !== scenario.id || saved.choice !== data.choice) {
    fail(409, 'This demo entry changed. Select an answer and try again.');
  }
  return json({ entry:presentDemoRow(saved), answer:scenario.answer, reasons:scenario.reasons }, status);
}

async function liveDatabaseSummary(db) {
  const [tables, recent] = await Promise.all([
    Promise.all(Object.entries(databaseTables).map(async ([name, purpose]) => {
      const row = await query(db, 'SELECT COUNT(*) AS count FROM ' + name).first();
      return { name, purpose, count:row.count };
    })),
    rows(db, 'SELECT id, type, status, updated_at FROM reports ORDER BY updated_at DESC, id DESC LIMIT 8'),
  ]);
  return json({
    tables,
    reports: recent.map(({id, type, status, updated_at}) => ({ tracking:viewReport({id}).tracking, type, status, updatedAt:updated_at })),
    checkedAt:stamp(),
  });
}

const encoder = new TextEncoder();
const types = ['Email', 'Website', 'Text Message', 'Other'];
const reportStatuses = ['Under review', 'Reviewed'];
const classifications = ['Phishing', 'Legitimate'];
const passwordRules = [
  [p => p.length >= 12 && p.length <= 128, 'Use 12–128 characters.'],
  [p => /[A-Z]/.test(p), 'Include an uppercase letter.'],
  [p => /[a-z]/.test(p), 'Include a lowercase letter.'],
  [p => /[0-9]/.test(p), 'Include a number.'],
  [p => /[^\p{L}\p{N}\s]/u.test(p), 'Include a special character.'],
];

function fail(status, message, fields) {
  throw Object.assign(new Error(message), { status, fields });
}

function str(value) {
  return typeof value === 'string' ? value : '';
}

function required(value, label, max) {
  const cleaned = str(value).trim();
  if (!cleaned || cleaned.length > max) fail(400, label + ' is required and must be ' + max.toLocaleString('en-US') + ' characters or fewer.');
  return cleaned;
}

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const hex = bytes => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async value => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
const stamp = () => Date.now();
const day = 24 * 60 * 60 * 1000;
const validEmail = value => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

async function derive(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256));
}

function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index++) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

function query(db, sql, ...args) {
  return db.prepare(sql).bind(...args);
}

async function rows(db, sql, ...args) {
  return (await query(db, sql, ...args).all()).results;
}

async function body(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json' || !request.body) {
    fail(415, 'Send data as JSON.');
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const next = await reader.read();
    if (next.done) break;
    size += next.value.byteLength;
    if (size > 80000) {
      await reader.cancel();
      fail(413, 'This submission is too large.');
    }
    text += decoder.decode(next.value, { stream: true });
  }
  text += decoder.decode();
  let data;
  try { data = JSON.parse(text); } catch { fail(400, 'This submission could not be read.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, 'This submission could not be read.');
  return data;
}

function usesEmbeddedSession(request) {
  return request.headers.get('x-lurelogic-embed') === '1' && new URL(request.url).protocol === 'https:';
}

function sessionToken(request) {
  const pattern = usesEmbeddedSession(request)
    ? /(?:^|;\s*)lurelogic_embedded=([a-f0-9]{64})(?:;|$)/
    : /(?:^|;\s*)lurelogic_session=([a-f0-9]{64})(?:;|$)/;
  return request.headers.get('x-lurelogic-classroom-cookie')?.match(pattern)?.[1];
}

function sessionCookie(request, token, maxAge) {
  if (usesEmbeddedSession(request)) {
    return 'lurelogic_embedded=' + token + '; Path=/; HttpOnly; Max-Age=' + maxAge + '; SameSite=None; Secure; Partitioned';
  }
  const local = new Set(['localhost', '127.0.0.1', '[::1]']).has(new URL(request.url).hostname);
  return 'lurelogic_session=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (local ? '' : '; Secure');
}

async function currentAccount(db, request) {
  const token = sessionToken(request);
  if (!token) return null;
  return query(db, 'SELECT a.id, a.first, a.last, a.email, a.role FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.token_hash = ? AND s.expires_at > ? AND a.active = 1',
    await digest(token), stamp()).first();
}

function needAccount(account, role) {
  if (!account) fail(401, 'Sign in to continue.');
  if (account.role !== role) fail(403, 'This page is only available to the ' + (role === 'admin' ? 'administrator.' : 'learner role.'));
}

async function rateLimit(db, key, max) {
  const now = stamp();
  const row = await query(db, `INSERT INTO auth_limits (scope, count, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(scope) DO UPDATE SET
      count = CASE WHEN auth_limits.expires_at <= ? THEN 1 ELSE auth_limits.count + 1 END,
      expires_at = CASE WHEN auth_limits.expires_at <= ? THEN excluded.expires_at ELSE auth_limits.expires_at END
    RETURNING count`, key, now + 15 * 60 * 1000, now, now).first();
  if (row.count > max) fail(429, 'Too many attempts. Try again in 15 minutes.');
}

async function registration(db, request, env, wantsAdmin) {
  const data = await body(request);
  const ip = request.headers.get('cf-connecting-ip') ?? 'preview';
  await rateLimit(db, 'register:' + await digest(ip), 25);
  if (wantsAdmin) {
    const key = str(data.setup);
    if (!env.ADMIN_SETUP_KEY || key.length > 128 || !equal(await digest(key), await digest(env.ADMIN_SETUP_KEY))) {
      fail(403, 'Enter the administrator setup key supplied by the site owner.');
    }
    if (await query(db, "SELECT 1 FROM accounts WHERE role = 'admin'").first()) {
      fail(409, 'An administrator has already been set up. Sign in with that account.');
    }
  }

  const first = str(data.first).trim().normalize('NFC');
  const last = str(data.last).trim().normalize('NFC');
  const email = str(data.email).trim().toLowerCase();
  const phone = str(data.phone).trim();
  const password = str(data.password);
  const errors = {};
  for (const [field, value] of Object.entries({ first, last })) {
    if ([...value].length < 2 || [...value].length > 15 || !/^\p{L}+(?:-\p{L}+)?$/u.test(value)) {
      errors[field] = 'Use 2–15 characters with letters and one optional hyphen between letters.';
    }
  }
  if (!validEmail(email)) errors.email = 'Enter a valid email address.';
  const phoneMatch = /^(?:\+?1[ .-]*)?(?:\((\d{3})\)|(\d{3}))[ .-]*(\d{3})[ .-]*(\d{4})$/.exec(phone);
  if (!phoneMatch) errors.phone = 'Enter a 10-digit phone number, such as (201) 555-0142.';
  const missing = passwordRules.filter(([test]) => !test(password));
  if (missing.length) errors.password = missing.map(([, message]) => message).join(' ');
  if (Object.keys(errors).length) fail(400, 'Check the highlighted fields.', errors);
  const salt = random();
  const result = await query(db, 'INSERT INTO accounts (id, first, last, email, phone, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
    crypto.randomUUID(), first, last, email, '(' + (phoneMatch[1] ?? phoneMatch[2]) + ') -' + phoneMatch[3] + '- ' + phoneMatch[4], await derive(password, salt), salt, wantsAdmin ? 'admin' : 'learner', stamp()).run();
  if (!result.meta.changes) {
    if (wantsAdmin && await query(db, "SELECT 1 FROM accounts WHERE role = 'admin'").first()) fail(409, 'An administrator has already been set up. Sign in with that account.');
    fail(409, 'This email address is already registered.', { email: 'Use a different email address or sign in.' });
  }
  return json({ message: 'Your account has been created successfully.' }, 201);
}

async function login(db, request) {
  const data = await body(request);
  const email = str(data.email).trim().toLowerCase();
  const password = str(data.password);
  const errors = {};
  if (!validEmail(email)) errors.email = email ? 'Enter a valid email address.' : 'Enter your email address.';
  if (!password || password.length > 128) errors.password = 'Enter your password.';
  if (Object.keys(errors).length) fail(400, 'Check the highlighted fields.', errors);
  const ip = request.headers.get('cf-connecting-ip') ?? 'preview';
  await rateLimit(db, 'login:' + await digest(email + ':' + ip), 14);
  const account = await query(db, 'SELECT id, first, last, email, role, active, salt, password_hash FROM accounts WHERE email = ?', email).first();
  const candidate = await derive(password, account?.salt ?? 'lurelogic-unused-salt');
  if (!account || !equal(account.password_hash, candidate) || !account.active) fail(401, 'Unable to sign in. Check your credentials or contact the administrator.');
  const token = random();
  const old = sessionToken(request);
  const actions = [
    query(db, 'DELETE FROM sessions WHERE expires_at <= ?', stamp()),
    query(db, 'INSERT INTO sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)', await digest(token), account.id, stamp() + day),
  ];
  if (old) actions.unshift(query(db, 'DELETE FROM sessions WHERE token_hash = ?', await digest(old)));
  await db.batch(actions);
  const { id, first, last, role } = account;
  return json({ account: {id, first, last, email, role} }, 200, { 'X-LureLogic-Classroom-Session': sessionCookie(request, token, day / 1000) });
}

function contentRecord(kind, id, row) {
  if (row) return { id, published: JSON.parse(row.published), draft: JSON.parse(row.draft), revision: row.revision };
  const item = catalog[kind].find(entry => entry.id === id);
  return item ? { id, published: item, draft: null, revision: 0 } : null;
}

async function collection(db, kind) {
  const overrides = await rows(db, 'SELECT id, published, draft, revision FROM content WHERE kind = ? ORDER BY updated_at DESC', kind);
  const entries = new Map(catalog[kind].map(item => [item.id, contentRecord(kind, item.id)]));
  for (const row of overrides) entries.set(row.id, contentRecord(kind, row.id, row));
  return [...entries.values()];
}

async function itemRecord(db, kind, id) {
  return contentRecord(kind, id, await query(db, 'SELECT published, draft, revision FROM content WHERE id = ? AND kind = ?', id, kind).first());
}

async function publishedItem(db, kind, id, message = 'This item is currently unavailable.') {
  const record = await itemRecord(db, kind, id);
  if (!record?.published) fail(404, message);
  return record;
}

const visible = entries => entries.filter(item => item.published).map(item => ({ ...item.published, revision: item.revision }));
const parseFeedback = record => ({ ...record, feedback: JSON.parse(record.feedback) });
const viewReport = row => ({ ...row, tracking: 'R-' + (row.id + 103) });

async function saveScan(db, account, kind, value) {
  const result = assessment(kind, value);
  const id = crypto.randomUUID();
  const now = stamp();
  await db.batch([
    query(db, 'DELETE FROM scan_results WHERE expires_at <= ?', now),
    query(db, `INSERT INTO scan_results (id, account_id, kind, result, expires_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(account_id, kind) DO UPDATE SET id = excluded.id, result = excluded.result, expires_at = excluded.expires_at`,
      id, account.id, kind, JSON.stringify(result), now + day),
  ]);
  return json({ ...result, id });
}

async function moduleRoute(db, request, account, id, operation) {
  const unavailable = 'This learning module is unavailable.';
  const module = (await publishedItem(db, 'modules', id, unavailable)).published;
  const sectionPattern = ['lesson', 'example'];
  const contentHash = await digest(JSON.stringify([module.lesson, module.example]));
  if (request.method === 'GET' && !operation) {
    const reviewed = await rows(db, 'SELECT section FROM module_section_reviews WHERE account_id = ? AND module_id = ? AND content_hash = ?',
      account.id, id, contentHash);
    return json({ ...module, reviewed: reviewed.map(row => row.section), contentHash });
  }
  if (request.method !== 'POST') fail(405, 'Method unavailable.');
  const data = await body(request);
  if (data.contentHash && data.contentHash !== contentHash) fail(409, 'This lesson changed. Reopen it to review the current content.');
  if (operation === 'review') {
    if (!sectionPattern.includes(data.section)) fail(400, 'Choose a lesson section to review.');
    const saved = await query(db, `INSERT INTO module_section_reviews (account_id, module_id, section, content_hash) VALUES (?, ?, ?, ?)
      ON CONFLICT(account_id, module_id, section) DO UPDATE SET content_hash = excluded.content_hash`,
    account.id, id, data.section, contentHash).run();
    if (!saved.meta.changes) fail(503, 'Unable to save your progress. Please try again.');
    return json({ section: data.section, text: module[data.section] });
  }
  const existing = await query(db, 'SELECT 1 FROM completions WHERE account_id = ? AND module_id = ?', account.id, id).first();
  if (existing) return json({ message: 'This module is already marked complete.' });
  const result = await query(db, `INSERT INTO completions (account_id, module_id, title, completed_at)
    SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM module_section_reviews WHERE account_id = ? AND module_id = ? AND content_hash = ?) = 2
    ON CONFLICT DO NOTHING`,
  account.id, id, module.title, stamp(), account.id, id, contentHash).run();
  if (!result.meta.changes) {
    if (await query(db, 'SELECT 1 FROM completions WHERE account_id = ? AND module_id = ?', account.id, id).first()) {
      return json({ message: 'This module is already marked complete.' });
    }
    fail(400, 'You must review the lesson text and worked example before marking this lesson as complete.');
  }
  return json({ message: 'Module completed. Your progress is saved.' });
}

// Check availability only on the published educational providers below.
// Every redirect is revalidated before sending another request.
const checkedResourceOrigins = new Set(['https://consumer.ftc.gov', 'https://www.cisa.gov']);

async function resourceAvailability(link) {
  let url = new URL(link);
  const signal = AbortSignal.timeout(3500);
  for (let hop = 0; hop < 3; hop++) {
    if (!checkedResourceOrigins.has(url.origin) || url.username || url.password) return 'unverified';
    let response;
    try {
      response = await fetch(url.href, { method:'HEAD', redirect:'manual', signal });
    } catch {
      return 'unverified';
    }
    if (response.ok) return 'available';
    if ([404, 410].includes(response.status) || response.status >= 500 && response.status !== 501) return 'unavailable';
    const redirect = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !redirect) return 'unverified';
    try { url = new URL(redirect, url); } catch { return 'unverified'; }
  }
  return 'unverified';
}

async function learnerOverview(db, account) {
  const [training, quizzes, scenarios, completions, attempts, reports, practice] = await Promise.all([
    collection(db, 'modules'), collection(db, 'quizzes'), collection(db, 'scenarios'),
    rows(db, 'SELECT module_id, title, completed_at FROM completions WHERE account_id = ? ORDER BY completed_at DESC', account.id),
    rows(db, 'SELECT id, title, quiz_id, score, attempt_no, submitted_at FROM attempts WHERE account_id = ? ORDER BY submitted_at DESC, attempt_no DESC', account.id),
    rows(db, 'SELECT id, type, status, created_at, note_at FROM reports WHERE account_id = ? ORDER BY id DESC', account.id),
    rows(db, 'SELECT scenario_id, result, submitted_at FROM practice_results WHERE account_id = ? ORDER BY submitted_at DESC, rowid DESC', account.id),
  ]);
  const publishedModules = visible(training);
  const moduleIds = new Set(publishedModules.map(item => item.id));
  const publishedQuizzes = visible(quizzes).filter(quiz => moduleIds.has(quiz.moduleId))
    .map(({ questions, ...quiz }) => ({ ...quiz, count: questions.length }));
  const practiceResults = {};
  for (const row of practice) practiceResults[row.scenario_id] ??= JSON.parse(row.result);
  const badges = [];
  if (completions.length) badges.push('Module Completed');
  if (attempts.some(attempt => attempt.attempt_no === 1 && attempt.score >= 80)) badges.push('Quiz Success');
  return {
    modules: publishedModules.map(({ lesson, example, ...module }) => module),
    quizzes: publishedQuizzes,
    scenarios: visible(scenarios).map(({ answer, explanation, example, ...scenario }) => scenario),
    completions, attempts, badges, reports: reports.map(viewReport), practice: practiceResults,
  };
}

async function adminOverview(db) {
  const [modules, quizzes, scenarios, resources, reports, accounts] = await Promise.all([
    collection(db, 'modules'), collection(db, 'quizzes'), collection(db, 'scenarios'), collection(db, 'resources'),
    rows(db, `SELECT r.id, r.type, r.status, r.created_at, r.note_at, a.first || ' ' || a.last AS learner
      FROM reports r JOIN accounts a ON a.id = r.account_id ORDER BY r.id DESC`),
    rows(db, "SELECT id, first, last, email, active, created_at FROM accounts WHERE role = 'learner' ORDER BY created_at DESC"),
  ]);
  return { modules, quizzes, scenarios, resources: resources.filter(item => item.published), reports: reports.map(viewReport), accounts };
}

function contentData(kind, data, id) {
  const title = required(data.title, 'Title', 100);
  const base = { id, title };
  if (kind === 'modules') {
    const minutes = Number(data.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 90) fail(400, 'Enter a reading time from 1 to 90 minutes.');
    return { ...base, category: required(data.category, 'Topic', 50), minutes,
      description: required(data.description, 'Summary', 300), lesson: required(data.lesson, 'Lesson text', 12000),
      example: required(data.example, 'Worked example', 2500) };
  }
  if (kind === 'resources') {
    const link = str(data.link).trim();
    const description = required(data.description, 'Description', 500);
    if (!link) return { ...base, description, link: '' };
    const url = /^https?:\/\//i.test(link) && parseWebAddress(link);
    if (!url || url.username || url.password) fail(400, 'Enter a valid external link starting with https:// or http://.');
    return { ...base, description, link: url.href };
  }
  if (kind === 'scenarios') {
    if (!classifications.includes(data.answer)) fail(400, 'Select the correct classification.');
    return { ...base, channel: required(data.channel, 'Channel', 50),
      example: required(data.example, 'Scenario text', 5000), answer: data.answer,
      explanation: required(data.explanation, 'Explanation', 2500) };
  }
  if (!Array.isArray(data.questions) || !data.questions.length || data.questions.length > 12) fail(400, 'Add 1–12 complete quiz questions.');
  const questions = data.questions.map((item, index) => {
    const number = index + 1;
    if (!item || !Array.isArray(item.choices) || item.choices.length !== 4) fail(400, 'Question ' + number + ' needs four answer choices.');
    if (!Number.isInteger(item.correct) || item.correct < 0 || item.correct > 3) fail(400, 'Choose the correct answer for question ' + number + '.');
    const choices = item.choices.map(choice => required(choice, 'Each answer choice for question ' + number, 180));
    if (new Set(choices.map(choice => choice.toLowerCase())).size !== 4) fail(400, 'Use four different answer choices for question ' + number + '.');
    return question(required(item.prompt, 'Question ' + number, 400), choices, item.correct, required(item.explanation, 'Explanation for question ' + number, 1200));
  });
  return { ...base, moduleId: required(data.moduleId, 'Learning module', 80), questions };
}

async function saveContent(db, kind, id, data, removing) {
  const existing = id ? await itemRecord(db, kind, id) : null;
  if (id && !existing) fail(404, 'This item is currently unavailable.');
  if (data.revision !== (existing?.revision ?? 0)) fail(409, 'This item changed in another session. Reopen it to see the latest version.');
  id ??= crypto.randomUUID();
  let published = existing?.published ?? null;
  let draft = existing?.draft ?? null;
  if (removing) {
    if (kind !== 'resources') fail(405, 'This item cannot be removed.');
    published = null;
  } else {
    const item = contentData(kind, data, id);
    if (kind === 'quizzes') await publishedItem(db, 'modules', item.moduleId);
    if (kind === 'modules' && data.mode === 'draft') {
      draft = item;
    } else {
      published = item;
      draft = null;
    }
  }
  const revision = (existing?.revision ?? 0) + 1;
  const result = await query(db, `INSERT INTO content (id, kind, published, draft, revision, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET published = excluded.published, draft = excluded.draft,
      revision = excluded.revision, updated_at = excluded.updated_at
    WHERE content.kind = excluded.kind AND content.revision = ?`,
  id, kind, published && JSON.stringify(published), draft && JSON.stringify(draft), revision, stamp(), revision - 1).run();
  if (!result.meta.changes) fail(409, 'This item changed in another session. Reopen it to see the latest version.');
  const message = removing ? 'Resource removed.'
    : kind === 'modules' && data.mode === 'draft' ? 'The module draft was saved successfully.'
    : kind === 'scenarios' ? 'The practice scenario was published successfully.'
    : 'Changes published successfully.';
  return json({ id, revision, message });
}

async function editReport(db, id, data) {
  let change;
  if (data.action === 'status') {
    if (!reportStatuses.includes(data.status)) fail(400, 'Select Under review or Reviewed.');
    change = await query(db, 'UPDATE reports SET status = ?, updated_at = ? WHERE id = ?', data.status, stamp(), id).run();
  } else if (data.action === 'note') {
    const note = required(data.note, 'Review note', 3000);
    const now = stamp();
    change = await query(db, 'UPDATE reports SET note = ?, note_at = ?, updated_at = ? WHERE id = ?', note, now, now, id).run();
  } else {
    fail(400, 'Choose a report action.');
  }
  if (!change.meta.changes) fail(404, 'This report could not be found.');
  return json({ message: data.action === 'note' ? 'Review note saved. The learner can now read it.' : 'Report status saved.' });
}

async function quizRoute(db, request, account, id) {
  const quiz = await publishedItem(db, 'quizzes', id, 'The selected quiz could not be found.');
  const { title, questions, moduleId } = quiz.published;
  await publishedItem(db, 'modules', moduleId, 'This quiz is currently unavailable.');
  if (request.method === 'GET') {
    return json({ id, title, moduleId, revision: quiz.revision, questions: questions.map(({prompt, choices}) => ({prompt, choices})) });
  }
  const data = await body(request);
  if (data.revision !== quiz.revision) fail(409, 'This quiz was updated. Reopen the quiz to see the current questions.');
  if (!Array.isArray(data.answers) || data.answers.length !== questions.length ||
      !data.answers.every((choice, index) => Number.isInteger(choice) && choice >= 0 && choice < questions[index].choices.length)) {
    fail(400, 'Answer every question before submitting the quiz.');
  }

  const feedback = questions.map((item, index) => ({ ...item, selected: data.answers[index] }));
  const correct = feedback.filter(item => item.correct === item.selected).length;
  const score = Math.round(100 * correct / feedback.length);
  const attemptId = crypto.randomUUID();
  const result = await query(db, `INSERT INTO attempts (id, account_id, quiz_id, title, attempt_no, score, feedback, submitted_at)
    SELECT ?, ?, ?, ?, COALESCE(MAX(attempt_no), 0) + 1, ?, ?, ? FROM attempts WHERE account_id = ? AND quiz_id = ?
    RETURNING id, score, attempt_no`,
    attemptId, account.id, id, title, score, JSON.stringify(feedback), stamp(), account.id, id).first();
  return json(result, 201);
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const { method } = request;
  const segments = url.pathname.split('/').slice(2);
  const [area, action, key, id] = segments;
  const db = env.DB;
  if (!db) fail(503, 'The database is unavailable. Please try again shortly.');
  if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method)) fail(405, 'Method unavailable.');
  const origin = request.headers.get('origin');
  if (method !== 'GET' && origin && origin !== url.origin) fail(403, 'Open LureLogic directly and try again.');

  if (area === 'demo' && segments.length === 2) return demoApi(db, request, action);
  if (segments.length === 1 && method === 'GET' && area === 'resources') return json({ resources: visible(await collection(db, 'resources')) });
  if (area === 'resources' && segments.length === 3 && key === 'open' && method === 'POST') {
    const message = 'This resource is currently unavailable.';
    const { published } = await publishedItem(db, 'resources', action, message);
    if (!published.link) fail(404, message);
    const availability = await resourceAvailability(published.link);
    if (availability === 'unavailable') fail(503, 'The external resource is currently unavailable.');
    return json({ link:published.link });
  }
  if (segments.length === 1 && method === 'POST' && (area === 'register' || area === 'setup')) return registration(db, request, env, area === 'setup');
  if (segments.length === 1 && method === 'POST' && area === 'login') return login(db, request);

  const account = await currentAccount(db, request);
  if (segments.length === 1 && method === 'GET' && area === 'session') return json({ account });
  if (segments.length === 1 && method === 'POST' && area === 'logout') {
    const token = sessionToken(request);
    if (token) await query(db, 'DELETE FROM sessions WHERE token_hash = ?', await digest(token)).run();
    return json({ expired: !account }, 200, { 'X-LureLogic-Classroom-Session': sessionCookie(request, '', 0) });
  }

  if (area === 'admin') {
    needAccount(account, 'admin');
    if (segments.length === 1 && method === 'GET') return json(await adminOverview(db));
    if (action === 'database' && segments.length === 2 && method === 'GET') return liveDatabaseSummary(db);
    if (action === 'reports' && segments.length === 3) {
      if (method === 'PUT') return editReport(db, key, await body(request));
      if (method === 'GET') {
        const report = await query(db, `SELECT r.*, a.first || ' ' || a.last AS learner FROM reports r
          JOIN accounts a ON a.id = r.account_id WHERE r.id = ?`, key).first();
        if (!report) fail(404, 'This report could not be found.');
        return json(viewReport(report));
      }
    }
    if (action === 'accounts' && key && segments.length === 3 && method === 'PUT') {
      const data = await body(request);
      if (typeof data.active !== 'boolean') fail(400, 'Select an account status.');
      const update = query(db, "UPDATE accounts SET active = ? WHERE id = ? AND role = 'learner'", Number(data.active), key);
      const deactivate = query(db, "DELETE FROM sessions WHERE account_id = ? AND EXISTS (SELECT 1 FROM accounts WHERE id = ? AND role = 'learner')", key, key);
      const [result] = data.active ? [await update.run()] : await db.batch([update, deactivate]);
      if (!result.meta.changes) fail(404, 'The selected account could not be found.');
      return json({ message: data.active ? 'Account activated.' : 'Account deactivated. Its history is preserved.' });
    }
    if (action === 'content' && Object.hasOwn(catalog, key)) {
      if (segments.length === 3 && method === 'POST') return saveContent(db, key, null, await body(request), false);
      if (segments.length === 4 && ['PUT', 'DELETE'].includes(method)) return saveContent(db, key, id, await body(request), method === 'DELETE');
    }
    fail(404, 'This administration action is unavailable.');
  }

  needAccount(account, 'learner');
  if (segments.length === 1 && method === 'GET' && area === 'overview') return json(await learnerOverview(db, account));
  if (segments.length === 2 && method === 'POST' && area === 'scan' && ['email', 'url'].includes(action)) {
    return saveScan(db, account, action, str((await body(request)).value));
  }
  if (area === 'scan' && ['email','url'].includes(action) && segments.length === 3 && method === 'GET') {
    const row = await query(db, 'SELECT result FROM scan_results WHERE id = ? AND account_id = ? AND kind = ? AND expires_at > ?',
      key, account.id, action, stamp()).first();
    if (!row) fail(404, 'Scan details are currently unavailable. Please try again.');
    return json(JSON.parse(row.result));
  }
  if (area === 'modules' && action && (segments.length === 2 || segments.length === 3 && key === 'review')) {
    return moduleRoute(db, request, account, action, key);
  }
  if (area === 'quizzes' && action && segments.length === 2 && ['GET', 'POST'].includes(method)) {
    return quizRoute(db, request, account, action);
  }
  if (area === 'attempts' && action && segments.length === 2 && method === 'GET') {
    const row = await query(db, `SELECT a.id, a.title, a.quiz_id, a.score, a.attempt_no, a.feedback, a.submitted_at,
      a.id = (SELECT b.id FROM attempts b WHERE b.account_id = a.account_id AND b.attempt_no = 1 AND b.score >= 80 ORDER BY b.rowid LIMIT 1) AS quiz_badge_earned
      FROM attempts a WHERE a.id = ? AND a.account_id = ?`, action, account.id).first();
    if (!row) fail(404, 'This quiz result could not be found.');
    return json(parseFeedback(row));
  }
  if (area === 'scenarios' && action && segments.length === 2) {
    const record = await publishedItem(db, 'scenarios', action, 'This practice scenario is no longer available. Please select another example.');
    const { answer, explanation, ...scenario } = record.published;
    if (method === 'GET') return json({ ...scenario, revision: record.revision });
    if (method === 'POST') {
      const data = await body(request);
      if (!classifications.includes(data.selected)) fail(400, 'Select Phishing or Legitimate.');
      if (data.revision !== record.revision) fail(409, 'This scenario changed. Reopen it to read the updated text.');
      const result = { answer, explanation, title: scenario.title, selected: data.selected, correct: answer === data.selected };
      await query(db, 'INSERT INTO practice_results (id, account_id, scenario_id, result, submitted_at) VALUES (?, ?, ?, ?, ?)',
        crypto.randomUUID(), account.id, action, JSON.stringify(result), stamp()).run();
      return json(result, 201);
    }
  }
  if (area === 'reports') {
    if (method === 'POST' && segments.length === 1) {
      const data = await body(request);
      if (!types.includes(data.type)) fail(400, 'Choose a report type.', { type: 'Select Email, Website, Text Message, or Other.' });
      const details = str(data.details).trim();
      if (!details || details.length > 10000) fail(400, 'Check the report details.', {details:'Enter report details of 10,000 characters or fewer.'});
      const row = await query(db, 'INSERT INTO reports (account_id, type, details, created_at, updated_at) VALUES (?, ?, ?, ?, ?) RETURNING id, status, type, created_at',
        account.id, data.type, details, stamp(), stamp()).first();
      return json(viewReport(row), 201);
    }
    if (method === 'GET' && segments.length === 2) {
      const report = await query(db, 'SELECT id, type, details, status, note, note_at, created_at FROM reports WHERE id = ? AND account_id = ?', action, account.id).first();
      if (!report) fail(404, 'This report could not be found.');
      return json(viewReport(report));
    }
  }
  fail(404, 'This page or action is unavailable.');
}

const baseHeaders = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    let response;
    try {
      if (pathname.startsWith('/api/')) {
        response = await handleApi(request, env);
      } else if (Object.hasOwn(assets, pathname) && ['GET', 'HEAD'].includes(request.method)) {
        const [type, content] = assets[pathname];
        response = new Response(request.method === 'HEAD' ? null : content, {
          headers: { 'Content-Type': type, 'Cache-Control': 'no-cache' },
        });
      } else {
        response = new Response('Page not found', {status: 404});
      }
    } catch (error) {
      if (!error.status) console.error('LureLogic request failed', pathname, error.message);
      response = json({ message: error.status ? error.message : 'Unable to complete this request. Please try again.', fields: error.fields }, error.status ?? 500);
    }
    for (const [key, value] of Object.entries(baseHeaders)) response.headers.set(key, value);
    return response;
  },
};

