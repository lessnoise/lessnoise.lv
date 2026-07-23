
/**
 * E-pasta aizsardzība pret vienkāršiem scraperiem.
 *
 * Adrese nav ierakstīta HTML avotā. Tā tiek atkodēta un ievietota
 * tikai pēc tam, kad pārlūks ir ielādējis JavaScript.
 *
 * Tas nav absolūta aizsardzība pret botiem, kuri izpilda JavaScript,
 * bet samazina primitīvas e-pasta adrešu ievākšanas risku.
 */
function initialiseProtectedEmail() {
  const encodedParts = [
    "ZWRn",
    "YXJz",
    "QGxl",
    "c3Nu",
    "b2lz",
    "ZS5s",
    "dg=="
  ];

  const encodedEmail = encodedParts.join("");
  const email = window.atob(encodedEmail);

  document.querySelectorAll(".js-email-link").forEach(link => {
    link.href = `mailto:${email}`;
  });

  document.querySelectorAll(".js-email-text").forEach(element => {
    element.textContent = email;
  });
}

const carousel = document.querySelector("[data-carousel]");
const track = carousel?.querySelector("[data-track]");
const cards = [...(track?.children ?? [])];
const previousButton = carousel?.querySelector("[data-prev]");
const nextButton = carousel?.querySelector("[data-next]");
const progress = carousel?.querySelector("[data-progress]");

let index = 0;
let autoplay;

function visibleCards() {
  if (window.innerWidth <= 620) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function maxIndex() {
  return Math.max(0, cards.length - visibleCards());
}

function cardStep() {
  if (!cards[0] || !track) return 0;
  const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
  return cards[0].getBoundingClientRect().width + gap;
}

function updateCarousel() {
  index = Math.min(index, maxIndex());
  track.style.transform = `translateX(-${index * cardStep()}px)`;

  const denominator = Math.max(1, maxIndex());
  const ratio = index / denominator;
  const available = 100 - (100 / cards.length);
  progress.style.transform = `translateX(${ratio * available}%)`;
}

function next() {
  index = index >= maxIndex() ? 0 : index + 1;
  updateCarousel();
}

function previous() {
  index = index <= 0 ? maxIndex() : index - 1;
  updateCarousel();
}

function startAutoplay() {
  stopAutoplay();
  autoplay = window.setInterval(next, 4200);
}

function stopAutoplay() {
  window.clearInterval(autoplay);
}

previousButton?.addEventListener("click", () => {
  previous();
  startAutoplay();
});

nextButton?.addEventListener("click", () => {
  next();
  startAutoplay();
});

carousel?.addEventListener("mouseenter", stopAutoplay);
carousel?.addEventListener("mouseleave", startAutoplay);
carousel?.addEventListener("focusin", stopAutoplay);
carousel?.addEventListener("focusout", startAutoplay);

let touchStartX = 0;
carousel?.addEventListener("touchstart", event => {
  touchStartX = event.touches[0].clientX;
}, { passive: true });

carousel?.addEventListener("touchend", event => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) < 45) return;
  delta < 0 ? next() : previous();
  startAutoplay();
}, { passive: true });

window.addEventListener("resize", updateCarousel);

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
initialiseProtectedEmail();
document.querySelector("#year").textContent = new Date().getFullYear();

updateCarousel();
startAutoplay();
