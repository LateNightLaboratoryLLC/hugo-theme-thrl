// THRL theme: color-scheme toggle and the mobile menu. Loaded with defer.

const root = document.documentElement;

// Light/dark toggle. With no saved choice the page follows the system setting;
// pressing the button saves the opposite of what's showing now.
document.querySelector(".theme-toggle")?.addEventListener("click", () => {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const current = root.dataset.theme || (systemDark ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch (e) {
    // Private mode: the choice lasts for this page only
  }
});

// Menu button on narrow screens
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
toggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
