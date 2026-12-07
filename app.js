import { browserFetch } from './database-browser.js';

const root = document.getElementById('app');
const embedded = window.self !== window.top;
const state = { account: null, route: [], model: null, notice: '', noticeTone: 'success', scan: {}, generation: 0, returnTo: '',
  demo: { index:0, result:null, request:null } };
const publicPaths = new Set(['demo', 'database']);
const publicPages = new Set(['home', 'resources', 'signin', 'register', 'setup', ...publicPaths]);
const learnerPages = new Set(['dashboard', 'email', 'url', 'scan-details', 'learn', 'lesson', 'quizzes', 'quiz', 'history', 'feedback', 'practice', 'scenario', 'reports', 'submit', 'report']);
const adminPages = new Set(['admin', 'admin-reports', 'admin-report', 'admin-database', 'accounts', 'content', 'edit']);
const kinds = { modules: ['Training modules', 'Lesson'], quizzes: ['Quizzes', 'Quiz'], scenarios: ['Practice scenarios', 'Scenario'], resources: ['Public resources', 'Resource'] };
const reportTypes = ['Email', 'Website', 'Text Message', 'Other'];
const statuses = ['Pending review', 'Under review', 'Reviewed'];
const classification = ['Phishing', 'Legitimate'];

const encode = value => encodeURIComponent(String(value));
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]);
const href = (...parts) => '#' + parts.map(encode).join('/');
const link = (label, page, style = 'secondary') => `<a class="button ${style}" href="${href(...page.split('/'))}">${esc(label)}</a>`;
const icon = glyph => `<span class="icon" aria-hidden="true">${glyph}</span>`;
const chip = (text, tone = '') => `<span class="tag ${tone}">${esc(text)}</span>`;
const button = (text, style = '', attrs = '') => `<button class="button ${style}" ${attrs}>${esc(text)}</button>`;
const panel = (content, extra = '') => `<section class="panel ${extra}">${content}</section>`;
const empty = (message, action = '') => panel(`<p class="empty">${esc(message)}</p>${action}`);
const date = value => new Intl.DateTimeFormat(undefined, { month:'short', day:'numeric', year:'numeric' }).format(value);
const dateTime = value => new Intl.DateTimeFormat(undefined, {dateStyle:'medium',timeStyle:'medium'}).format(value);
const current = page => state.route[0] === page ? ' aria-current="page"' : '';
const heading = (title, description = '', section = '') =>
  `<div class="page-heading">${section ? `<div class="eyebrow">${esc(section)}</div>` : ''}<h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</div>`;
const sectionHeading = (title, action = '') => `<div class="section-head"><h2>${esc(title)}</h2>${action}</div>`;
const assessmentCaution = 'This assessment checks common warning signs. It cannot verify a sender or guarantee a link is safe.';

let demoKey;
function browserDemoKey() {
  try {
    const stored = localStorage.getItem('lurelogic-demo-key');
    if (/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(stored ?? '')) {
      demoKey = stored;
      return demoKey;
    }
    demoKey ??= crypto.randomUUID();
    localStorage.setItem('lurelogic-demo-key',demoKey);
  } catch {
    demoKey ??= crypto.randomUUID();
  }
  return demoKey;
}

async function api(path, data, method = data === undefined ? 'GET' : 'POST') {
  const headers = {};
  if (embedded) headers['X-LureLogic-Embed'] = '1';
  if (path === 'demo/entries') headers['X-LureLogic-Demo'] = browserDemoKey();
  const options = {method, credentials:'same-origin', headers};
  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  const response = await browserFetch(path, options);
  let payload;
  try { payload = await response.json(); } catch { throw new Error('The server did not return a response. Please try again.'); }
  if (!response.ok) throw Object.assign(new Error(payload.message), {status:response.status, fields:payload.fields});
  return payload;
}

function parseRoute() {
  try {
    return location.hash.slice(1).split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return ['home'];
  }
}

function navigate(page, notice = '', tone = 'success') {
  state.notice = notice;
  state.noticeTone = tone;
  const url = href(...page.split('/'));
  if (url === location.hash) load();
  else location.hash = url;
}

const landingFor = account => account?.role === 'admin' ? 'admin' : account ? 'dashboard' : 'home';
const signInRequired = (route, message) => {
  state.returnTo = route.join('/');
  state.account = null;
  state.scan = {};
  navigate('signin',message,'error');
};
const learnerLinks = [
  ['dashboard','Overview','◫'], ['email','Email scanner','✉'], ['url','URL scanner','⌁'], ['learn','Learning modules','▤'],
  ['quizzes','Quizzes','✓'], ['history','Quiz history','◷'], ['practice','Practice','◎'], ['reports','My reports','▱'], ['resources','Resources','↗'], ['demo','Challenge','◇'], ['database','Database demo','▤'],
];
const adminLinks = [['admin','Overview','◫'], ['admin-reports','Submitted reports','▱'], ['accounts','User accounts','◉'], ['content','Content management','▤'],
  ['admin-database','Live database','▤'], ['resources','Resources','↗'], ['demo','Challenge','◇'], ['database','Database demo','▤']];
const equivalents = { lesson:'learn', quiz:'quizzes', feedback:'history', scenario:'practice', report:'reports', submit:'reports', 'admin-report':'admin-reports', edit:'content' };

function navSide() {
  const [route, scanKind] = state.route;
  const page = route === 'scan-details' ? scanKind : equivalents[route] ?? route;
  const links = state.account.role === 'admin' ? adminLinks : learnerLinks;
  return `<nav aria-label="Workspace" class="side"><p class="side-label">${state.account.role === 'admin' ? 'Administration' : 'Your workspace'}</p>
    ${links.map(([target, name, mark]) => `<a href="${href(target)}"${page === target ? ' aria-current="page"' : ''}><span class="symbol" aria-hidden="true">${mark}</span>${name}</a>`).join('')}</nav>`;
}

function render(content) {
  const user = state.account;
  const brand = `<a class="brand" href="${href(landingFor(user))}"><span class="brand-mark" aria-hidden="true"></span>LureLogic</a>`;
  const authArea = user ? `<div class="profile"><details><summary><span class="avatar" aria-hidden="true">${esc(user.first[0] + user.last[0])}</span><span class="profile-name">${esc(user.first)} ${esc(user.last)}</span><span aria-hidden="true">⌄</span><span class="sr-only">Account menu</span></summary>
    <div class="account-menu"><small>${user.role === 'admin' ? 'Administrator' : 'Learner'}</small>${button('Sign out', 'secondary', 'type="button" data-action="signout"')}</div></details></div>`
    : `<div class="top-actions">${link('Sign in','signin','ghost')}${link('Create account','register','')}</div>`;
  const top = `<header class="topbar"><div class="top-inner">${brand}${user ? '' : `<nav class="top-nav" aria-label="Main"><a href="#home"${current('home')}>Home</a><a href="#demo"${current('demo')}>Challenge</a><a href="#database"${current('database')}>Database</a><a href="#resources"${current('resources')}>Resources</a></nav>`}${authArea}</div></header>`;
  const notice = state.notice ? `<div class="callout ${state.noticeTone}" role="${state.noticeTone === 'error' ? 'alert' : 'status'}">${esc(state.notice)}</div>` : '';
  const main = `<main id="main-content" tabindex="-1" class="${user ? 'app-page' : 'public-page'}"><div id="notice" class="notice-wrap">${notice}</div>${content}</main>`;
  const openTab = embedded ? '<a href="#home" target="_blank" rel="noopener noreferrer">Open in a new tab</a>' : '';
  const footer = `<footer class="footer"><div class="footer-inner"><small>LureLogic · CSIT 416 Team Project · Classroom data stays in this browser</small><div class="actions"><a href="#resources">Public resources</a>${openTab}</div></div></footer>`;
  root.innerHTML = `<div class="shell">${top}${user ? `<div class="workspace">${navSide()}${main}</div>` : main}${footer}</div>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-copy"><div class="eyebrow">Phishing awareness lab</div>
      <h1>Think before<br><span>you click.</span></h1>
      <p>Check suspicious emails and links, learn to recognize warning signs, and practice choosing the safest next step.</p>
      <div class="actions">${link('Try the phishing challenge','demo','')}${link('See the demo database','database')}</div>
    </div>
    <div class="radar-scene" aria-hidden="true"><div class="radar"><i class="blip one"></i><i class="blip two"></i><i class="blip three"></i></div><div class="radar-plate"><strong>Sample email check</strong><span class="mono">TIME PRESSURE DETECTED</span></div></div>
  </section>
  ${sectionHeading('Inside the lab')}
  <div class="grid">
    ${panel(`${icon('⌁')}<h3>Check email and links</h3><p>See which patterns triggered an assessment and what to verify next.</p>`, 'feature')}
    ${panel(`${icon('◎')}<h3>Learn by doing</h3><p>Work through short lessons, quizzes, and realistic practice messages.</p>`, 'feature')}
    ${panel(`${icon('▱')}<h3>Report and track</h3><p>Submit suspicious content for class review and follow its status with a tracking number.</p>`, 'feature')}
  </div>`;
}

