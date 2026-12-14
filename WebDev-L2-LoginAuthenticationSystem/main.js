const USERS_KEY = 'northstar.demo.users.v1';
const SESSION_KEY = 'northstar.demo.session.v1';
const PASSWORD_ITERATIONS = 310000;
const HASH_BITS = 256;
const encoder = new TextEncoder();
const messageElement = document.querySelector('#form-message');

function showMessage(message) {
  if (!messageElement) return;
  messageElement.classList.remove('success-message');
  messageElement.textContent = message;
  messageElement.hidden = message === '';
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function isValidUser(user) {
  return user !== null
    && typeof user === 'object'
    && typeof user.email === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)
    && typeof user.salt === 'string'
    && /^[a-f0-9]{32}$/i.test(user.salt)
    && typeof user.passwordHash === 'string'
    && /^[a-f0-9]{64}$/i.test(user.passwordHash)
    && user.iterations === PASSWORD_ITERATIONS;
}

function readUsers() {
  let serializedUsers;

  try {
    serializedUsers = localStorage.getItem(USERS_KEY);
  } catch {
    showMessage('Browser storage is unavailable. This demo needs local storage to manage accounts.');
    return null;
  }

  if (serializedUsers === null) return [];

  let parsedUsers;

  try {
    parsedUsers = JSON.parse(serializedUsers);
  } catch {
    showMessage('Saved account data could not be read. Clear this demo’s stored data and try again.');
    return null;
  }

  if (!Array.isArray(parsedUsers)) {
    showMessage('Saved account data has an unexpected format. Clear this demo’s stored data and try again.');
    return null;
  }

  return parsedUsers.filter(isValidUser);
}

function writeUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  } catch {
    showMessage('Browser storage could not save this account. Check available storage and try again.');
    return false;
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto is unavailable.');
  }

  const key = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PASSWORD_ITERATIONS,
      hash: 'SHA-256'
    },
    key,
    HASH_BITS
  );
  return new Uint8Array(derivedBits);
}

function hashesMatch(candidate, savedHash) {
  const saved = hexToBytes(savedHash);
  if (candidate.length !== saved.length) return false;

  let difference = 0;
  for (let index = 0; index < candidate.length; index += 1) {
    difference |= candidate[index] ^ saved[index];
  }
  return difference === 0;
}

function createSalt() {
  if (!window.crypto || !window.crypto.getRandomValues) {
    throw new Error('Secure random values are unavailable.');
  }

  return window.crypto.getRandomValues(new Uint8Array(16));
}

function readSessionEmail() {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    showMessage('Browser session storage is unavailable. Enable it and reload this page.');
    return null;
  }
}

function findUserByEmail(users, email) {
  return users.find((user) => user.email === email);
}

function setupLogin() {
  const form = document.querySelector('#login-form');
  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;
  const registered = new URLSearchParams(window.location.search).get('registered');

  if (registered === '1') {
    showMessage('Account created. Sign in with your new credentials.');
    messageElement.classList.add('success-message');
  }

  const sessionEmail = readSessionEmail();
  if (sessionEmail) {
    const users = readUsers();
    if (users && findUserByEmail(users, sessionEmail)) {
      window.location.replace('dashboard.html');
      return;
    }

    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      showMessage('Could not clear the expired session. Close and reopen this tab to continue.');
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    showMessage('');

    const email = normalizeEmail(emailInput.value);
    const password = passwordInput.value;

    if (!email || !password) {
      showMessage('Enter your email address and password.');
      return;
    }

    if (!emailInput.validity.valid) {
      showMessage('Enter a valid email address.');
      emailInput.focus();
      return;
    }

    const users = readUsers();
    if (!users) return;

    const user = findUserByEmail(users, email);
    if (!user) {
      showMessage('Email or password is incorrect.');
      return;
    }

    let candidateHash;
    try {
      candidateHash = await hashPassword(password, hexToBytes(user.salt));
    } catch {
      showMessage('Secure password checking is unavailable in this browser. Open the app on localhost or HTTPS and try again.');
      return;
    }

    if (!hashesMatch(candidateHash, user.passwordHash)) {
      showMessage('Email or password is incorrect.');
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, user.email);
    } catch {
      showMessage('Could not create a browser session. Enable session storage and try again.');
      return;
    }

    window.location.assign('dashboard.html');
  });
}

function setupRegistration() {
  const form = document.querySelector('#register-form');
  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    showMessage('');

    const email = normalizeEmail(emailInput.value);
    const password = passwordInput.value;

    if (!email || !password) {
      showMessage('Enter an email address and password.');
      return;
    }

    if (!emailInput.validity.valid) {
      showMessage('Enter a valid email address.');
      emailInput.focus();
      return;
    }

    if (password.length < 8 || !/\d/.test(password)) {
      showMessage('Use at least 8 characters and include at least 1 number.');
      passwordInput.focus();
      return;
    }

    const users = readUsers();
    if (!users) return;

    if (findUserByEmail(users, email)) {
      showMessage('An account with that email already exists.');
      emailInput.focus();
      return;
    }

    let salt;
    let passwordHash;

    try {
      salt = createSalt();
      passwordHash = await hashPassword(password, salt);
    } catch {
      showMessage('Secure password hashing is unavailable in this browser. Open the app on localhost or HTTPS and try again.');
      return;
    }

    const newUser = {
      email,
      salt: bytesToHex(salt),
      passwordHash: bytesToHex(passwordHash),
      iterations: PASSWORD_ITERATIONS
    };

    if (!writeUsers([...users, newUser])) return;
    window.location.assign('index.html?registered=1');
  });
}

function setupDashboard() {
  const dashboardContent = document.querySelector('#dashboard-content');
  const accountEmail = document.querySelector('#account-email');
  const logoutButton = document.querySelector('#logout-button');
  const sessionEmail = readSessionEmail();

  if (!sessionEmail) {
    showMessage('No active demo session. Returning to sign in...');
    window.setTimeout(() => window.location.replace('index.html'), 700);
    return;
  }

  const users = readUsers();
  const user = users && findUserByEmail(users, sessionEmail);

  if (!user) {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      showMessage('The session is invalid and could not be cleared. Return to sign in.');
    }
    showMessage('No active demo session. Returning to sign in...');
    window.setTimeout(() => window.location.replace('index.html'), 700);
    return;
  }

  accountEmail.textContent = user.email;
  dashboardContent.hidden = false;
  showMessage('');

  logoutButton.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      showMessage('Could not clear the demo session. Close this tab to end it.');
      return;
    }

    window.location.replace('index.html');
  });
}

switch (document.body.dataset.page) {
  case 'login':
    setupLogin();
    break;
  case 'register':
    setupRegistration();
    break;
  case 'dashboard':
    setupDashboard();
    break;
}