// Shared data layer. All records are JSON text in this browser's localStorage.
// Educational demo only: anyone using this browser can read or edit the data.
const KEYS = {
  customers: "ecom_customers",
  credentials: "ecom_credentials", // password hashes, kept apart from profiles
  logins: "ecom_loginHistory",
  feedback: "ecom_feedback"
};

// Read a list. Throws on damaged data so it is never silently overwritten.
function readList(key) {
  const text = localStorage.getItem(key);
  if (text === null) return [];
  const list = JSON.parse(text);
  if (!Array.isArray(list)) throw new Error("Stored data is damaged: " + key);
  return list;
}

function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Add one record while keeping all earlier ones.
function addRecord(key, record) {
  const list = readList(key);
  list.push(record);
  writeList(key, list);
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(length) {
  return toHex(crypto.getRandomValues(new Uint8Array(length)));
}

// Example: CUST-LX3K9A-4F2A9C
function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${randomHex(3)}`.toUpperCase();
}

function currentDateTime() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  };
}

// Salted PBKDF2 hash using the browser's built-in Web Crypto API.
// Step 3 calls this again with the saved salt to check a login.
async function hashPassword(password, salt) {
  const material = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000 },
    material, 256
  );
  return toHex(new Uint8Array(bits));
}

// ===== Login session =====
// Remember Me: localStorage (7 days). Otherwise: sessionStorage (this tab).
const SESSION_KEY = "ecom_session";

function startSession(customerId, remember) {
  endSession();
  const store = remember ? localStorage : sessionStorage;
  const expires = remember ? Date.now() + 7 * 24 * 60 * 60 * 1000 : null;
  store.setItem(SESSION_KEY, JSON.stringify({ customerId, expires }));
}

function endSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

// Returns the logged-in customer, or null.
function currentCustomer() {
  try {
    const text = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    const session = JSON.parse(text);
    if (!session || (session.expires && Date.now() > session.expires)) return null;
    return readList(KEYS.customers).find((c) => c.customerId === session.customerId) || null;
  } catch {
    return null;
  }
}

// ===== JSON export =====
// Password hashes (KEYS.credentials) are deliberately left out.
function exportData() {
  const data = {
    exportedAt: currentDateTime(),
    customers: readList(KEYS.customers),
    loginHistory: readList(KEYS.logins),
    feedback: readList(KEYS.feedback)
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `ecommerce-data-${data.exportedAt.date}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