function demoChallenge({scenarios}) {
  const { index, result } = state.demo;
  const scenario = scenarios[index];
  if (!scenario) return heading('Phishing challenge','No demo cases are available right now.');
  return `${heading('Can you spot the phish?','Decide whether each fictional message looks legitimate or shows signs of phishing. Every submitted answer creates a SQLite row you can view in this browser.','Interactive challenge')}
    <div class="demo-layout">
      <section class="message-card" aria-labelledby="demo-case">
        <div class="message-strip">
          <span>${esc(scenario.channel)}</span>
          <span>Case ${index + 1} of ${scenarios.length}</span>
        </div>
        <div class="message-body">
          <div class="message-from"><small>From</small><span>${esc(scenario.sender)}</span></div>
          <h2 id="demo-case" tabindex="-1">${esc(scenario.subject)}</h2>
          <p>${esc(scenario.message)}</p>
          ${result ? demoFeedback(result,index === scenarios.length - 1) : form('demo-answer', `
            <div class="demo-vote" role="group" aria-label="Classify this message">
              ${button('Phishing','','type="submit" value="Phishing"')}
              ${button('Legitimate','secondary','type="submit" value="Legitimate"')}
            </div>`)}
        </div>
      </section>
      <aside class="demo-side panel">
        <h2>Challenge progress</h2>
        <progress aria-label="Cases answered" max="${scenarios.length}" value="${index + Number(Boolean(result))}"></progress>
        <p>${index + Number(Boolean(result))} of ${scenarios.length} answered</p>
        <h3>Watch an entry arrive</h3>
        <p>Open the database view to find your answer by its record ID and timestamp.</p>
        ${link('Open database view','database')}
      </aside>
    </div>`;
}

function demoFeedback(result, lastCase) {
  const {entry,answer,reasons} = result;
  return `<div class="demo-feedback" id="demo-feedback" tabindex="-1">
    <div role="status" class="callout ${entry.correct ? 'success' : 'caution'}">
      <strong>${entry.correct ? 'Correct.' : 'Good practice.'} This message is ${esc(answer.toLowerCase())}.</strong>
      <span class="saved-record">Saved record <code>${esc(entry.id)}</code></span>
    </div>
    <ul>${reasons.map(reason => `<li>${esc(reason)}</li>`).join('')}</ul>
    <div class="actions">
      ${button(lastCase ? 'Play again' : 'Next case', '', 'type="button" data-action="next-demo"')}
      ${link('View saved entries','database')}
    </div>
  </div>`;
}

