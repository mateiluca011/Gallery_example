import "./styles.css";
import { works, categories } from "./data.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ==========================================================================
   1. Loader & intrarea în scenă
   ========================================================================== */
const loader = $("#loader");

function revealSite() {
  root.classList.remove("is-loading");
  root.classList.add("is-ready");
  if (loader) loader.classList.add("is-done");
  try {
    sessionStorage.setItem("mv-visited", "1");
  } catch (error) {
    /* sessionStorage poate fi indisponibil pe file:// sau în mod privat */
  }
}

if (root.classList.contains("skip-loader") || reduceMotion) {
  root.classList.remove("is-loading");
  requestAnimationFrame(() => root.classList.add("is-ready"));
} else {
  const startedAt = performance.now();
  let finished = false;
  const finishLoading = () => {
    if (finished) return;
    finished = true;
    const elapsed = performance.now() - startedAt;
    window.setTimeout(revealSite, Math.max(0, 950 - elapsed));
  };
  if (document.readyState === "complete") finishLoading();
  else window.addEventListener("load", finishLoading, { once: true });
  window.setTimeout(finishLoading, 1900);
}

/* ==========================================================================
   2. Galerie — randare, filtre, carduri
   ========================================================================== */
const filtersEl = $("#filters");
const grid = $("#worksGrid");
const worksStatus = $("#worksStatus");
let activeFilter = "all";

function countFor(categoryId) {
  return categoryId === "all" ? works.length : works.filter((work) => work.category === categoryId).length;
}

function renderFilters() {
  if (!filtersEl) return;
  filtersEl.innerHTML = categories
    .map(
      (category) => `
        <button
          class="filter-btn${category.id === "all" ? " is-active" : ""}"
          type="button"
          data-filter="${category.id}"
          aria-pressed="${category.id === "all" ? "true" : "false"}"
        >
          ${category.label}
          <span class="filter-btn__count">${String(countFor(category.id)).padStart(2, "0")}</span>
        </button>`,
    )
    .join("");
}

function renderWorks() {
  if (!grid) return;
  grid.innerHTML = works
    .map(
      (work, index) => `
        <article
          class="work-card reveal"
          data-id="${work.id}"
          data-category="${work.category}"
          data-status="${work.status}"
          data-layout="${work.layout}"
          style="--reveal-delay: ${(index % 2) * 0.08}s"
        >
          <button
            class="work-card__btn"
            type="button"
            data-open-work="${work.id}"
            data-cursor="view"
            data-cursor-label="Deschide"
            aria-label="Deschide lucrarea „${work.title}”, ${work.year}"
          >
            <span class="work-card__img-wrap">
              <img
                src="${work.image}"
                alt="${work.alt}"
                width="${work.width}"
                height="${work.height}"
                loading="lazy"
                decoding="async"
              />
              <span class="work-card__status work-card__status--${work.status}">${work.statusLabel}</span>
              <span class="work-card__view" aria-hidden="true">
                Vezi lucrarea
                <svg class="icon" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8" /></svg>
              </span>
            </span>
            <span class="work-card__meta">
              <span class="work-card__row">
                <span class="work-card__num">${work.index}</span>
                <span>${work.categoryLabel}</span>
              </span>
              <span class="work-card__title">
                ${work.title}
                <span class="work-card__year">${work.year}</span>
              </span>
              <span class="work-card__medium">${work.medium} · ${work.dimensions}</span>
              <span class="work-card__foot">
                <span class="work-card__status-text">${work.statusLabel}</span>
                <span class="work-card__price">${work.price}</span>
              </span>
            </span>
          </button>
        </article>`,
    )
    .join("");
}

