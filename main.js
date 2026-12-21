/*=============== EDIT THIS ===============*/
// The email address that will receive messages from the contact form
const MY_EMAIL = "your.email@example.com";

/*=============== SHOW / HIDE MENU ===============*/
const navMenu = document.getElementById("nav-menu"),
      navToggle = document.getElementById("nav-toggle"),
      navClose = document.getElementById("nav-close");

if (navToggle) navToggle.addEventListener("click", () => navMenu.classList.add("show-menu"));
if (navClose) navClose.addEventListener("click", () => navMenu.classList.remove("show-menu"));

// Close the menu when a link is clicked
document.querySelectorAll(".nav__link").forEach(link =>
  link.addEventListener("click", () => navMenu.classList.remove("show-menu"))
);

/*=============== HEADER SHADOW ===============*/
const header = document.getElementById("header"),
      scrollUp = document.getElementById("scroll-up");

function onScroll() {
  header.classList.toggle("shadow-header", window.scrollY >= 50);
  scrollUp.classList.toggle("show-scroll", window.scrollY >= 350);
  highlightActiveLink();
}

/*=============== ACTIVE LINK ON SCROLL ===============*/
const sections = document.querySelectorAll("main section[id]");

function highlightActiveLink() {
  const y = window.scrollY + 120;
  sections.forEach(section => {
    const link = document.querySelector(`.nav__link[href="#${section.id}"]:not(.nav__link-button)`);
    if (!link) return;
    const inView = y >= section.offsetTop && y < section.offsetTop + section.offsetHeight;
    link.classList.toggle("active-link", inView);
  });
}

window.addEventListener("scroll", onScroll);
onScroll();

/*=============== DARK / LIGHT THEME ===============*/
const themeButton = document.getElementById("theme-button");
const darkClass = "dark-theme", sunIcon = "ri-sun-line", moonIcon = "ri-moon-line";

// Browser storage can be unavailable, so guard every access
function readTheme() {
  try { return localStorage.getItem("selected-theme"); } catch (e) { return null; }
}
function saveTheme(value) {
  try { localStorage.setItem("selected-theme", value); } catch (e) { /* ignore */ }
}

function applyTheme(theme) {
  document.body.classList.toggle(darkClass, theme === "dark");
  themeButton.classList.toggle(sunIcon, theme === "dark");
  themeButton.classList.toggle(moonIcon, theme !== "dark");
}

applyTheme(readTheme() || "light");

themeButton.addEventListener("click", () => {
  const next = document.body.classList.contains(darkClass) ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
});

/*=============== CONTACT FORM (opens the visitor's email app) ===============*/
const contactForm = document.getElementById("contact-form"),
      contactStatus = document.getElementById("contact-status");

contactForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = document.getElementById("user_name").value.trim(),
        email = document.getElementById("user_email").value.trim(),
        subject = document.getElementById("user_subject").value.trim(),
        message = document.getElementById("user_message").value.trim();

  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  const url = `mailto:${MY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = url;
  contactStatus.textContent = "Opening your email app. Press send there to finish.";
  contactForm.reset();
  setTimeout(() => { contactStatus.textContent = ""; }, 5000);
});

/*=============== CROSSHAIR CURSOR ===============*/
// Settings you can change: color, thickness, opacity, lineStyle ("solid" | "dashed" | "dotted"),
// targetEffect ("lock" | "glitch" | "none"), showCoordinates, clickPulse, hideCursor, smoothing, gap, fade
if (window.initCrosshair) {
  initCrosshair({
    color: "#ffffff",        // white + "difference" shows dark on light pages and light on dark pages
    blendMode: "difference",
    targetEffect: "lock",
    thickness: 1,
    opacity: 0.85,
    smoothing: 0.35,
    showCoordinates: true,
    clickPulse: true,
    hideCursor: false        // set true to hide the normal mouse arrow
  });
}

/*=============== SCROLL ANIMATIONS ===============*/
// Any element with data-animate in index.html gets revealed on scroll.
// Per-element settings: data-animate-distance, -direction ("vertical" | "horizontal"), -reverse,
// -duration, -delay, -stagger, -blur, -scale, -rotate, -tilt, -wipe ("up" | "down" | "left" | "right" | "center")
if (window.initAnimatedContent) {
  initAnimatedContent({ ease: "power3.out", threshold: 0.1 });
}