function demoEntries({entries,total,checkedAt}) {
  return `<div class="live-feed" id="live-feed">
    <div class="feed-head">
      <div><h2>Your demo entries</h2><p class="small">${total} saved · Updated ${esc(dateTime(checkedAt))}</p></div>
      ${button('Refresh entries','secondary','type="button" data-action="refresh-db"')}
    </div>
    ${entries.length ? `<div class="table-wrap"><table><thead><tr><th>Record ID</th><th>Case</th><th>Your answer</th><th>Result</th><th>Saved at</th></tr></thead><tbody>
      ${entries.map(entry => `<tr><td><code>${esc(entry.id)}</code></td><td>${esc(entry.scenario)}</td><td>${esc(entry.choice)}</td>
        <td>${chip(entry.correct ? 'Correct' : 'Incorrect',entry.correct ? 'good' : 'warn')}</td><td>${esc(dateTime(entry.createdAt))}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="feed-empty"><h3>No entries in this browser yet</h3><p>Answer a case in the phishing challenge, then return here to see the new row.</p>${link('Try the phishing challenge','demo','')}</div>`}
    ${total > entries.length && entries.length > 0 ? '<p class="small table-caption">Showing the 20 most recent entries.</p>' : ''}
    <p id="db-announcement" class="sr-only" role="status"></p>
  </div>`;
}

function databaseDemo(model, isAdmin) {
  return `${heading('Classroom database demo','Submit a challenge answer, then find its record in the database. This page shows fictional challenge activity from your browser for up to 24 hours.','Data and access')}
    ${demoEntries(model)}
    <div class="grid two db-explain">
      ${panel(`<h2>How a row gets saved</h2><ol class="db-steps">
        <li>Answer a fictional case on the challenge page.</li>
        <li>LureLogic grades it and writes to <code>demo_attempts</code> in this browser’s SQLite database.</li>
        <li>Open this page to read the saved ID, case, answer, result, and timestamp.</li>
      </ol>`)}
      ${panel(`<h2>Who can see what</h2><dl class="access-list">
        <div><dt>Guest</dt><dd>Public resources and this browser’s demo entries.</dd></div>
        <div><dt>Learner</dt><dd>Their own quiz scores, lesson progress, and reports.</dd></div>
        <div><dt>Administrator</dt><dd>Live table counts, the report review queue, and account management.</dd></div>
      </dl>${isAdmin ? link('Open administrator database','admin-database') : ''}`)}
    </div>`;
}

function databaseAdmin(model) {
  return `${heading('Live database','Table counts and recent report status changes from this browser.','Administration')}
    <div class="stack" id="live-feed">
      ${panel(`<div class="feed-head">
        <div><h2>Database tables</h2><p class="small">${model.tables.length} tables · Updated ${esc(dateTime(model.checkedAt))}</p></div>
        ${button('Refresh database','secondary','type="button" data-action="refresh-db"')}
        </div><div class="table-wrap"><table><thead><tr><th>Table</th><th>Purpose</th><th>Rows</th></tr></thead><tbody>
        ${model.tables.map(table => `<tr><td><code>${esc(table.name)}</code></td><td>${esc(table.purpose)}</td><td>${table.count}</td></tr>`).join('')}
        </tbody></table></div>`)}
      ${panel(`<h2>Recently updated reports</h2>
        ${model.reports.length ? `<div class="table-wrap"><table><thead><tr><th>Tracking number</th><th>Type</th><th>Status</th><th>Last update</th></tr></thead><tbody>
        ${model.reports.map(item => `<tr><td><code>${esc(item.tracking)}</code></td><td>${esc(item.type)}</td><td>${chip(item.status,item.status === 'Reviewed' ? 'good' : '')}</td><td>${esc(dateTime(item.updatedAt))}</td></tr>`).join('')}
        </tbody></table></div>` : '<p>No reports have been submitted yet.</p>'}
        <div class="actions auth-next">${link('Open report review','admin-reports')}</div>`)}
      <p id="db-announcement" class="sr-only" role="status"></p>
    </div>`;
}

function field(name, label, options = {}) {
  const {type = 'text', value = '', hint = '', placeholder = '', extra = '', optional = false, choices, rows = 5} = options;
  const required = optional ? '' : ' required';
  const desc = 'hint-' + name + ' error-' + name;
  const attrs = `id="field-${name}" name="${name}" aria-describedby="${desc}"${required} ${extra}`;
  let control;
  if (choices) {
    const opts = choices.map(choice => Array.isArray(choice) ? choice : [choice, choice]);
    control = `<select ${attrs}>${opts.map(([key, text]) => `<option value="${esc(key)}"${String(key) === String(value) ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select>`;
  } else if (type === 'textarea') {
    control = `<textarea ${attrs} rows="${rows}" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`;
  } else {
    control = `<input ${attrs} type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}">`;
  }
  return `<div class="field"><label for="field-${name}">${esc(label)}</label>${control}<small id="hint-${name}"${hint ? '' : ' hidden'}>${esc(hint)}</small><div class="field-error" id="error-${name}"></div></div>`;
}

function form(action, content, attrs = '') {
  return `<form class="stack" data-form="${action}" ${attrs}>${content}<div class="form-message" aria-live="polite"></div></form>`;
}

const passRules = [
  ['12–128 characters', p => p.length >= 12 && p.length <= 128],
  ['One uppercase letter', p => /[A-Z]/.test(p)],
  ['One lowercase letter', p => /[a-z]/.test(p)],
  ['One number', p => /\d/.test(p)],
  ['One special character', p => /[^\p{L}\p{N}\s]/u.test(p)],
];

function auth(page) {
  const register = page !== 'signin';
  const setup = page === 'setup';
  const title = setup ? 'Set up administrator' : register ? 'Create your account' : 'Sign in';
  const description = setup ? 'Use your one-time setup key to create the administrator account.' : register ? 'Create a fictional learner account. Your entries stay in this browser.' : 'Choose a sample role or sign in with a fictional classroom account.';
  const getName = (name, label) => field(name, label, { hint:'2–15 characters. Letters and one hyphen are allowed.', extra:`maxlength="15" autocomplete="${name === 'first' ? 'given-name' : 'family-name'}"` });
  return `<div class="auth">${heading(title, description)}
    ${panel(form(page, `
      ${setup ? field('setup','One-time setup key',{type:'password',extra:'autocomplete="off" maxlength="128"'}) : ''}
      ${register ? `<div class="grid two">${getName('first','First name')}${getName('last','Last name')}</div>` : ''}
      ${field('email','Classroom email address',{type:'email',placeholder:'name@example.test',hint:'Use an example address for this demo.',extra:'autocomplete="off" maxlength="254"'})}
      ${register ? field('phone','Sample phone number',{type:'tel',value:'(201) -555- 0142',hint:'Use this sample number for the exercise.',extra:'autocomplete="off" maxlength="24"'}) : ''}
      ${field('password','Classroom password',{type:'password',hint:'Choose a password just for this exercise.',extra:`maxlength="128" autocomplete="${register ? 'new-password' : 'current-password'}"${register ? ' data-password' : ''}`})}
      ${register ? `<ul class="rules">${passRules.map(([label], index) => `<li data-password-rule="${index}">${label}</li>`).join('')}</ul>` : ''}
      <div class="form-end">${button(register ? (setup ? 'Create administrator' : 'Create account') : 'Sign in')}</div>
    `, 'novalidate'))}
    ${page === 'signin' ? panel(`<h2>Sample accounts</h2><p>Try either role using the built-in classroom accounts.</p><div class="actions">
      ${button('Demo learner','','type="button" data-action="sample-role" data-role="learner"')}
      ${button('Demo administrator','secondary','type="button" data-action="sample-role" data-role="admin"')}</div>`,'auth-next') : ''}
    <p class="auth-next">${register ? 'Already have an account? <a href="#signin">Sign in</a>' : 'New to LureLogic? <a href="#register">Create an account</a>'}</p></div>`;
}

function dashboard(model) {
  const name = state.account.first;
  const recentScore = model.attempts[0] ? model.attempts[0].score + '%' : '—';
  return `${panel(`<div class="eyebrow">Learner workspace</div><h1>Welcome, ${esc(name)}.</h1><p>Check a suspicious message or pick up where you left off.</p><div class="actions">${link('Check an email','email','')}${link('Continue learning','learn')}${link('Submit a report','submit','ghost')}</div>`,'welcome')}
    <div class="grid four">${[['▤', model.completions.length, 'Modules completed'],['✓',recentScore,'Latest quiz score'],['◇',model.badges.length,'Badges earned'],['▱',model.reports.length,'Reports submitted']].map(([mark, value, label]) => panel(`${icon(mark)}<div class="metric">${value}</div><div class="metric-label">${label}</div>`, 'stat')).join('')}</div>
    ${sectionHeading('Your activity')}
    ${model.completions.length || model.attempts.length || model.reports.length ? '' : '<p>No saved activity yet.</p>'}
    <div class="stack">
      <div class="grid two">
        ${panel(`<h2>Completed modules</h2>${model.completions.length ? `<ul>${model.completions.map(item => `<li>${esc(item.title)} <small>${date(item.completed_at)}</small></li>`).join('')}</ul>` : '<p>No completed modules yet.</p>'}`)}
        ${panel(`<h2>Earned badges</h2>${model.badges.length ? `<div class="actions">${model.badges.map(badge => chip(badge,'good')).join('')}</div>` : '<p>Complete a lesson or score 80% or higher on a first quiz attempt to earn a badge.</p>'}`)}
      </div>
      ${panel(`<h2>Quiz results</h2>${model.attempts.length ? quizTable(model.attempts) : '<p>No saved quiz attempts yet.</p>'}
        <div class="actions">${link('View quiz history','history','ghost')}</div>`)}
      ${panel(`<h2>Report statuses</h2>${model.reports.length ? reportTable(model.reports) : '<p>Reports and review updates will appear here.</p>'}
        <div class="actions">${link('View my reports','reports','ghost')}</div>`)}
    </div>`;
}

const samples = {
  email: 'Subject: Final warning\\n\\nYour mailbox will close today. Verify your password immediately to keep access. Contact your provider through a number you already know before taking any action.'.replaceAll('\\n','\n'),
  url: 'https://verify-account.example.test/login',
};

function scanResult(result, kind) {
  if (!result) return '';
  return panel(`<div class="result-head"><h2>${esc(result.label)}</h2>${chip(result.flagged ? 'Warning signs found' : 'Lower signal', result.flagged ? 'warn' : 'good')}</div>
    <p class="scan-intro">${assessmentCaution}</p>
    <div class="auth-next">${link('View details and guidance','scan-details/' + kind + '/' + result.id)}</div>`);
}

function scanDetails(result, kind) {
  const scanner = kind === 'email' ? 'Email scanner' : 'URL scanner';
  return `${heading(result.label, assessmentCaution, 'Scan guidance')}
    <div class="stack narrow">
      ${panel(`
      <h3>Warning signs</h3>${result.findings.length ? `<ul>${result.findings.map(finding => `<li><strong>${esc(finding.label)}.</strong> ${esc(finding.detail)}</li>`).join('')}</ul>` : '<p>This check found no configured warning signs.</p>'}
      <h3>What to do next</h3><ul>${result.actions.map(step => `<li>${esc(step)}</li>`).join('')}</ul>
      <div class="actions">${link('Back to ' + scanner.toLowerCase(), kind)}${result.flagged ? link('Submit a report','submit','ghost') : ''}</div>`)}
    </div>`;
}

function scanner(page) {
  const email = page === 'email';
  const result = state.scan[page];
  return `${heading(email ? 'Email scanner' : 'URL scanner', email ? 'Paste email text to check for common phishing indicators.' : 'Check the visible structure of a website address before you visit it.', 'Detection tools')}
    <div class="stack narrow">${panel(form('scan', `
      ${field('value',email ? 'Email text' : 'Website address',{type:email ? 'textarea' : 'text',rows:7,value:result?.value,hint:email ? 'Remove personal details, passwords, and verification codes before pasting.' : 'Example: example.com. The scanner analyzes the address without opening it.',placeholder:email ? 'Paste the email text here…' : 'https://example.com',extra:email ? 'data-count' : 'inputmode="url"'})}
      ${email ? '<div class="count" id="scan-count" aria-live="off"></div>' : ''}
      <div class="actions">${button(email ? 'Check email' : 'Scan address')}${button('Use sample','secondary','type="button" data-action="sample"')}</div>`, 'novalidate'))}
      <div class="results" id="scan-result" aria-live="polite">${scanResult(result?.assessment,page)}</div></div>`;
}

function resources(items) {
  return `${heading('Public resources','Read phishing-awareness tips and guides. External links open in a new tab.')}
    ${items.length ? `<div class="grid">${items.map(item => panel(`
      ${icon(item.link ? '↗' : '✓')}<h2>${esc(item.title)}</h2><p>${esc(item.description)}</p>
      ${item.link ? `<small class="resource-host">${esc(new URL(item.link).hostname)}</small><a class="button secondary" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer" data-action="open-resource" data-id="${esc(item.id)}">Open resource</a>` : ''}
    `,'card')).join('')}</div>` : empty('No public resources are available.')}`;
}

function learning(model) {
  return `${heading('Learning modules','Read a short lesson, review an example, and save your progress.','Training')}
    ${model.modules.length ? `<div class="grid">${model.modules.map(item => {
      const done = model.completions.some(completion => completion.module_id === item.id);
      return panel(`<div class="meta-strip">${chip(item.category)}${done ? chip('Complete','good') : ''}</div><h2>${esc(item.title)}</h2><p>${esc(item.description)}</p><small>${item.minutes} min</small>${link(done ? 'Review lesson' : 'Open lesson','lesson/' + item.id)}`,'card');
    }).join('')}</div>` : empty('No lessons are published yet.')}`;
}

function lessonSection(item, section, opened = item.reviewed.includes(section)) {
  const title = section === 'lesson' ? 'Lesson text' : 'Worked example';
  const body = opened
    ? `<div class="${section === 'example' ? 'example ' : ''}prose">${esc(item[section])}</div>`
    : form('review-section', `<div class="form-end">${button('Open ' + title.toLowerCase(), 'secondary')}</div>`, `data-section="${section}"`);
  return `<section class="panel" id="review-${section}"><h2 tabindex="-1">${title}</h2>${body}</section>`;
}

function lesson({item, overview}) {
  const done = overview.completions.some(completion => completion.module_id === item.id);
  const quizzes = overview.quizzes.filter(quiz => quiz.moduleId === item.id);
  return `${heading(item.title,item.description,item.category)}<div class="stack narrow">
    <div class="meta-strip">${chip(item.minutes + ' min')}${done ? chip('Complete','good') : ''}</div>
    ${lessonSection(item,'lesson')}${lessonSection(item,'example')}
    ${done ? '' : panel(form('complete', `<p>Open the lesson text and worked example before marking this module complete.</p><div class="form-end">${button('Mark complete')}</div>`))}
    <div class="actions">${link('Back to learning','learn','ghost')}${quizzes.map(quiz => link('Take quiz · ' + quiz.title,'quiz/' + quiz.id,'secondary')).join('')}</div></div>`;
}

function quizIndex(model) {
  return `${heading('Module quizzes','Test what you learned. Score at least 80% on a first attempt to qualify for the Quiz Success badge.','Training')}
    ${model.quizzes.length ? `<div class="grid">${model.quizzes.map(item => panel(`<div class="meta-strip">${chip(item.count + (item.count === 1 ? ' question' : ' questions'))}</div><h2>${esc(item.title)}</h2><p>${esc(model.modules.find(module => module.id === item.moduleId)?.title)}</p>${link('Open quiz','quiz/' + item.id)}`,'card')).join('')}</div>` : empty('No quizzes are published yet.')}`;
}

function quiz(item) {
  return `${heading(item.title,'Choose an answer for every question to submit your attempt.','Module quiz')}<div class="narrow">
    ${form('quiz', item.questions.map((question,index) => `<fieldset class="panel stack"><legend>${index + 1}. ${esc(question.prompt)}</legend>
      ${question.choices.map((choice, choiceIndex) => `<label class="answer"><input type="radio" name="q${index}" value="${choiceIndex}" required>${esc(choice)}</label>`).join('')}</fieldset>`).join('') +
        `<div class="actions">${button('Submit quiz')}${link('Back to quizzes','quizzes','ghost')}</div>`)}</div>`;
}

function quizTable(attempts) {
  return `<div class="table-wrap"><table><thead><tr><th>Quiz</th><th>Attempt</th><th>Score</th><th>Submitted</th></tr></thead><tbody>
    ${attempts.map(item => `<tr><td><a href="${href('feedback',item.id)}">${esc(item.title)}</a></td><td>${item.attempt_no}</td><td>${chip(item.score + '%',item.score >= 80 ? 'good' : '')}</td><td>${date(item.submitted_at)}</td></tr>`).join('')}
    </tbody></table></div>`;
}

function quizHistory(model) {
  return `${heading('Quiz history','Reopen a saved attempt to see your answers, score, and explanations.','Your progress')}
    ${model.attempts.length ? panel(quizTable(model.attempts)) : empty('No quiz attempts found.',link('Browse quizzes','quizzes'))}`;
}

function feedback(item) {
  return `${heading(item.title,'Review each answer and the explanation from your saved attempt.','Quiz feedback')}
    <div class="stack narrow">
    ${panel(`<div class="result-head"><h2>${item.score}% score</h2>${chip('Attempt ' + item.attempt_no)}</div>
      <p class="scan-intro">Submitted ${date(item.submitted_at)}</p>${item.quiz_badge_earned ? '<div class="callout success auth-next" role="status">You earned the Quiz Success badge on this attempt.</div>' : ''}`)}
    ${item.feedback.map((question,index) => panel(`<div class="meta-strip">${chip(question.selected === question.correct ? 'Correct' : 'Incorrect',question.selected === question.correct ? 'good' : 'warn')}</div>
      <h3>${index + 1}. ${esc(question.prompt)}</h3><p>Your answer · ${esc(question.choices[question.selected])}<br>Correct answer · ${esc(question.choices[question.correct])}</p><p>${esc(question.explanation)}</p>`)).join('')}
    <div class="actions">${link('Quiz history','history')}${link('Browse quizzes','quizzes','ghost')}</div></div>`;
}

function practice(model) {
  return `${heading('Practice scenarios','Read a fictional message and decide whether it shows signs of phishing.','Training')}
    ${model.scenarios.length ? `<div class="grid two">${model.scenarios.map(item => panel(`<div class="meta-strip">${chip(item.channel)}${model.practice[item.id] ? chip('Practiced','good') : ''}</div><h2>${esc(item.title)}</h2>${link('Open scenario','scenario/' + item.id)}`,'card')).join('')}</div>` : empty('No practice scenarios are currently available. Please check back later.')}`;
}

function scenario(item) {
  return `${heading(item.title,'Classify the example based on the context and the action it requests.',item.channel)}
    <div class="stack narrow">${panel(`<h2>Simulated message</h2><div class="example prose">${esc(item.example)}</div>`)}
      ${panel(form('classify', `<fieldset class="choices"><legend>Choose a classification</legend>
        ${classification.map(text => `<label class="answer"><input type="radio" name="choice" value="${text}">${text}</label>`).join('')}
        </fieldset><div class="actions">${button('Submit answer')}</div>`, 'novalidate'))}
      <div id="practice-result" aria-live="polite"></div><div class="actions">${link('Back to practice','practice','ghost')}</div></div>`;
}

function reportTable(items, admin = false, filter = false) {
  return `<div class="table-wrap"><table><thead><tr><th>Tracking number</th><th>Type</th><th>Submitted</th><th>Status</th>${admin ? '<th>Learner</th>' : '<th>Review note</th>'}</tr></thead><tbody>
    ${items.map(item => `<tr data-filter-row data-search="${esc([item.tracking,item.type,item.learner,item.status].join(' ').toLowerCase())}" data-status="${esc(item.status)}"><td><a href="${href(admin ? 'admin-report' : 'report', item.id)}">${esc(item.tracking)}</a></td><td>${esc(item.type)}</td><td>${date(item.created_at)}</td>
        <td>${chip(item.status,item.status === 'Reviewed' ? 'good' : item.status === 'Pending review' ? 'warn' : '')}</td><td>${admin ? esc(item.learner) : item.note_at ? 'Available' : '—'}</td></tr>`).join('')}
    </tbody></table></div>${filter ? '<p class="no-match" data-no-match hidden>No reports match your filters.</p>' : ''}`;
}

function reportList(model, admin) {
  return `${heading(admin ? 'Submitted reports' : 'My reports', admin ? 'Open a report to review its contents, update the status, or send a note to the learner.' : 'Track your submissions by tracking number and open a report to read its review note.',admin ? 'Administration' : 'Reporting')}
    ${!admin ? `<div class="report-action">${link('Submit a report','submit','')}</div>` : ''}
    ${model.reports.length ? panel(`<div class="search-tools">
      ${field('search','Find a report',{type:'search',optional:true,placeholder:'Tracking number or type',extra:'data-table-filter'})}
      ${field('filterStatus','Status',{choices:[['','All statuses'],...statuses],optional:true,extra:'data-table-filter'})}
      </div>${reportTable(model.reports,admin,true)}`) : empty(admin ? 'No reports have been submitted.' : 'You have not submitted a report yet.')}`;
}

function submitReport() {
  return `${heading('Submit a report','Describe what you received and what made it suspicious.','Reporting')}
    <div class="stack narrow"><div class="callout caution">Remove personal details, passwords, codes, and account numbers. Reports are visible to the class project administrator.</div>
    ${panel(form('submit-report', `${field('type','Report type',{choices:[['','Choose a type'],...reportTypes]})}
      ${field('details','Report details',{type:'textarea',rows:7,placeholder:'Describe the message or paste a redacted example.',extra:'maxlength="10000"'})}
      <div class="actions">${button('Submit report')}${link('Back to my reports','reports','ghost')}</div>`))}</div>`;
}

function report(item, admin) {
  const back = admin ? 'admin-reports' : 'reports';
  return `${heading('Report ' + item.tracking,item.type + ' · Submitted ' + date(item.created_at),admin ? 'Submitted reports' : 'My reports')}
    <div class="stack narrow">
    ${panel(`<div class="meta-strip">${chip(item.status,item.status === 'Reviewed' ? 'good' : 'warn')}${admin ? `<small>Submitted by ${esc(item.learner)}</small>` : ''}</div>
      <h2>Report details</h2><div class="example prose">${esc(item.details)}</div>`)}
    ${admin ? panel(form('report-status', `${field('status','Review status',{choices:[...(item.status === 'Pending review' ? [['','Pending review (current)']] : []),...statuses],value:item.status === 'Pending review' ? '' : item.status})}<div class="actions">${button('Save status')}</div>`)) : ''}
    ${panel(`<h2>Administrator review note</h2>
      ${admin ? form('report-note', `${field('note','Note for the learner',{type:'textarea',value:item.note,extra:'maxlength="3000"',hint:'Give the learner a clear next step. The learner can read this note as soon as you save it.'})}<div class="actions">${button('Save review note')}</div>`)
        : item.note ? `<p class="prose">${esc(item.note)}</p><small>Updated ${date(item.note_at)}</small>` : '<p>A review note has not been added yet.</p>'}`)}
    <div class="actions">${link(admin ? 'Back to submitted reports' : 'Back to my reports',back,'ghost')}</div></div>`;
}

function adminDashboard(model) {
  const pending = model.reports.filter(item => item.status === 'Pending review').length;
  const reviewing = model.reports.filter(item => item.status === 'Under review').length;
  return `${panel(`<div class="eyebrow">Administration</div><h1>Review and manage LureLogic.</h1><p>Respond to learner reports and maintain the materials in the training lab.</p><div class="actions">${link('Open review queue','admin-reports','')}${link('Manage content','content')}</div>`,'welcome')}
  <div class="grid four">${[['▱',pending,'Pending review'],['◷',reviewing,'Under review'],['◉',model.accounts.length,'Learner accounts'],['▤',model.modules.filter(item => item.published).length,'Published lessons']].map(([mark, count, label]) =>
    panel(`${icon(mark)}<div class="metric">${count}</div><div class="metric-label">${label}</div>`,'stat')).join('')}</div>
  ${sectionHeading('Recent reports',link('View all reports','admin-reports','ghost'))}
  ${model.reports.length ? panel(reportTable(model.reports.slice(0,5),true)) : empty('New reports will appear in the review queue.')}`;
}

function accounts(model) {
  return `${heading('User accounts','Activate or deactivate learner access. Existing reports and training history stay with each account.','Administration')}
    ${model.accounts.length ? panel(`<div class="search-tools">${field('search','Find an account',{type:'search',optional:true,extra:'data-table-filter',placeholder:'Name or email'})}</div>
      <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Account access</th></tr></thead><tbody>
      ${model.accounts.map(item => `<tr data-filter-row data-search="${esc((item.first + ' ' + item.last + ' ' + item.email).toLowerCase())}"><td>${esc(item.first + ' ' + item.last)}</td><td>${esc(item.email)}</td><td>${chip(item.active ? 'Active' : 'Inactive',item.active ? 'good' : 'warn')}</td><td>
      ${button(item.active ? 'Deactivate' : 'Activate','secondary',`type="button" data-action="account" data-id="${esc(item.id)}" data-enable="${item.active ? 'false' : 'true'}"`)}
      </td></tr>`).join('')}</tbody></table></div><p data-no-match hidden>No accounts match your search.</p>`) : empty('No learner accounts have been added yet.')}`;
}

function adminTabs(kind) {
  return `<nav class="admin-tab" aria-label="Content categories">${Object.entries(kinds).map(([key,[label]]) => `<a href="${href('content',key)}" class="button secondary"${key === kind ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
}

function contentManager(model, kind) {
  const [category, singular] = kinds[kind];
  const createLink = link('New ' + singular.toLowerCase(),'edit/' + kind,'');
  return `${heading('Content management','Create, edit, and publish materials for the LureLogic lab.','Administration')}${adminTabs(kind)}
    ${sectionHeading(category,createLink)}
    ${model[kind].length ? `<div class="grid two">${model[kind].map(record => {
      const item = record.draft ?? record.published;
      return panel(`<div class="meta-strip">${record.published ? chip('Published','good') : ''}${record.draft ? chip('Draft','warn') : ''}</div>
        <h3>${esc(item.title)}</h3>
        ${item.description ? `<p>${esc(item.description)}</p>` : ''}
        <div class="actions">${link('Edit ' + singular.toLowerCase(),'edit/' + kind + '/' + record.id)}</div>`,'card');
    }).join('')}</div>` : empty('No items in this collection yet.')}`;
}

let questionSerial = 0;
function questionEditor(value = {}, index) {
  const id = questionSerial++;
  const names = ['A','B','C','D'];
  return `<fieldset class="panel stack" data-question="${id}"><legend>Question ${index + 1}</legend>
    ${field('prompt-' + id,'Question text',{value:value.prompt,extra:'maxlength="400"'})}
    <div class="grid two">${names.map((name, choice) => field('choice-' + id + '-' + choice,'Choice ' + name,{value:value.choices?.[choice],extra:'maxlength="180"'})).join('')}</div>
    ${field('correct-' + id,'Correct answer',{choices:[['','Choose the correct answer'],...names.map((name,choice) => [choice,'Choice ' + name])],value:value.correct ?? ''})}
    ${field('explanation-' + id,'Explanation',{type:'textarea',value:value.explanation,rows:3,extra:'maxlength="1200"'})}
    <div class="form-end">${button('Remove question','ghost','type="button" data-action="remove-question"')}</div></fieldset>`;
}

function contentEditor({overview, record, kind}) {
  const [, singular] = kinds[kind];
  const value = record?.draft ?? record?.published ?? {};
  let fields = '';
  if (kind === 'modules') {
    fields = `<div class="grid two">${field('category','Topic',{value:value.category,extra:'maxlength="50"'})}${field('minutes','Reading time in minutes',{type:'number',value:value.minutes ?? 5,extra:'min="1" max="90"'})}</div>
      ${field('description','Summary',{value:value.description,extra:'maxlength="300"'})}
      ${field('lesson','Lesson text',{type:'textarea',value:value.lesson,rows:8,extra:'maxlength="12000"'})}
      ${field('example','Worked example',{type:'textarea',value:value.example,extra:'maxlength="2500"'})}`;
  } else if (kind === 'quizzes') {
    const active = overview.modules.filter(item => item.published);
    fields = `${field('moduleId','Learning module',{choices:[['','Choose a published module'],...active.map(item => [item.id,item.published.title])],value:value.moduleId})}
      <div class="stack" id="questions">${(value.questions ?? [{}]).map(questionEditor).join('')}</div>
      <div class="form-end">${button('Add question','secondary','type="button" data-action="add-question"')}</div>`;
  } else if (kind === 'scenarios') {
    fields = `${field('channel','Channel',{value:value.channel,placeholder:'Email, text message, or another channel',extra:'maxlength="50"'})}
      ${field('example','Scenario text',{type:'textarea',value:value.example,rows:7,extra:'maxlength="5000"'})}
      ${field('answer','Correct classification',{choices:[['','Choose a classification'],...classification],value:value.answer})}
      ${field('explanation','Explanation',{type:'textarea',value:value.explanation,extra:'maxlength="2500"'})}`;
  } else {
    fields = `${field('description','Description',{type:'textarea',value:value.description,extra:'maxlength="500"'})}
      ${field('link','External link',{type:'url',value:value.link,placeholder:'https://example.gov/resource',hint:'Leave this empty to publish a standalone tip.',optional:true,extra:'maxlength="2048"'})}`;
  }
  const title = (record ? 'Edit ' : 'New ') + singular.toLowerCase();
  const description = kind === 'modules' ? 'Save a draft for later or publish the lesson. Saving a draft keeps the last published version visible to learners.' : 'Save to publish these changes.';
  return `${heading(title,description,'Content management')}<div class="narrow">
    ${panel(form('content', `${field('title','Title',{value:value.title,extra:'maxlength="100"'})}
      ${fields}<div class="actions">
      ${button(kind === 'resources' ? 'Save resource' : 'Save and publish','','type="submit" value="publish"')}
      ${kind === 'modules' ? button('Save draft','secondary','type="submit" value="draft"') : ''}
      ${link('Cancel','content/' + kind,'ghost')}
      ${kind === 'resources' && record ? button('Remove resource','danger','type="button" data-action="delete-resource"') : ''}
      </div>`))}</div>`;
}

async function pageModel(page, extra, id) {
  if (page === 'demo') return api('demo/scenarios');
  if (page === 'database') return api('demo/entries');
  if (page === 'admin-database') return api('admin/database');
  if (page === 'resources') return (await api('resources')).resources;
  if (page === 'scan-details') return api('scan/' + encode(extra) + '/' + encode(id));
  if (['dashboard','learn','quizzes','history','practice','reports'].includes(page)) return api('overview');
  if (page === 'lesson') {
    const [item, overview] = await Promise.all([api('modules/' + encode(extra)),api('overview')]);
    return {item,overview};
  }
  if (page === 'quiz') return api('quizzes/' + encode(extra));
  if (page === 'feedback') return api('attempts/' + encode(extra));
  if (page === 'scenario') return api('scenarios/' + encode(extra));
  if (page === 'report') return api('reports/' + encode(extra));
  if (page === 'admin-report') return api('admin/reports/' + encode(extra));
  if (['admin','admin-reports','accounts','content','edit'].includes(page)) {
    const overview = await api('admin');
    if (page !== 'edit') return overview;
    if (!Object.hasOwn(kinds,extra)) throw new Error('This content category is unavailable.');
    const record = id ? overview[extra].find(item => item.id === id) : null;
    if (id && !record) throw new Error('This item is currently unavailable.');
    return {overview,record,kind:extra};
  }
  return null;
}

function pageContent(page, extra, model) {
  switch (page) {
    case 'home': return home();
    case 'demo': return demoChallenge(model);
    case 'database': return databaseDemo(model,state.account?.role === 'admin');
    case 'admin-database': return databaseAdmin(model);
    case 'register': case 'signin': case 'setup': return auth(page);
    case 'resources': return resources(model);
    case 'dashboard': return dashboard(model);
    case 'email': case 'url': return scanner(page);
    case 'scan-details': return scanDetails(model,extra);
    case 'learn': return learning(model);
    case 'lesson': return lesson(model);
    case 'quizzes': return quizIndex(model);
    case 'quiz': return quiz(model);
    case 'history': return quizHistory(model);
    case 'feedback': return feedback(model);
    case 'practice': return practice(model);
    case 'scenario': return scenario(model);
    case 'reports': return reportList(model,false);
    case 'submit': return submitReport();
    case 'report': return report(model,false);
    case 'admin': return adminDashboard(model);
    case 'admin-reports': return reportList(model,true);
    case 'admin-report': return report(model,true);
    case 'accounts': return accounts(model);
    case 'content': return contentManager(model,Object.hasOwn(kinds,extra) ? extra : 'modules');
    case 'edit': return contentEditor(model);
    default: return heading('Page unavailable','Choose a page from the navigation.');
  }
}

async function load(moveFocus = false) {
  const generation = ++state.generation;
  const requested = parseRoute();
  const page = requested[0] ?? landingFor(state.account);
  if (!state.account && !publicPages.has(page) && (learnerPages.has(page) || adminPages.has(page))) {
    signInRequired(requested,'Sign in to continue.');
    return;
  }
  if (state.account && (['home','signin','register','setup'].includes(page) ||
    (state.account.role === 'admin' && learnerPages.has(page)) || (state.account.role === 'learner' && adminPages.has(page)))) {
    navigate(landingFor(state.account));
    return;
  }
  const extra = requested[1];
  state.route = [page, ...requested.slice(1)];
  const loading = setTimeout(() => {
    if (generation === state.generation) render('<div class="panel" role="status">Loading workspace…</div>');
  }, 250);
  try {
    const model = await pageModel(page,extra,requested[2]);
    if (generation !== state.generation) return;
    state.model = model;
    render(pageContent(page,extra,model));
    state.notice = '';
    if (page === 'email') updateCount();
  } catch (error) {
    if (generation !== state.generation) return;
    if (error.status === 401 && state.account) {
      signInRequired(state.route,'Your session ended. Sign in to continue.');
      return;
    }
    const back = page === 'scan-details' && ['email','url'].includes(extra) ? extra
      : { lesson:'learn', quiz:'quizzes', feedback:'history', scenario:'practice', report:'reports', 'admin-report':'admin-reports' }[page];
    if (back && error.status === 404) {
      navigate(back,error.message,'error');
      return;
    }
    const failure = {
      demo:'Challenge cases could not be loaded. Please try again.',
      database:'Your demo entries could not be loaded. Please try again.',
      'admin-database':'The live database summary could not be loaded. Please try again.',
      dashboard:'Your dashboard activity could not be loaded. Please try again.',
      learn:'Learning modules could not be loaded. Please try again.',
      lesson:'This learning module is unavailable.',
      quizzes:'Quizzes could not be loaded. Please try again.',
      quiz:'Quiz questions could not be loaded. Please try again.',
      history:'Unable to load quiz history. Please try again later.',
      feedback:'Quiz feedback could not be loaded.',
      practice:'Practice scenarios could not be loaded. Please try again.',
      scenario:'The practice scenario could not be loaded. Please try again.',
      reports:'Your reports could not be loaded. Please try again.',
      report:'This report could not be loaded. Please try again.',
      'admin-reports':'Submitted reports could not be loaded. Please try again.',
      'admin-report':'The report details could not be loaded. Please try again.',
      resources:'Public resources could not be loaded. Please try again.',
      'scan-details':'Safety guidance could not be loaded. Please try again.',
    };
    const message = (!error.status || error.status >= 500) && failure[page] ? failure[page] : error.message;
    render(heading('This page could not load',message) + link(back ? 'Back to the list or tool' : 'Return to overview',back ?? landingFor(state.account)) + button('Try again','ghost','type="button" data-action="reload"'));
    state.notice = '';
  } finally {
    clearTimeout(loading);
  }
  if (moveFocus) {
    window.scrollTo(0,0);
    document.getElementById('main-content')?.focus({preventScroll:true});
  }
}

function formMessage(form, text, tone = 'error') {
  const message = form.querySelector('.form-message');
  message.innerHTML = `<div class="callout ${tone}" role="${tone === 'error' ? 'alert' : 'status'}">${esc(text)}</div>`;
}

function pageMessage(text, tone = 'error') {
  document.querySelector('#notice').innerHTML = `<div class="callout ${tone}" role="${tone === 'error' ? 'alert' : 'status'}">${esc(text)}</div>`;
}

function resetErrors(form) {
  form.querySelectorAll('[aria-invalid=true]').forEach(control => control.removeAttribute('aria-invalid'));
  form.querySelectorAll('.field-error, .form-message').forEach(item => item.textContent = '');
}

function showError(form,error) {
  if (error.status === 401 && state.account) {
    signInRequired(state.route,'Your session ended. Sign in to continue.');
    return;
  }
  let first;
  for (const [key,message] of Object.entries(error.fields ?? {})) {
    const field = form.elements.namedItem(key);
    if (!field?.setAttribute) continue;
    field.setAttribute('aria-invalid','true');
    form.querySelector('#error-' + key).textContent = message;
    first ??= field;
  }
  const failures = {
    register:'We couldn’t create your account. Please try again.',
    scan:state.route[0] === 'url' ? 'Unable to assess the URL at this time.' : 'Unable to assess the submitted content.',
    'review-section':'Unable to save your progress. Please try again.',
    complete:'Unable to save your progress. Please try again.',
    quiz:'Your quiz attempt could not be saved.',
    classify:'The answer could not be saved. Please try again.',
    'submit-report':'Your report could not be submitted. Please try again.',
    'report-status':'The report status could not be saved. Please try again.',
    'report-note':'The review note could not be saved.',
    content:state.model?.kind === 'modules' ? 'Unable to save the training module. Please try again.'
      : state.model?.kind === 'quizzes' ? 'The quiz could not be saved. Please try again.'
      : state.model?.kind === 'scenarios' ? 'The practice scenario could not be saved or published. Please try again.'
      : 'Unable to save changes. Please try again.',
  };
  const message = (!error.status || error.status >= 500) && failures[form.dataset.form] ? failures[form.dataset.form] : error.message;
  formMessage(form,message);
  first?.focus();
}

function finishSignIn(account) {
  state.account = account;
  state.scan = {};
  const destination = state.returnTo;
  state.returnTo = '';
  const allowed = account.role === 'admin' ? adminPages : learnerPages;
  navigate(allowed.has(destination.split('/')[0]) ? destination : landingFor(account));
}

async function submitForm(form, submitter) {
  const values = Object.fromEntries(new FormData(form));
  const [page, id] = state.route;
  const model = state.model;
  const generation = state.generation;
  const action = form.dataset.form;
  if (action === 'demo-answer') {
    const scenarioId = model.scenarios[state.demo.index].id;
    const choice = submitter?.value;
    const pending = state.demo.request;
    if (!pending || pending.scenarioId !== scenarioId || pending.choice !== choice) {
      state.demo.request = { scenarioId, choice, id:crypto.randomUUID() };
    }
    const submission = state.demo.request;
    const result = await api('demo/entries',submission);
    try { localStorage.setItem('lurelogic-demo-update',submission.id); } catch { /* Cross-tab updates are optional. */ }
    if (generation === state.generation) {
      state.demo.result = result;
      render(demoChallenge(model));
      document.getElementById('demo-feedback')?.focus();
    }
    return;
  }
  if (action === 'signin') {
    const {account} = await api('login',values);
    finishSignIn(account);
    return;
  }
  if (action === 'register' || action === 'setup') {
    const result = await api(action,values);
    if (generation === state.generation) {
      form.outerHTML = `<div class="stack"><div class="callout success" role="status">${esc(result.message)}</div><div class="actions">${link('Sign in','signin','')}</div></div>`;
    }
    return;
  }
  if (action === 'scan') {
    const result = await api('scan/' + page,values);
    if (generation === state.generation) {
      state.scan[page] = { value:values.value, assessment:result };
      document.querySelector('#scan-result').innerHTML = scanResult(result,page);
    }
    return;
  }
  if (action === 'review-section') {
    const { section } = form.dataset;
    const result = await api('modules/' + encode(id) + '/review',{section,contentHash:model.item.contentHash});
    if (generation === state.generation) {
      model.item.reviewed.push(section);
      model.item[section] = result.text;
      document.getElementById('review-' + section).outerHTML = lessonSection(model.item,section);
      document.querySelector('#review-' + section + ' h2').focus();
    }
    return;
  }
  if (action === 'complete') {
    const result = await api('modules/' + encode(id),{contentHash:model.item.contentHash});
    if (generation === state.generation) navigate('lesson/' + id,result.message);
    return;
  }
  if (action === 'quiz') {
    const answers = model.questions.map((_, index) => values['q' + index] === undefined ? null : Number(values['q' + index]));
    const result = await api('quizzes/' + encode(id),{answers,revision:model.revision});
    if (generation === state.generation) navigate('feedback/' + result.id);
    return;
  }
  if (action === 'classify') {
    const result = await api('scenarios/' + encode(id),{selected:values.choice,revision:model.revision});
    if (generation === state.generation) document.querySelector('#practice-result').innerHTML = panel(`<div class="meta-strip">${chip(result.correct ? 'Correct' : 'Try again',result.correct ? 'good' : 'warn')}</div><h2>Correct classification · ${esc(result.answer)}</h2><p>${esc(result.explanation)}</p>`);
    return;
  }
  if (action === 'submit-report') {
    const result = await api('reports',values);
    if (generation === state.generation) navigate('report/' + result.id,'Your report has been submitted successfully. Tracking number ' + result.tracking + '.');
    return;
  }
  if (action === 'report-status' || action === 'report-note') {
    const result = await api('admin/reports/' + encode(id),{...values, action:action === 'report-status' ? 'status' : 'note'},'PUT');
    if (generation === state.generation) {
      if (action === 'report-status') {
        const tag = document.querySelector('#main-content .meta-strip .tag');
        tag.outerHTML = chip(values.status,values.status === 'Reviewed' ? 'good' : '');
        form.querySelector('option[value=""]')?.remove();
      }
      formMessage(form,result.message,'success');
    }
    return;
  }
  if (action === 'content') {
    const {kind,record} = model;
    if (kind === 'quizzes') {
      values.questions = [...form.querySelectorAll('[data-question]')].map(question => {
        const id = question.dataset.question;
        return { prompt:values['prompt-' + id], choices:[0,1,2,3].map(index => values['choice-' + id + '-' + index]),
          correct:values['correct-' + id] === '' ? null : Number(values['correct-' + id]), explanation:values['explanation-' + id] };
      });
      for (const key of Object.keys(values)) {
        if (/^(prompt|choice|correct|explanation)-/.test(key)) delete values[key];
      }
    }
    const path = 'admin/content/' + kind + (record ? '/' + encode(record.id) : '');
    const result = await api(path,{...values,revision:record?.revision ?? 0,mode:submitter?.value ?? 'publish'},record ? 'PUT' : 'POST');
    if (generation === state.generation) navigate('content/' + kind,result.message);
  }
}

function updateCount() {
  const input = document.querySelector('[data-count]');
  if (!input) return;
  const count = [...input.value].length;
  const meter = document.querySelector('#scan-count');
  meter.textContent = count.toLocaleString() + ' / 10,000 characters';
  meter.classList.toggle('exceeded',count > 10000);
}

function filterRows() {
  const query = document.querySelector('#field-search').value.toLowerCase().trim();
  const status = document.querySelector('#field-filterStatus')?.value ?? '';
  const rows = [...document.querySelectorAll('[data-filter-row]')];
  for (const row of rows) row.hidden = !row.dataset.search.includes(query) || Boolean(status && row.dataset.status !== status);
  document.querySelector('[data-no-match]').hidden = rows.some(row => !row.hidden);
}

function questionControls() {
  const questions = [...document.querySelectorAll('[data-question]')];
  questions.forEach((item,index) => {
    item.querySelector('legend').textContent = 'Question ' + (index + 1);
    item.querySelector('[data-action=remove-question]').disabled = questions.length === 1;
  });
  document.querySelector('[data-action=add-question]').disabled = questions.length >= 12;
}

root.addEventListener('submit',async event => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  if (form.dataset.saving) return;
  resetErrors(form);
  const submitter = event.submitter;
  form.dataset.saving = 'true';
  const buttons = [...form.querySelectorAll('button')].filter(button => !button.disabled);
  buttons.forEach(button => { button.disabled = true; });
  try { await submitForm(form,submitter); }
  catch (error) { if (form.isConnected) showError(form,error); }
  finally {
    delete form.dataset.saving;
    buttons.forEach(button => { button.disabled = false; });
    if (form.isConnected && document.querySelector('#questions')) questionControls();
  }
});

root.addEventListener('input',event => {
  const input = event.target;
  if (input.getAttribute('aria-invalid') === 'true') {
    input.removeAttribute('aria-invalid');
    document.getElementById('error-' + input.name).textContent = '';
  }
  if (input.hasAttribute('data-password')) {
    document.querySelectorAll('[data-password-rule]').forEach((rule,index) => rule.classList.toggle('met',passRules[index][1](input.value)));
  }
  if (input.hasAttribute('data-count')) updateCount();
  if (input.hasAttribute('data-table-filter')) filterRows();
});

let refreshSequence = 0;
async function refreshDatabase(userRequested = false) {
  const [page] = state.route;
  if (page !== 'database' && page !== 'admin-database') return;
  const refresh = ++refreshSequence;
  const generation = state.generation;
  const previous = document.querySelector('[data-action="refresh-db"]');
  if (previous && userRequested) previous.disabled = true;
  try {
    const model = await pageModel(page);
    if (generation !== state.generation || refresh !== refreshSequence) return;
    state.model = model;
    if (page === 'database') document.getElementById('live-feed').outerHTML = demoEntries(model);
    else render(databaseAdmin(model));
    document.getElementById('db-announcement').textContent = 'Database refreshed.';
    if (userRequested) document.querySelector('[data-action="refresh-db"]')?.focus();
  } catch (error) {
    if (generation !== state.generation || refresh !== refreshSequence) return;
    if (error.status === 401 && state.account) {
      signInRequired(state.route,'Your session ended. Sign in to continue.');
    } else if (userRequested) {
      pageMessage('Database entries could not be refreshed. Please try again.');
    }
  } finally {
    if (previous) previous.disabled = false;
  }
}

window.addEventListener('storage',event => {
  if (state.route[0] === 'database' && event.key === 'lurelogic-demo-update') refreshDatabase();
});

root.addEventListener('click',async event => {
  const element = event.target.closest('[data-action]');
  if (!element) return;
  const action = element.dataset.action;
  if (action === 'refresh-db') {
    await refreshDatabase(true);
    return;
  }
  if (action === 'next-demo') {
    state.demo.index = (state.demo.index + 1) % state.model.scenarios.length;
    state.demo.result = null;
    state.demo.request = null;
    render(demoChallenge(state.model));
    document.getElementById('demo-case')?.focus();
    return;
  }
  if (action === 'open-resource') {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = window.open('about:blank','_blank');
    if (!target) {
      pageMessage('Your browser could not open the resource. Allow new tabs for LureLogic and try again.');
      return;
    }
    target.opener = null;
    target.document.body.textContent = 'Checking the educational resource…';
    try {
      const result = await api('resources/' + encode(element.dataset.id) + '/open',{});
      if (target.closed) {
        if (element.isConnected) pageMessage('The resource tab closed before it could load. Try opening it again.');
      } else {
        target.location.replace(result.link);
      }
    } catch (error) {
      target.close();
      if (element.isConnected) pageMessage(error.message);
    }
    return;
  }
  if (action === 'sample') {
    const input = document.querySelector('#field-value');
    input.value = samples[state.route[0]];
    input.focus();
    updateCount();
    return;
  }
  if (action === 'reload') { load(); return; }
  if (action === 'add-question' || action === 'remove-question') {
    const questions = document.querySelector('#questions');
    if (action === 'add-question') questions.insertAdjacentHTML('beforeend',questionEditor({},questions.children.length));
    else element.closest('[data-question]').remove();
    questionControls();
    if (action === 'add-question') questions.lastElementChild.querySelector('input').focus();
    return;
  }
  element.disabled = true;
  try {
    if (action === 'sample-role') {
      const {account} = await api('classroom-role/' + element.dataset.role,{});
      finishSignIn(account);
    } else if (action === 'signout') {
      const result = await api('logout',{});
      state.account = null;
      state.scan = {};
      state.returnTo = '';
      navigate(result.expired ? 'signin' : 'home','You signed out.');
    } else if (action === 'account') {
      const active = element.dataset.enable === 'true';
      if (!active && !window.confirm('Deactivate this learner account and end its current sessions?')) return;
      const result = await api('admin/accounts/' + encode(element.dataset.id),{active},'PUT');
      if (element.isConnected) navigate('accounts',result.message);
    } else if (action === 'delete-resource') {
      if (!window.confirm('Remove this resource from the public list?')) return;
      const { record } = state.model;
      const result = await api('admin/content/resources/' + encode(record.id),{revision:record.revision},'DELETE');
      if (element.isConnected) navigate('content/resources',result.message);
    }
  } catch (error) {
    if (error.status === 401 && state.account) {
      signInRequired(state.route,'Your session ended. Sign in to continue.');
    } else if (element.isConnected) {
      const failures = { signout:'Unable to sign out. Please try again.', account:'Unable to save account changes. Please try again.', 'delete-resource':'Unable to save changes. Please try again.' };
      pageMessage((!error.status || error.status >= 500) && failures[action] ? failures[action] : error.message);
    }
  } finally { element.disabled = false; }
});

document.querySelector('.skip').addEventListener('click',event => {
  event.preventDefault();
  document.getElementById('main-content')?.focus();
});

if (['home',undefined].includes(parseRoute()[0])) {
  state.route = ['home'];
  render(home());
} else {
  render('<div class="panel" role="status">Loading LureLogic…</div>');
}
try {
  state.account = (await api('session')).account;
} catch (error) {
  state.account = null;
  state.notice = 'Account services could not connect. Refresh to try again.';
}
window.addEventListener('hashchange',() => load(true));
await load();
