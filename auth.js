/**
 * Aurora Auth — Client-Side Authentication & Validation Logic
 *
 * Note: This repository uses browser localStorage and client-side hashing
 * so the demo runs statically on GitHub Pages with zero backend setup.
 * For production apps, replace these methods with real API requests over HTTPS.
 */
(function (global) {
  "use strict";

  const STORAGE_KEYS = {
    USERS: "aurora_auth_users_v1",
    SESSION: "aurora_auth_session_v1",
    REMEMBERED_EMAIL: "aurora_auth_remembered_email_v1",
    THEME: "aurora_auth_theme_v1",
  };

  const DEMO_CREDENTIALS = {
    name: "Aurora Demo",
    email: "demo@aurora.dev",
    password: "Aurora@2026",
  };

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /**
   * Hash a string with Web Crypto SHA-256 when available; fall back to a
   * lightweight deterministic digest if opened over file:// without subtle crypto.
   */
  async function hashPassword(password) {
    const input = `aurora-salt::${password}`;
    if (global.crypto && global.crypto.subtle && global.TextEncoder) {
      const bytes = new global.TextEncoder().encode(input);
      const digest = await global.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }

    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `fallback-${(hash >>> 0).toString(16)}`;
  }

  function readJson(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function removeStorage(key) {
    try {
      global.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors gracefully
    }
  }

  function isValidEmail(email) {
    return EMAIL_REGEX.test(String(email || "").trim());
  }

  function evaluatePasswordStrength(password) {
    const value = String(password || "");
    const rules = {
      length: value.length >= 8,
      uppercase: /[A-Z]/.test(value),
      number: /\d/.test(value),
      symbol: /[^A-Za-z0-9]/.test(value),
    };

    const score = Object.values(rules).filter(Boolean).length;
    const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];

    return {
      score,
      label: value.length === 0 ? "Password strength" : labels[score],
      rules,
    };
  }

  async function ensureDemoUser() {
    const users = readJson(STORAGE_KEYS.USERS, []);
    const exists = users.some(
      (u) => u.email.toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase()
    );

    if (!exists) {
      const passwordHash = await hashPassword(DEMO_CREDENTIALS.password);
      users.push({
        id: "user-demo-01",
        name: DEMO_CREDENTIALS.name,
        email: DEMO_CREDENTIALS.email,
        passwordHash,
        createdAt: new Date().toISOString(),
      });
      writeJson(STORAGE_KEYS.USERS, users);
    }

    return users;
  }

  function delay(ms) {
    return new Promise((resolve) => global.setTimeout(resolve, ms));
  }

  async function signIn({ email, password, remember }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    await delay(420);

    const users = await ensureDemoUser();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    const candidateHash = await hashPassword(password);

    if (!user || user.passwordHash !== candidateHash) {
      throw new Error("Invalid email or password. Try the demo account or create a new one.");
    }

    if (remember) {
      writeJson(STORAGE_KEYS.REMEMBERED_EMAIL, user.email);
    } else {
      removeStorage(STORAGE_KEYS.REMEMBERED_EMAIL);
    }

    const session = {
      userId: user.id,
      name: user.name,
      email: user.email,
      signedInAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.SESSION, session);
    return session;
  }

  async function signUp({ name, email, password }) {
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    await delay(480);

    const users = await ensureDemoUser();
    const duplicate = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (duplicate) {
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeJson(STORAGE_KEYS.USERS, users);

    const session = {
      userId: newUser.id,
      name: newUser.name,
      email: newUser.email,
      signedInAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.SESSION, session);
    return session;
  }

  async function requestPasswordReset(email) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    await delay(380);
    await ensureDemoUser();
    return {
      email: cleanEmail,
      message: `If an account exists for ${cleanEmail}, a password reset link has been simulated.`,
    };
  }

  function signOut() {
    removeStorage(STORAGE_KEYS.SESSION);
  }

  function getSession() {
    return readJson(STORAGE_KEYS.SESSION, null);
  }

  function getRememberedEmail() {
    return readJson(STORAGE_KEYS.REMEMBERED_EMAIL, "");
  }

  async function resetDemoData() {
    removeStorage(STORAGE_KEYS.USERS);
    removeStorage(STORAGE_KEYS.SESSION);
    removeStorage(STORAGE_KEYS.REMEMBERED_EMAIL);
    await ensureDemoUser();
  }

  function getSavedTheme() {
    const saved = readJson(STORAGE_KEYS.THEME, null);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    const prefersLight =
      global.matchMedia && global.matchMedia("(prefers-color-scheme: light)").matches;
    return prefersLight ? "light" : "dark";
  }

  function saveTheme(theme) {
    writeJson(STORAGE_KEYS.THEME, theme);
  }

  global.AuroraAuth = {
    DEMO_CREDENTIALS,
    isValidEmail,
    evaluatePasswordStrength,
    ensureDemoUser,
    signIn,
    signUp,
    requestPasswordReset,
    signOut,
    getSession,
    getRememberedEmail,
    resetDemoData,
    getSavedTheme,
    saveTheme,
  };
})(window);
