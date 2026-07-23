const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const encodedEmail = ["ZWRn","YXJz","QGxl","c3Nu","b2lz","ZS5s","dg=="].join("");
const email = window.atob(encodedEmail);

document.querySelectorAll(".js-email-link").forEach(link => { link.href = `mailto:${email}`; });
document.querySelectorAll(".js-email-text").forEach(element => { element.textContent = email; });
document.querySelector("#year").textContent = new Date().getFullYear();

const header = document.querySelector("[data-header]");
const progress = document.querySelector("[data-scroll-progress]");
let scrollFrame;

function updateScrollUI() {
  const top = window.scrollY;
  const available = document.documentElement.scrollHeight - window.innerHeight;
  header?.classList.toggle("scrolled", top > 24);
  if (progress) progress.style.transform = `scaleX(${available > 0 ? Math.min(1, top / available) : 0})`;
  scrollFrame = null;
}

window.addEventListener("scroll", () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI);
}, { passive: true });
updateScrollUI();

const menuButton = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");

function closeMenu() {
  menuButton?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("open");
}

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  nav?.classList.toggle("open", !open);
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

const reveals = document.querySelectorAll(".reveal");
if (reduceMotion.matches || !("IntersectionObserver" in window)) {
  reveals.forEach(element => element.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px" });
  reveals.forEach(element => revealObserver.observe(element));
}

const navLinks = [...(nav?.querySelectorAll('a[href^="#"]') ?? [])];
const sections = navLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-35% 0px -55%" });
sections.forEach(section => sectionObserver.observe(section));

const glow = document.querySelector("[data-cursor-glow]");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
let glowFrame;
window.addEventListener("pointermove", event => {
  if (!glow || !finePointer.matches || reduceMotion.matches) return;
  const { clientX, clientY } = event;
  glow.classList.add("active");
  if (glowFrame) cancelAnimationFrame(glowFrame);
  glowFrame = requestAnimationFrame(() => {
    glow.style.left = `${clientX}px`;
    glow.style.top = `${clientY}px`;
  });
}, { passive: true });
document.documentElement.addEventListener("mouseleave", () => glow?.classList.remove("active"));

document.querySelector("[data-quote-form]")?.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const subject = `Piedāvājuma pieprasījums — ${data.get("category")}`;
  const body = [
    `Vārds / uzņēmums: ${data.get("name")}`,
    `E-pasts: ${data.get("email")}`,
    `Kategorija: ${data.get("category")}`,
    `Apjoms: ${data.get("quantity") || "Nav norādīts"}`,
    `Termiņš: ${data.get("deadline") || "Nav norādīts"}`,
    "",
    "Par projektu:",
    data.get("message")
  ].join("\n");
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const note = form.querySelector("[data-form-note]");
  if (note) note.textContent = "Pieprasījums sagatavots jūsu e-pasta lietotnē.";
});

document.addEventListener("visibilitychange", () => {
  document.documentElement.classList.toggle("page-hidden", document.hidden);
});
