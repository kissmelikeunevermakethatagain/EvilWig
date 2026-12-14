// The price cards are the source of truth for category, price and photo order.
const descriptions = {
  1: "Малиновый парик с бирюзовыми прядями и многослойной чёлкой",
  2: "Светло-мятный парик с косой чёлкой и завитком у лица",
  3: "Пепельно-русые волны и фигурные пряди у лица",
  4: "Каштановые локоны, собранные на затылке",
  5: "Длинные пудрово-розовые волны с прямой чёлкой",
  6: "Чёрный парик с высоким хвостом и прядями у лица",
  7: "Медовый блонд с объёмной волной на боковой пробор",
  8: "Длинные малиновые локоны с густой чёлкой",
  9: "Объёмная укладка из полупрозрачных красных прядей",
  10: "Чёрный парик с высоким пучком и короткими боковыми прядями",
  11: "Длинный жёлтый парик с заострённой чёлкой"
};
const cards = [...document.querySelectorAll(".service-card")];
const works = cards.flatMap(card => {
  const tier = card.dataset.tier;
  const label = card.querySelector("h3").textContent;
  const price = card.querySelector(".service-price").textContent;
  return card.dataset.examples.split(/\s+/).map(Number).map(id => {
    const file = `work-${String(id).padStart(2,"0")}.webp`;
    return {id, tier, label, price, title: descriptions[id],
      preview: "images/works/"+file, image: "images/works/large/"+file};
  });
}).sort((a,b) => a.id-b.id);

const grid = document.querySelector("#works-grid");
const lightbox = document.querySelector("#lightbox");
const filters = document.querySelectorAll("[data-filter]");
const prev = lightbox.querySelector(".lightbox-prev");
const next = lightbox.querySelector(".lightbox-next");
let visibleWorks = works;
let album = works;
let activeWork = 0;
let workOpener = null;
let touchStartX = 0;

function byTier(tier) {
  return tier === "all" ? works : works.filter(work => work.tier === tier);
}

function renderWorks(tier) {
  visibleWorks = byTier(tier);
  filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === tier)));
  grid.innerHTML = visibleWorks.map((work, index) => `
    <button class="work-item" type="button" data-index="${index}" data-id="${work.id}"
      aria-haspopup="dialog" aria-label="${work.title}. ${work.label}, ${work.price}. Открыть фото">
      <img src="${work.preview}" alt="${work.title}" width="560" height="560" loading="lazy">
      <span>${work.label}<b>${work.price}</b></span>
    </button>`).join("");
}

function showWork(index) {
  activeWork = (index + album.length) % album.length;
  const work = album[activeWork];
  const img = lightbox.querySelector("img");
  img.src = work.image;
  img.alt = work.title;
  lightbox.querySelector("figcaption").textContent = work.label + " · " + work.price;
  lightbox.querySelector(".lightbox-counter").textContent =
    `${String(activeWork + 1).padStart(2, "0")} / ${String(album.length).padStart(2, "0")}`;
  if (album.length > 1) {
    const preload = new Image();
    preload.src = album[(activeWork + 1) % album.length].image;
  }
}
function openWorks(button, selection, index) {
  workOpener = button;
  album = selection;
  prev.hidden = next.hidden = album.length === 1;
  showWork(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightbox.querySelector(".lightbox-close").focus({preventScroll:true});
}
function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
  workOpener?.focus({preventScroll:true});
  lightbox.setAttribute("aria-hidden", "true");
  workOpener = null;
}

filters.forEach(button => {
  const tier = button.dataset.filter;
  button.insertAdjacentHTML("beforeend", `<small>${byTier(tier).length}</small>`);
  button.addEventListener("click", () => renderWorks(tier));
});
renderWorks("all");
grid.addEventListener("click", event => {
  const button = event.target.closest(".work-item");
  if (button) openWorks(button, visibleWorks, Number(button.dataset.index));
});
const tierSelect = document.querySelector('#request-form [name="tier"]');
cards.forEach(card => {
  const button = card.querySelector(".examples");
  const examples = byTier(card.dataset.tier);
  const {label, price} = examples[0];
  tierSelect.add(new Option(label + " · " + price, card.dataset.tier));
  card.querySelector(".service-link").addEventListener("click", () => {
    tierSelect.value = card.dataset.tier;
  });
  const cover = button.querySelector("img").getAttribute("src");
  const start = Math.max(0, examples.findIndex(work => work.preview === cover));
  button.querySelector("span").textContent = examples.length === 1 ? "Смотреть пример" : `Смотреть примеры (${examples.length})`;
  button.addEventListener("click", () => openWorks(button, examples, start));
});

lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
prev.addEventListener("click", () => showWork(activeWork - 1));
next.addEventListener("click", () => showWork(activeWork + 1));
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
    const controls = [...lightbox.querySelectorAll("button:not([hidden])")];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

// Reflected light moves along the portfolio print under a mouse.
const pointerEffects = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
grid.addEventListener("pointermove", event => {
  if (!pointerEffects.matches) return;
  const item = event.target.closest(".work-item");
  if (!item) return;
  const box = item.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  item.style.setProperty("--rx", (0.5 - y) * 6 + "deg");
  item.style.setProperty("--ry", (x - 0.5) * 6 + "deg");
  item.style.setProperty("--hot-x", x * 100 + "%");
  item.style.setProperty("--hot-y", y * 100 + "%");
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
  nav.classList.toggle("open", open);
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
    nav.classList.remove("open");
  }
});

// Keep the mobile menu and the small scroll indicator in sync with the page.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
    nav.classList.remove("open");
    menuToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".header-inner") && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label","Открыть меню");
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
    mobileContactCta.classList.toggle("is-visible", window.scrollY > Math.max(650, window.innerHeight - 60) && !contactsVisible);
    scrollFrame = 0;
  });
}, { passive: true });
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
if ("IntersectionObserver" in window) {
  const contactCtaObserver = new IntersectionObserver(([entry]) => {
    contactsVisible = entry.isIntersecting;
    mobileContactCta.classList.toggle("is-visible", window.scrollY > Math.max(650, window.innerHeight - 60) && !contactsVisible);
  }, { threshold: 0.12 });
  contactCtaObserver.observe(document.querySelector("#contacts"));
}

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        sectionLinks.find(link => link.hash === "#" + entry.target.id)?.removeAttribute("aria-current");
        return;
      }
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

/* Copy the prepared request and open the studio chat; no form data is sent to a server. */
document.querySelector("#request-form").addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const message = [
    "Привет! Хочу обсудить заказ парика.",
    `Имя: ${data.name}`,
    `Контакт: ${data.contact}`,
    data.character ? `Фандом и персонаж: ${data.character}` : "",
    data.style ? `Стилистика: ${data.style}` : "",
    data.tier ? "Ориентир по прайсу: " + tierSelect.selectedOptions[0].textContent : "",
    data.base ? `Основа: ${data.base}` : "",
    data.description ? `Описание укладки: ${data.description}` : "",
    data.deadline ? `Желаемый срок: ${data.deadline}` : "",
    data.reference ? `Референсы: ${data.reference}` : ""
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
