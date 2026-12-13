/* Editable portfolio list: replace these paths and captions with your photos in images/works/. */
const works = [
  { image: "images/works/work-01.svg", title: "Образ № 1" },
  { image: "images/works/work-02.svg", title: "Образ № 2" },
  { image: "images/works/work-03.svg", title: "Образ № 3" },
  { image: "images/works/work-04.svg", title: "Образ № 4" },
  { image: "images/works/work-05.svg", title: "Образ № 5" },
  { image: "images/works/work-06.svg", title: "Образ № 6" },
  { image: "images/works/work-07.svg", title: "Образ № 7" },
  { image: "images/works/work-08.svg", title: "Образ № 8" },
  { image: "images/works/work-09.svg", title: "Образ № 9" }
];

const grid = document.querySelector("#works-grid");
const lightbox = document.querySelector("#lightbox");
let activeWork = 0;
let workOpener = null;
let touchStartX = 0;

function renderWorks() {
  grid.innerHTML = works.map((work, index) => `
    <button class="work-item" type="button" data-index="${index}" data-number="${String(index + 1).padStart(2, "0")}" aria-label="Открыть: ${work.title}">
      <img src="${work.image}" alt="${work.title}" loading="lazy">
      <span>${work.title}</span>
    </button>`).join("");
}
function showWork(index) {
  activeWork = (index + works.length) % works.length;
  const work = works[activeWork];
  lightbox.querySelector("img").src = work.image;
  lightbox.querySelector("img").alt = work.title;
  lightbox.querySelector("figcaption").textContent = work.title;
  lightbox.querySelector(".lightbox-counter").textContent = `${String(activeWork + 1).padStart(2, "0")} / ${String(works.length).padStart(2, "0")}`;
  [activeWork - 1, activeWork + 1].forEach(nextIndex => {
    const preload = new Image();
    preload.src = works[(nextIndex + works.length) % works.length].image;
  });
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightbox.querySelector(".lightbox-close").focus();
}
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  workOpener?.focus();
  workOpener = null;
}
renderWorks();
grid.addEventListener("click", event => {
  const button = event.target.closest(".work-item");
  if (button) { workOpener = button; showWork(Number(button.dataset.index)); }
});
grid.addEventListener("load", event => {
  if (event.target.matches("img")) event.target.classList.add("is-loaded");
}, true);
lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showWork(activeWork - 1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => showWork(activeWork + 1));
lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
lightbox.addEventListener("touchstart", event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", event => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) < 48) return;
  showWork(activeWork + (distance < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showWork(activeWork - 1);
  if (event.key === "ArrowRight") showWork(activeWork + 1);
  if (event.key === "Tab") {
    const controls = [...lightbox.querySelectorAll("button")];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  }
});

// Keep the mobile menu and the small scroll indicator in sync with the page.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
    menuToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".header-inner") && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  }
});

const progressBar = document.querySelector(".scroll-progress span");
const stickyHeader = document.querySelector(".site-header");
const mobileContactCta = document.querySelector(".mobile-contact-cta");
const backToTop = document.querySelector(".back-to-top");
let contactsVisible = false;
let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
    stickyHeader.classList.toggle("is-scrolled", window.scrollY > 8);
    backToTop.hidden = window.scrollY < 650;
    mobileContactCta.classList.toggle("is-visible", window.scrollY > 420 && !contactsVisible);
    scrollFrame = 0;
  });
}, { passive: true });
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
if ("IntersectionObserver" in window) {
  const contactCtaObserver = new IntersectionObserver(([entry]) => {
    contactsVisible = entry.isIntersecting;
    mobileContactCta.classList.toggle("is-visible", window.scrollY > 420 && !contactsVisible);
  }, { threshold: 0.12 });
  contactCtaObserver.observe(document.querySelector("#contacts"));
}

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-28% 0px -62% 0px" });
  sectionLinks.forEach(link => {
    const section = document.querySelector(link.hash);
    if (section) navObserver.observe(section);
  });
}

// Keep FAQ answers visually calm by opening one item at a time.
document.querySelectorAll(".accordion details").forEach(item => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".accordion details").forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

// Subtle petals are decorative only and are disabled automatically for reduced-motion preferences.
const petalField = document.querySelector(".petal-field");
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  for (let i = 0; i < 14; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDelay = `${Math.random() * 12}s`;
    petal.style.animationDuration = `${13 + Math.random() * 10}s`;
    petal.style.transform = `scale(${0.65 + Math.random() * 0.65}) rotate(${Math.random() * 80}deg)`;
    petal.style.opacity = `${0.2 + Math.random() * 0.45}`;
    petalField.append(petal);
  }
}

// Reveal sections as they enter view; keep everything visible when motion is reduced.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Tiny pointer parallax is desktop-only and the ambient light stays still for reduced-motion users.
const heroArt = document.querySelector(".hero-art");
if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches && heroArt) {
  let pointerFrame = 0;
  heroArt.addEventListener("pointermove", event => {
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      const bounds = heroArt.getBoundingClientRect();
      heroArt.style.setProperty("--pointer-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
      heroArt.style.setProperty("--pointer-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
      pointerFrame = 0;
    });
  });
  heroArt.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--pointer-x", "50%");
    heroArt.style.setProperty("--pointer-y", "50%");
  });
}
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealItems = document.querySelectorAll(
    ".section-heading, .advantage-card, .master-photo, .master-copy, .work-item, .service-card, .step, .review-card, .faq-heading, .accordion, .contacts-copy, .request-form"
  );
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    revealObserver.observe(item);
  });
}

/* Copy the prepared request and open the studio chat; no form data is sent to a server. */
document.querySelector("#request-form").addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const message = [
    "Привет! Хочу обсудить заказ парика.",
    `Имя: ${data.name}`,
    `Контакт: ${data.contact}`,
    `Персонаж / описание: ${data.description}`,
    data.deadline ? `Желаемый срок: ${data.deadline}` : "",
    data.reference ? `Референс: ${data.reference}` : ""
  ].filter(Boolean).join("\n");
  const status = document.querySelector("#form-status");
  const telegramUrl = "https://t.me/superpochka";

  // Open synchronously from the form gesture so browsers are less likely to block the tab.
  window.open(telegramUrl, "_blank", "noopener,noreferrer");

  let copied = false;
  try {
    await navigator.clipboard.writeText(message);
    copied = true;
  } catch {
    // Fallback for browsers that do not grant Clipboard API access.
    const temporaryField = document.createElement("textarea");
    temporaryField.value = message;
    temporaryField.setAttribute("readonly", "");
    temporaryField.style.position = "fixed";
    temporaryField.style.opacity = "0";
    document.body.append(temporaryField);
    try {
      temporaryField.select();
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    } finally {
      temporaryField.remove();
    }
  }

  status.replaceChildren();
  const messageText = document.createElement("span");
  messageText.textContent = copied
    ? "Заявка скопирована. Вставь её в чат Telegram. "
    : "Не удалось скопировать автоматически. Выдели текст заявки и скопируй его. ";
  const openLink = document.createElement("a");
  openLink.href = telegramUrl;
  openLink.target = "_blank";
  openLink.rel = "noopener noreferrer";
  openLink.textContent = "Открыть Telegram";
  status.append(messageText, openLink);

  if (!copied) {
    const fallbackField = document.createElement("textarea");
    fallbackField.className = "request-copy-fallback";
    fallbackField.setAttribute("aria-label", "Текст заявки для копирования");
    fallbackField.readOnly = true;
    fallbackField.value = message;
    status.append(fallbackField);
    fallbackField.focus();
    fallbackField.select();
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
