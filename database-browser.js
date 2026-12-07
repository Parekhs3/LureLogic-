import worker from './classroom-worker.js';
import schema from './schema.js';

const namespace = 'lurelogic-classroom:' + new URL('.',import.meta.url).pathname;
const sessionKey = namespace + ':session';
const setupKey = 'classroom-local-setup';
const password = 'ClassroomDemo2026!';
const samplePhone = '(201) -555- 0142';
const sampleAccounts = {
  learner: {first:'Avery',last:'Demo',email:'learner@example.test'},
  admin: {first:'Sam',last:'Reviewer',email:'admin@example.test'},
};
let queued = Promise.resolve();
let memoryCookie = '';
let idb;
let sqlite;

export function sqliteAdapter(database) {
  const read = (sql,args) => {
    const statement = database.prepare(sql,args);
    const results = [];
    try { while (statement.step()) results.push(statement.getAsObject()); }
    finally { statement.free(); }
    return results;
  };
  return {
    prepare(sql) {
      return { bind(...args) {
        return {
          first: () => read(sql,args)[0] ?? null,
          all: () => ({results:read(sql,args)}),
          run: () => {
            database.run(sql,args);
            return {meta:{changes:database.getRowsModified()}};
          },
        };
      } };
    },
    batch(statements) {
      database.run('BEGIN');
      try {
        const result = statements.map(statement => statement.run());
        database.run('COMMIT');
        return result;
      } catch (error) {
        database.run('ROLLBACK');
        throw error;
      }
    },
  };
}

function initializeStorage() {
  idb ??= new Promise((resolve,reject) => {
    const request = indexedDB.open(namespace,1);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return idb;
}

async function storageAccess(mode, value) {
  const storage = await initializeStorage();
  return new Promise((resolve,reject) => {
    const transaction = storage.transaction('state',mode);
    const store = transaction.objectStore('state');
    const request = mode === 'readonly' ? store.get('database') : store.put(value,'database');
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = transaction.onerror = () => reject(transaction.error ?? request.error);
  });
}

function internalRequest(path, options, origin, cookie = '') {
  const request = new Request(origin + '/api/' + path,options);
  const headers = new Headers(options.headers);
  if (cookie) headers.set('x-lurelogic-classroom-cookie',cookie);
  return {url:request.url,method:request.method,headers,body:request.body};
}

const jsonPost = payload => ({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});

async function seed(db, origin) {
  for (const [role, account] of Object.entries(sampleAccounts)) {
    const path = role === 'admin' ? 'setup' : 'register';
    const options = jsonPost({...account,phone:samplePhone,password,setup:setupKey});
    const response = await worker.fetch(internalRequest(path,options,origin),{DB:db,ADMIN_SETUP_KEY:setupKey});
    if (!response.ok) throw new Error('The sample accounts could not be created.');
  }
}

function getCookie() {
  try { return sessionStorage.getItem(sessionKey) ?? memoryCookie; }
  catch { return memoryCookie; }
}

function setCookie(cookie) {
  memoryCookie = /Max-Age=0\b/.test(cookie) ? '' : cookie.split(';')[0];
  try { sessionStorage.setItem(sessionKey,memoryCookie); } catch { /* Keep the session for this tab. */ }
}

function safeRegistration(options) {
  const value = JSON.parse(options.body);
  if (!/^[^@\s]+@(?:example\.(?:com|net|org|test))$/i.test(String(value.email ?? '').trim())) {
    return Response.json({message:'Use a fictional address such as avery@example.test.',fields:{email:'Use a fictional address ending in @example.test.'}},{status:400});
  }
  if (value.phone !== samplePhone) {
    return Response.json({message:'Use the sample phone number shown in the form.',fields:{phone:'Enter (201) -555- 0142.'}},{status:400});
  }
  return null;
}

async function perform(path, options) {
  const role = path.startsWith('classroom-role/') ? path.split('/')[1] : null;
  if (role) {
    if (!Object.hasOwn(sampleAccounts,role)) return Response.json({message:'Choose a sample role.'},{status:400});
    path = 'login';
    options = {...jsonPost({email:sampleAccounts[role].email,password}),headers:{...options.headers,'Content-Type':'application/json'}};
  } else if (path === 'register' && options.method === 'POST') {
    const invalid = safeRegistration(options);
    if (invalid) return invalid;
  }
  sqlite ??= globalThis.initSqlJs({locateFile:file => new URL('vendor/' + file,import.meta.url).href});
  const SQL = await sqlite;
  const existing = await storageAccess('readonly');
  const database = new SQL.Database(existing);
  database.run('PRAGMA foreign_keys = ON');
  const db = sqliteAdapter(database);
  const origin = location.origin;
  try {
    if (!existing) {
      for (const migration of schema) database.run(migration);
      await seed(db,origin);
    }
    const response = await worker.fetch(internalRequest(path,options,origin,getCookie()),{DB:db});
    if (!existing || options.method !== 'GET') await storageAccess('readwrite',database.export());
    const cookie = response.headers.get('x-lurelogic-classroom-session');
    if (cookie) setCookie(cookie);
    return response;
  } finally {
    database.close();
  }
}

export function browserFetch(path, options) {
  const run = () => navigator.locks
    ? navigator.locks.request(namespace,() => perform(path,options))
    : perform(path,options);
  const pending = queued.then(run);
  queued = pending.catch(() => {});
  return pending;
}
