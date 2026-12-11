// Login: verify the account, record the login, open the survey.
const loginForm = document.getElementById("loginForm");
const formMessage = document.getElementById("formMessage");
const loginButton = loginForm.querySelector("button[type=submit]");

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

// Returns the matching customer, or null if the details are wrong.
async function verifyAccount(identifier, password) {
  const id = identifier.toLowerCase();
  const customer = readList(KEYS.customers)
    .find((c) => c.email === id || c.username.toLowerCase() === id);
  if (!customer) return null;
  const saved = readList(KEYS.credentials)
    .find((c) => c.customerId === customer.customerId);
  if (!saved) return null;
  const hash = await hashPassword(password, saved.salt);
  return hash === saved.passwordHash ? customer : null;
}

// Add a history entry and update the customer's last login.
function recordLogin(customerId) {
  const { date, time } = currentDateTime();
  addRecord(KEYS.logins, { loginId: generateId("LOGIN"), customerId, loginDate: date, loginTime: time });
  const customers = readList(KEYS.customers).map((c) =>
    c.customerId === customerId ? { ...c, lastLoginDate: date, lastLoginTime: time } : c
  );
  writeList(KEYS.customers, customers);
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const identifier = loginForm.elements.identifier.value.trim();
  const password = loginForm.elements.password.value;
  if (!identifier || !password) {
    showMessage("Enter your email or username and your password.", "failure");
    return;
  }

  loginButton.disabled = true;
  showMessage("Checking...", "");
  try {
    const customer = await verifyAccount(identifier, password);
    if (!customer) {
      // Same message for both cases, so accounts are not revealed.
      showMessage("Invalid email/username or password.", "failure");
      loginButton.disabled = false;
      return;
    }
    recordLogin(customer.customerId);
    startSession(customer.customerId, loginForm.elements.remember.checked);
    showMessage("Login successful! Opening the survey...", "success");
    setTimeout(() => { window.location.href = "survey.html"; }, 1000);
  } catch (error) {
    console.error(error);
    showMessage("Login failed. Use Live Server or HTTPS, and allow browser storage.", "failure");
    loginButton.disabled = false;
  }
});

// A static site cannot send reset emails or verify who is asking.
document.getElementById("forgotLink").addEventListener("click", () => {
  showMessage("Password reset needs a server, so it is not available in this demo. You can register a new account.", "");
});