function applyFilter(filterId, { announce = true } = {}) {
  if (!grid) return;
  const isInitial = grid.dataset.ready !== "true";
  if (!isInitial && filterId === activeFilter) return;
  activeFilter = filterId;

  $$(".filter-btn", filtersEl).forEach((button) => {
    const isActive = button.dataset.filter === filterId;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const cards = $$(".work-card", grid);
  let visibleCount = 0;
  cards.forEach((card) => {
    const show = filterId === "all" || card.dataset.category === filterId;
    card.classList.toggle("is-hidden", !show);
    if (show) {
      if (!isInitial && !reduceMotion) {
        card.animate(
          [
            { opacity: 0, transform: "translateY(18px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 520,
            delay: Math.min(visibleCount * 65, 260),
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
      }
      visibleCount += 1;
    }
  });

  grid.classList.toggle("is-filtered", filterId !== "all");
  grid.classList.toggle("is-single", visibleCount === 1);
  grid.dataset.ready = "true";

  if (announce && worksStatus) {
    const category = categories.find((item) => item.id === filterId);
    worksStatus.textContent =
      filterId === "all"
        ? `Se afișează toate cele ${visibleCount} lucrări.`
        : `Se afișează ${visibleCount} ${visibleCount === 1 ? "lucrare" : "lucrări"} din categoria ${category ? category.label.toLowerCase() : ""}.`;
  }
}

renderFilters();
renderWorks();
applyFilter("all", { announce: false });

if (filtersEl) {
  filtersEl.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    applyFilter(button.dataset.filter);
  });
}

/* ==========================================================================
   3. Modal lucrare
   ========================================================================== */
const modal = $("#workModal");
const modalStage = $("#modalStage");
const modalInfo = $("#modalInfo");
const modalImage = $("#modalImage");
const roomFrame = $("#roomFrame");
const stageMode = $("#stageMode");
const stageCaption = $("#stageCaption");
const modalIndex = $("#modalIndex");
const modalTotal = $("#modalTotal");
const modalCategory = $("#modalCategory");
const modalTitle = $("#modalTitle");
const modalDesc = $("#modalDesc");
const modalMedium = $("#modalMedium");
const modalDimensions = $("#modalDimensions");
const modalYear = $("#modalYear");
const modalStatus = $("#modalStatus");
const modalPrice = $("#modalPrice");
const modalNotes = $("#modalNotes");
const modalInquire = $("#modalInquire");
const modalInquireLabel = $("#modalInquireLabel");
const modalFine = $("#modalFine");
const modalClose = $(".modal-close", modal || document);

let currentWorkIndex = -1;
let modalMode = "art";
let lastFocused = null;

if (modalTotal) modalTotal.textContent = String(works.length).padStart(2, "0");

function resetCursorHover() {
  const cursorEl = $("#cursor");
  if (!cursorEl) return;
  cursorEl.classList.remove("is-view", "is-link");
  const label = $(".cursor__label", cursorEl);
  if (label) label.textContent = "";
}

function setModalMode(mode) {
  if (!modalStage) return;
  const work = works[currentWorkIndex];
  const canUseRoom = Boolean(work && work.room);
  const nextMode = mode === "room" && canUseRoom ? "room" : "art";
  modalMode = nextMode;

  modalStage.classList.toggle("is-room", nextMode === "room");
  if (work) modalStage.dataset.frame = work.frame || "painting";

  $$(".stage__btn", stageMode).forEach((button) => {
    const isActive = button.dataset.stageMode === nextMode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (stageCaption) {
    stageCaption.textContent =
      nextMode === "room"
        ? "Previzualizare orientativă pe perete · dimensiunile pot varia în funcție de spațiu"
        : "Lucrare originală · vizualizare mărită";
  }
}

function showWork(index, { animate = true } = {}) {
  if (!modalImage) return;
  currentWorkIndex = (index + works.length) % works.length;
  const work = works[currentWorkIndex];

  modalImage.src = work.image;
  modalImage.alt = work.alt;
  modalImage.width = work.width;
  modalImage.height = work.height;

  modalIndex.textContent = work.index;
  modalCategory.textContent = `${work.categoryLabel} · ${work.year}`;
  modalTitle.textContent = work.title;
  modalDesc.textContent = work.description;
  modalMedium.textContent = work.medium;
  modalDimensions.textContent = work.dimensions;
  modalYear.textContent = String(work.year);
  modalStatus.textContent = work.statusLabel;
  modalStatus.dataset.status = work.status;
  modalPrice.textContent = work.price;
  modalNotes.innerHTML = work.notes.map((note) => `<li>${note}</li>`).join("");

  if (stageMode) stageMode.hidden = !work.room;
  if (roomFrame) roomFrame.dataset.frame = work.frame || "painting";

  if (modalInquireLabel) {
    modalInquireLabel.textContent =
      work.status === "available"
        ? "Solicită detalii despre lucrare"
        : work.status === "reserved"
          ? "Întreabă de lista de așteptare"
          : "Întreabă despre această lucrare";
  }

  if (modalFine) {
    modalFine.textContent =
      work.status === "available"
        ? "Răspuns personal în maximum 48 de ore. Transport și certificat de autenticitate incluse în România."
        : work.status === "reserved"
          ? "Răspuns personal în maximum 48 de ore. Îți spun sincer dacă lucrarea mai devine disponibilă."
          : "Răspuns personal în maximum 48 de ore. Îți pot trimite arhiva foto și detalii despre lucrare.";
  }

  modalMode = "art";
  setModalMode("art");
  if (modalInfo) modalInfo.scrollTop = 0;

  if (animate && !reduceMotion && modalImage.animate) {
    modalImage.animate(
      [
        { opacity: 0.25, transform: "scale(0.985)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
}

function getFocusableInModal() {
  if (!modal) return [];
  return $$(
    'button:not([disabled]):not([hidden]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    modal,
  ).filter((element) => element.offsetParent !== null);
}

function openWork(id) {
  const index = works.findIndex((work) => work.id === id);
  if (index < 0 || !modal) return;
  if (document.body.classList.contains("menu-open")) setMenu(false);
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  showWork(index, { animate: false });
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  resetCursorHover();

  window.setTimeout(() => {
    if (modalClose) modalClose.focus({ preventScroll: true });
  }, 40);
}

function closeModal({ restoreFocus = true } = {}) {
  if (!modal || !modal.classList.contains("is-open")) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  resetCursorHover();

  if (restoreFocus && lastFocused && document.contains(lastFocused)) {
    lastFocused.focus({ preventScroll: true });
  }
  lastFocused = null;
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-modal-close]")) closeModal();
  });
}

document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-open-work]");
  if (!opener) return;
  openWork(opener.dataset.openWork);
});

if (stageMode) {
  stageMode.addEventListener("click", (event) => {
    const button = event.target.closest("[data-stage-mode]");
    if (!button) return;
    setModalMode(button.dataset.stageMode);
  });
}

if ($("#prevWork")) $("#prevWork").addEventListener("click", () => showWork(currentWorkIndex - 1));
if ($("#nextWork")) $("#nextWork").addEventListener("click", () => showWork(currentWorkIndex + 1));

if (modalInquire) {
  modalInquire.addEventListener("click", () => {
    const work = works[currentWorkIndex];
    if (!work) return;

    let subject = "consultanta";
    let message = `Bună, Mara! Am văzut lucrarea „${work.title}” (${work.year}) în galerie și aș vrea să aflu mai multe despre ea.`;

    if (work.status === "available") {
      subject = "achizitie";
      message = `Bună, Mara! Mă interesează lucrarea „${work.title}” (${work.year}), ${work.medium.toLowerCase()}, ${work.dimensions}. Mi-ar plăcea să aflu mai multe detalii despre achiziție și livrare.`;
    } else if (work.status === "reserved") {
      subject = "achizitie";
      message = `Bună, Mara! Mă interesează lucrarea „${work.title}” (${work.year}), ${work.dimensions}. Este rezervată momentan — aș vrea să aflu dacă pot intra pe lista de așteptare.`;
    }

    closeModal({ restoreFocus: false });
    prefillContact({ subject, message, focus: "name" });
  });
}

/* ==========================================================================
   4. Contact — precompletare, validare, stare de succes
   ========================================================================== */
const contactSection = $("#contact");
const contactForm = $("#contactForm");
const formWrap = $(".contact__form-wrap");
const formSuccess = $("#formSuccess");
const formError = $("#formError");
const submitBtn = $("#submitBtn");
const submitLabel = submitBtn ? $(".btn__label", submitBtn) : null;
const resetFormBtn = $("#resetForm");
const successTitle = $("#successTitle");
const fields = {
  name: $("#name"),
  email: $("#email"),
  subject: $("#subject"),
  message: $("#message"),
  consent: $("#consent"),
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let formSendTimer = null;

function resetFormView({ keepValues = false } = {}) {
  if (!contactForm) return;
  window.clearTimeout(formSendTimer);
  contactForm.hidden = false;
  if (formSuccess) formSuccess.hidden = true;
  if (formError) {
    formError.hidden = true;
    formError.textContent = "";
  }
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.classList.remove("is-loading");
  }
  if (submitLabel) submitLabel.textContent = "Trimite mesajul";
  $$(".field.is-invalid", contactForm).forEach((field) => field.classList.remove("is-invalid"));
  $$("[aria-invalid]", contactForm).forEach((field) => field.removeAttribute("aria-invalid"));
  if (!keepValues) {
    contactForm.reset();
  }
}

function prefillContact({ subject, message, focus = "name" }) {
  if (!contactForm) return;
  if (formSuccess && !formSuccess.hidden) resetFormView({ keepValues: true });

  if (fields.subject && subject) fields.subject.value = subject;
  if (fields.message && message) fields.message.value = message;
  resetCursorHover();

  if (fields.name) {
    const nameField = fields.name.closest(".field");
    if (nameField) nameField.classList.remove("is-invalid");
    fields.name.removeAttribute("aria-invalid");
  }
  if (fields.message) {
    const messageField = fields.message.closest(".field");
    if (messageField) messageField.classList.remove("is-invalid");
    fields.message.removeAttribute("aria-invalid");
  }
  if (formError && !formError.hidden) formError.hidden = true;

  if (formWrap) {
    formWrap.classList.remove("is-highlight");
    // Reflow pentru repornirea animației
    void formWrap.offsetWidth;
    formWrap.classList.add("is-highlight");
    window.setTimeout(() => formWrap.classList.remove("is-highlight"), 1700);
  }

  if (contactSection) {
    window.setTimeout(() => {
      contactSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }, 50);
  }

  if (finePointer || window.innerWidth > 760) {
    window.setTimeout(
      () => {
        let target = null;
        if (focus === "name" && fields.name && fields.name.value.trim() === "") {
          target = fields.name;
        } else if (focus === "message") {
          target = fields.message;
        } else if (fields.message && fields.message.value.trim() !== "") {
          target = fields.message;
        } else {
          target = fields.name;
        }
        if (target) target.focus({ preventScroll: true });
      },
      reduceMotion ? 80 : 760,
    );
  }
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-prefill-subject]");
  if (!trigger) return;
  prefillContact({
    subject: trigger.dataset.prefillSubject,
    message: trigger.dataset.prefillMessage,
    focus: "name",
  });
});

function validateContactForm() {
  const problems = [];
  const validity = {
    name: Boolean(fields.name && fields.name.value.trim().length >= 2),
    email: Boolean(fields.email && emailPattern.test(fields.email.value.trim())),
    message: Boolean(fields.message && fields.message.value.trim().length >= 10),
    consent: Boolean(fields.consent && fields.consent.checked),
  };

  Object.entries(validity).forEach(([key, isValid]) => {
    const field = fields[key];
    if (!field) return;
    const wrapper = field.closest(".field");
    if (wrapper) wrapper.classList.toggle("is-invalid", !isValid);
    field.setAttribute("aria-invalid", String(!isValid));
  });

  if (!validity.name) problems.push("numele");
  if (!validity.email) problems.push("un email valid");
  if (!validity.message) problems.push("mesajul (câteva cuvinte)");
  if (!validity.consent) problems.push("acordul pentru prelucrarea datelor");

  const firstInvalid = ["name", "email", "message", "consent"].map((key) => fields[key]).find((field) => field && field.getAttribute("aria-invalid") === "true");

  return { valid: problems.length === 0, problems, firstInvalid };
}

if (contactForm) {
  contactForm.addEventListener("input", (event) => {
    const field = event.target.closest("input, select, textarea");
    if (!field) return;
    const wrapper = field.closest(".field");
    if (wrapper) wrapper.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    if (formError && !formError.hidden && !$(".field.is-invalid", contactForm)) {
      formError.hidden = true;
    }
  });

  contactForm.addEventListener("change", (event) => {
    const field = event.target;
    if (!field.matches("input, select, textarea")) return;
    const wrapper = field.closest(".field");
    if (wrapper) wrapper.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const { valid, problems, firstInvalid } = validateContactForm();

    if (!valid) {
      if (formError) {
        const list = problems.join(", ");
        formError.textContent = `Te rog completează ${list}.`;
        formError.hidden = false;
      }
      if (firstInvalid) firstInvalid.focus({ preventScroll: false });
      return;
    }

    if (formError) formError.hidden = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add("is-loading");
    }
    if (submitLabel) submitLabel.textContent = "Se pregătește mesajul…";

    // Model demonstrativ: nu se trimit date nicăieri. Într-un site live,
    // aici se face apelul către serviciul de email / backend.
    formSendTimer = window.setTimeout(() => {
      const firstName = fields.name.value.trim().split(/\s+/)[0];
      if (successTitle) successTitle.textContent = firstName ? `Mulțumesc, ${firstName}!` : "Mulțumesc!";
      contactForm.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus({ preventScroll: true });
      }
      if (formWrap) {
        const rect = formWrap.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
          formWrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        }
      }
      if (submitBtn) submitBtn.classList.remove("is-loading");
      if (submitLabel) submitLabel.textContent = "Trimite mesajul";
    }, 850);
  });
}

