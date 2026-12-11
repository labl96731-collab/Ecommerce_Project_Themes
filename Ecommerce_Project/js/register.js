// Registration: validate the form, save the customer, go to Login.
const registerForm = document.getElementById("registerForm");
const formMessage = document.getElementById("formMessage");
const submitButton = registerForm.querySelector("button[type=submit]");

// One rule per field. Each returns an error message, or "" if valid.
const rules = {
  fullName: (v) => /^[\p{L}\p{M} .'-]{2,60}$/u.test(v.trim()) ? "" : "Enter your full name (2 to 60 letters).",
  username: (v) => /^[A-Za-z0-9_]{4,20}$/.test(v.trim()) ? "" : "Use 4 to 20 letters, numbers or underscores.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address.",
  mobile: (v) => /^[6-9]\d{9}$/.test(v.trim()) ? "" : "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.",
  password: (v) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/.test(v)
    ? "" : "Use 8+ characters with uppercase, lowercase, number and special character.",
  confirmPassword: (v) => v && v === registerForm.elements.password.value ? "" : "Passwords do not match.",
  terms: (v, input) => input.checked ? "" : "You must accept the Terms and Conditions."
};

function validateField(name) {
  const input = registerForm.elements[name];
  const empty = input.type !== "checkbox" && input.value.trim() === "";
  const message = empty ? "This field is required." : rules[name](input.value, input);
  document.getElementById(name + "Error").textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return message === "";
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

// Check each field when the user leaves it, and while correcting an error.
Object.keys(rules).forEach((name) => {
  const input = registerForm.elements[name];
  input.addEventListener("blur", () => validateField(name));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validateField(name);
  });
  input.addEventListener("change", () => {
    if (input.type === "checkbox") validateField(name);
  });
});

// Re-check the confirmation whenever the password itself changes.
registerForm.elements.password.addEventListener("input", () => {
  if (registerForm.elements.confirmPassword.value) validateField("confirmPassword");
});

function findDuplicate(username, email) {
  const customers = readList(KEYS.customers);
  if (customers.some((c) => c.username.toLowerCase() === username.toLowerCase())) {
    return ["username", "This username is already taken."];
  }
  if (customers.some((c) => c.email === email)) {
    return ["email", "This email is already registered."];
  }
  return null;
}

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("", "");

  // map() runs every rule, so all errors appear at once.
  const results = Object.keys(rules).map(validateField);
  if (results.includes(false)) {
    showMessage("Please correct the highlighted fields.", "failure");
    return;
  }

  const data = registerForm.elements;
  const username = data.username.value.trim();
  const email = data.email.value.trim().toLowerCase();

  submitButton.disabled = true;
  try {
    const salt = randomHex(16);
    const passwordHash = await hashPassword(data.password.value, salt);

    const duplicate = findDuplicate(username, email);
    if (duplicate) {
      const [field, message] = duplicate;
      document.getElementById(field + "Error").textContent = message;
      data[field].setAttribute("aria-invalid", "true");
      showMessage(message, "failure");
      submitButton.disabled = false;
      return;
    }

    const customerId = generateId("CUST");
    const { date, time } = currentDateTime();

    // Save the hash first, so a profile never exists without a password.
    addRecord(KEYS.credentials, { customerId, salt, passwordHash });
    addRecord(KEYS.customers, {
      customerId,
      fullName: data.fullName.value.trim(),
      username,
      email,
      mobile: data.mobile.value.trim(),
      registrationDate: date,
      registrationTime: time,
      lastLoginDate: null,
      lastLoginTime: null
    });

    registerForm.reset();
    showMessage(`Registration successful! Your ID is ${customerId}. Redirecting to Login...`, "success");
    setTimeout(() => { window.location.href = "login.html"; }, 3000);
  } catch (error) {
    console.error(error);
    showMessage("Could not save your registration. Use Live Server or HTTPS, and allow browser storage.", "failure");
    submitButton.disabled = false;
  }
});
