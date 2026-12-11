// Admin dashboard. The passphrase gate is a demonstration only:
// anyone with developer tools can still read localStorage.
const ADMIN_KEY = "ecom_admin";
const UNLOCK_KEY = "ecom_adminUnlocked";
const el = (id) => document.getElementById(id);
const isFirstVisit = () => localStorage.getItem(ADMIN_KEY) === null;

// ===== Passphrase gate =====
function showGate() {
  const first = isFirstVisit();
  el("gate").hidden = false;
  el("dashboard").hidden = true;
  el("gateForm").reset();
  el("confirmField").hidden = !first;
  el("gateHelp").textContent = first
    ? "First visit: create an admin passphrase (at least 8 characters)."
    : "Enter the admin passphrase.";
}

function showDashboard() {
  el("gate").hidden = true;
  el("dashboard").hidden = false;
  render();
}

el("gateForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const passphrase = el("passphrase").value;
  const message = el("gateMessage");
  message.textContent = "";
  try {
    if (isFirstVisit()) {
      if (passphrase.length < 8) {
        message.textContent = "Use at least 8 characters.";
        return;
      }
      if (passphrase !== el("confirmPassphrase").value) {
        message.textContent = "Passphrases do not match.";
        return;
      }
      const salt = randomHex(16);
      const hash = await hashPassword(passphrase, salt);
      localStorage.setItem(ADMIN_KEY, JSON.stringify({ salt, hash }));
    } else {
      const saved = JSON.parse(localStorage.getItem(ADMIN_KEY));
      if (await hashPassword(passphrase, saved.salt) !== saved.hash) {
        message.textContent = "Incorrect passphrase.";
        return;
      }
    }
    sessionStorage.setItem(UNLOCK_KEY, "yes");
    el("gateForm").reset();
    showDashboard();
  } catch (error) {
    console.error(error);
    message.textContent = "Could not verify. Use Live Server or HTTPS, and allow browser storage.";
  }
});

// ===== Tables =====
// textContent is used so that typed input is never run as HTML.
function drawTable(id, headings, rows) {
  const table = el(id);
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  headings.forEach((text) => {
    const th = document.createElement("th");
    th.textContent = text;
    head.appendChild(th);
  });
  const body = table.createTBody();
  rows.forEach((values) => {
    const row = body.insertRow();
    values.forEach((value, i) => {
      const cell = row.insertCell();
      cell.textContent = value;
      if (headings[i] === "Suggestions") cell.className = "wrap";
    });
  });
  if (rows.length === 0) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = headings.length;
    cell.textContent = "No matching records.";
  }
}

const stars = (n) => "\u2605".repeat(n) + "\u2606".repeat(5 - n);
const average = (list, key) =>
  list.length ? (list.reduce((sum, item) => sum + item[key], 0) / list.length).toFixed(1) + " / 5" : "-";

function render() {
  try {
    const customers = readList(KEYS.customers);
    const logins = readList(KEYS.logins);
    const feedback = readList(KEYS.feedback);
    const byId = new Map(customers.map((c) => [c.customerId, c]));

    el("totalCustomers").textContent = customers.length;
    el("totalLogins").textContent = logins.length;
    el("totalFeedback").textContent = feedback.length;
    el("avgDesign").textContent = average(feedback, "websiteRating");
    el("avgPerformance").textContent = average(feedback, "websitePerformance");

    const search = el("search").value.trim().toLowerCase();
    const from = el("fromDate").value;
    const to = el("toDate").value;
    const inRange = (date) => (!from || date >= from) && (!to || date <= to);
    const matches = (...values) => values.join(" ").toLowerCase().includes(search);
    const owner = (id) => byId.get(id) || { fullName: "Unknown", username: "", email: "" };

    drawTable("customerTable",
      ["Customer ID", "Full Name", "Username", "Email", "Mobile", "Registered", "Last Login"],
      customers
        .filter((c) => inRange(c.registrationDate) &&
          matches(c.customerId, c.fullName, c.username, c.email, c.mobile))
        .map((c) => [c.customerId, c.fullName, c.username, c.email, c.mobile,
          `${c.registrationDate} ${c.registrationTime}`,
          c.lastLoginDate ? `${c.lastLoginDate} ${c.lastLoginTime}` : "Never"])
        .reverse());

    drawTable("loginTable",
      ["Login ID", "Customer ID", "Full Name", "Date", "Time"],
      logins
        .filter((l) => inRange(l.loginDate) &&
          matches(l.loginId, l.customerId, owner(l.customerId).fullName,
            owner(l.customerId).username, owner(l.customerId).email))
        .map((l) => [l.loginId, l.customerId, owner(l.customerId).fullName, l.loginDate, l.loginTime])
        .reverse());

    const experience = el("experience").value;
    const rating = el("rating").value;
    drawTable("feedbackTable",
      ["Date", "Customer", "Experience", "Design", "Registration", "Availability", "Performance", "Suggestions", "Feedback ID"],
      feedback
        .filter((f) => inRange(f.feedbackDate) &&
          (!experience || f.shoppingExperience === experience) &&
          (!rating || f.websiteRating === Number(rating)) &&
          matches(f.feedbackId, f.customerId, owner(f.customerId).fullName,
            owner(f.customerId).username, owner(f.customerId).email, f.suggestions))
        .map((f) => [`${f.feedbackDate} ${f.feedbackTime}`, owner(f.customerId).fullName,
          f.shoppingExperience, stars(f.websiteRating), f.registrationExperience,
          f.productAvailability, stars(f.websitePerformance), f.suggestions, f.feedbackId])
        .reverse());
    el("dashMessage").textContent =
      from && to && from > to ? "The From date is after the To date." : "";
  } catch (error) {
    console.error(error);
    el("dashMessage").textContent = "The stored data could not be read. It may be damaged.";
  }
}

// ===== Controls =====
const filterIds = ["search", "fromDate", "toDate", "experience", "rating"];
filterIds.forEach((id) => el(id).addEventListener("input", render));
el("clearButton").addEventListener("click", () => {
  filterIds.forEach((id) => { el(id).value = ""; });
  render();
});
el("exportButton").addEventListener("click", () => {
  try { exportData(); } catch (error) {
    console.error(error);
    el("dashMessage").textContent = "Export failed. The stored data could not be read.";
  }
});
el("lockButton").addEventListener("click", () => {
  sessionStorage.removeItem(UNLOCK_KEY);
  showGate();
});
// Refresh if another tab adds records.
window.addEventListener("storage", () => { if (!el("dashboard").hidden) render(); });

if (!isFirstVisit() && sessionStorage.getItem(UNLOCK_KEY) === "yes") showDashboard();
else showGate();