if (resetFormBtn) {
  resetFormBtn.addEventListener("click", () => {
    resetFormView();
    if (fields.name) fields.name.focus({ preventScroll: true });
  });
}

/* ==========================================================================
   5. Meniu mobil
   ========================================================================== */
const menuToggle = $("#menuToggle");
const mobileMenu = $("#mobileMenu");
const menuToggleLabel = $("#menuToggleLabel");

function setMenu(open, { moveFocus = false } = {}) {
  if (!menuToggle || !mobileMenu) return;
  document.body.classList.toggle("menu-open", open);
  mobileMenu.classList.toggle("is-open", open);
  mobileMenu.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  if (menuToggleLabel) menuToggleLabel.textContent = open ? "Închide" : "Meniu";
  if (open && moveFocus) {
    const firstLink = $("a", mobileMenu);
    if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 120);
  }
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    setMenu(!document.body.classList.contains("menu-open"));
  });

  $$("a", mobileMenu).forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  $$('a[href^="#"]', $(".site-header")).forEach((link) => {
    link.addEventListener("click", () => {
      if (document.body.classList.contains("menu-open")) setMenu(false);
    });
  });

  const desktopQuery = window.matchMedia("(min-width: 1081px)");
  const onDesktopChange = (event) => {
    if (event.matches && document.body.classList.contains("menu-open")) setMenu(false);
  };
  if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onDesktopChange);
  else if (desktopQuery.addListener) desktopQuery.addListener(onDesktopChange);
}

