// Light and dark theme. Loaded in <head> so the page does not flash.
const THEME_KEY = "ecom_theme";

// Use the saved choice, otherwise follow the device setting.
function preferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* storage blocked: fall through */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const button = document.getElementById("themeToggle");
  if (button) button.textContent = theme === "dark" ? "☀️ Light" : "\u{1F319} Dark";
}

applyTheme(preferredTheme());

// Add the toggle button to the navigation bar.
document.addEventListener("DOMContentLoaded", () => {
  const button = document.createElement("button");
  button.type = "button";
  button.id = "themeToggle";
  button.className = "theme-toggle";
  button.setAttribute("aria-label", "Switch between light and dark theme");
  document.querySelector(".navbar").appendChild(button);
  applyTheme(document.documentElement.dataset.theme);

  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* not saved */ }
  });
});

// Keep other open tabs in step.
window.addEventListener("storage", (event) => {
  if (event.key === THEME_KEY) applyTheme(preferredTheme());
});
