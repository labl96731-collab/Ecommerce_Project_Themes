// Survey page: only logged-in customers may view it.
const customer = currentCustomer();
if (!customer) {
  window.location.replace("login.html");
} else {
  document.getElementById("welcome").textContent =
    `Welcome, ${customer.fullName}! All questions are required.`;
}

const surveyForm = document.getElementById("surveyForm");
const formMessage = document.getElementById("formMessage");
const questions = Array.from(surveyForm.querySelectorAll(".question"));

// Works the same for radio groups, stars, the dropdown and the text area.
function answerOf(name) {
  return new FormData(surveyForm).get(name)?.trim() || "";
}

function validateQuestion(question) {
  const name = question.dataset.name;
  const valid = answerOf(name) !== "";
  question.classList.toggle("invalid", !valid);
  document.getElementById(name + "Error").textContent = valid ? "" : "Please answer this question.";
  return valid;
}

// Clear an error as soon as the question is answered; update the counter.
surveyForm.addEventListener("input", (event) => {
  const question = event.target.closest(".question");
  if (question.classList.contains("invalid")) validateQuestion(question);
  document.getElementById("charCount").textContent =
    `${surveyForm.elements.suggestions.value.length} / 500`;
  formMessage.textContent = "";
});

const thankYou = document.getElementById("thankYou");

// Build the record, link it to the customer and keep all earlier feedback.
function saveFeedback(customerId) {
  const { date, time } = currentDateTime();
  const record = {
    feedbackId: generateId("FDBK"),
    customerId,
    shoppingExperience: answerOf("shoppingExperience"),
    websiteRating: Number(answerOf("websiteRating")),
    registrationExperience: answerOf("registrationExperience"),
    productAvailability: answerOf("productAvailability"),
    websitePerformance: Number(answerOf("websitePerformance")),
    suggestions: answerOf("suggestions"),
    feedbackDate: date,
    feedbackTime: time
  };
  addRecord(KEYS.feedback, record);
  return record;
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

surveyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!questions.map(validateQuestion).every(Boolean)) {
    showMessage("Please answer the highlighted questions.", "failure");
    return;
  }

  // The session may have ended since the page was opened.
  const loggedIn = currentCustomer();
  if (!loggedIn) {
    window.location.replace("login.html");
    return;
  }

  try {
    const record = saveFeedback(loggedIn.customerId);
    document.getElementById("feedbackId").textContent = record.feedbackId;
    document.getElementById("feedbackTime").textContent =
      `Submitted on ${record.feedbackDate} at ${record.feedbackTime}`;
    surveyForm.reset();
    document.getElementById("charCount").textContent = "0 / 500";
    surveyForm.hidden = true;
    thankYou.hidden = false;
    thankYou.focus();
  } catch (error) {
    console.error(error);
    showMessage("Could not save your feedback. Check that browser storage is allowed.", "failure");
  }
});

document.getElementById("anotherButton").addEventListener("click", () => {
  thankYou.hidden = true;
  surveyForm.hidden = false;
  showMessage("", "");
});

// Leave the page if the session ends in another tab, or on Back after logout.
function requireSession() {
  if (!currentCustomer()) window.location.replace("login.html");
}
window.addEventListener("storage", requireSession);
window.addEventListener("pageshow", requireSession);

document.getElementById("logoutButton").addEventListener("click", () => {
  endSession();
  window.location.href = "login.html";
});