/* ==========================================================================
   6. Scroll: header, progres, scroll-spy
   ========================================================================== */
const header = $("#siteHeader");
const progressBar = $("#scrollProgress");
let scrollTicking = false;

function updateScrollUI() {
  const y = window.scrollY || window.pageYOffset || 0;
  if (header) header.classList.toggle("is-scrolled", y > 24);
  if (progressBar) {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }
  scrollTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  },
  { passive: true },
);
window.addEventListener("resize", updateScrollUI, { passive: true });
updateScrollUI();

const navLinks = $$(".nav__link");
const spySections = ["galerie", "despre", "expozitii", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window && navLinks.length) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isActive = link.dataset.nav === entry.target.id;
          link.classList.toggle("is-active", isActive);
          if (isActive) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
  );
  spySections.forEach((section) => spyObserver.observe(section));
}

/* ==========================================================================
   7. Reveal la scroll
   ========================================================================== */
const revealElements = $$(".reveal");
if (reduceMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-in"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
}

/* ==========================================================================
   8. Tilt subtil pe lucrarea din hero
   ========================================================================== */
const heroVisual = $("#heroVisual");
const heroArt = $("#heroArt");

if (heroVisual && heroArt && finePointer && !reduceMotion) {
  heroVisual.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = heroVisual.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    heroArt.classList.add("is-tilting");
    heroArt.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
    heroArt.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
  });

  heroVisual.addEventListener("pointerleave", () => {
    heroArt.classList.remove("is-tilting");
    heroArt.style.setProperty("--ry", "0deg");
    heroArt.style.setProperty("--rx", "0deg");
  });
}

/* ==========================================================================
   9. Cursor personalizat
   ========================================================================== */
const cursor = $("#cursor");

if (cursor && finePointer && !reduceMotion) {
  const cursorDot = $(".cursor__dot", cursor);
  const cursorRing = $(".cursor__ring", cursor);
  const cursorLabel = $(".cursor__label", cursor);
  root.classList.add("has-cursor");

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let hasMoved = false;
  let rafId = null;

  const renderCursor = () => {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    cursorRing.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
    if (Math.abs(mouseX - ringX) > 0.15 || Math.abs(mouseY - ringY) > 0.15) {
      rafId = requestAnimationFrame(renderCursor);
    } else {
      rafId = null;
    }
  };

  const kickCursor = () => {
    if (!rafId) rafId = requestAnimationFrame(renderCursor);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!hasMoved) {
        hasMoved = true;
        ringX = mouseX;
        ringY = mouseY;
        cursor.classList.add("is-visible");
      }
      kickCursor();
    },
    { passive: true },
  );

  const resetCursorTarget = () => {
    cursor.classList.remove("is-view", "is-link", "is-hidden");
    if (cursorLabel) cursorLabel.textContent = "";
  };

  const updateCursorTarget = (target) => {
    if (!(target instanceof Element)) {
      resetCursorTarget();
      return;
    }
    const viewTarget = target.closest("[data-cursor='view']");
    const linkTarget = target.closest("a, button, [role='button']");
    const formControl = target.closest("input, textarea, select, label");

    cursor.classList.toggle("is-hidden", Boolean(formControl));
    cursor.classList.toggle("is-view", Boolean(viewTarget));
    cursor.classList.toggle("is-link", Boolean(linkTarget) && !viewTarget);
    if (cursorLabel) {
      cursorLabel.textContent = viewTarget ? viewTarget.getAttribute("data-cursor-label") || "Vezi" : "";
    }
  };

  document.addEventListener(
    "pointerover",
    (event) => {
      if (event.pointerType === "mouse") updateCursorTarget(event.target);
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", () => {
    cursor.classList.remove("is-visible");
  });

  window.addEventListener("blur", () => cursor.classList.remove("is-visible"));
}

/* ==========================================================================
   10. Tastatură globală: modal + meniu
   ========================================================================== */
document.addEventListener("keydown", (event) => {
  if (modal && modal.classList.contains("is-open")) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showWork(currentWorkIndex + 1);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showWork(currentWorkIndex - 1);
      return;
    }
    if (event.key === "Tab") {
      const focusable = getFocusableInModal();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!modal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }

  if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMenu(false);
    if (menuToggle) menuToggle.focus({ preventScroll: true });
  }
});

/* ==========================================================================
   11. Ora locală & anul din footer
   ========================================================================== */
const localTimeEl = $("#localTime");
const yearEl = $("#year");

function updateLocalTime() {
  if (!localTimeEl) return;
  try {
    const formatter = new Intl.DateTimeFormat("ro-RO", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/Bucharest",
    });
    localTimeEl.textContent = `București · ${formatter.format(new Date())}`;
  } catch (error) {
    localTimeEl.textContent = "București · ora locală";
  }
}

if (yearEl) yearEl.textContent = String(new Date().getFullYear());
updateLocalTime();
window.setInterval(updateLocalTime, 60000);
