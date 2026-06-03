const header = document.querySelector("[data-header]");
const counters = document.querySelectorAll("[data-count]");
const slides = Array.from(document.querySelectorAll(".milestone"));
const prevButton = document.querySelector("[data-prev]");
const nextButton = document.querySelector("[data-next]");
const discussLinks = document.querySelectorAll("[data-discuss-link]");
const coopLinks = document.querySelectorAll("[data-coop-topic]");
const form = document.querySelector("[data-contact-form]");
const formNote = document.querySelector("[data-form-note]");
const defaultContactMessage = "我想了解产学研合作相关事宜。";

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 24);
});

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = Number(entry.target.dataset.count);
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        entry.target.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.7 }
);

counters.forEach((counter) => counterObserver.observe(counter));

let activeSlide = 0;
let timer;

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeSlide);
  });
}

function restartCarousel() {
  clearInterval(timer);
  timer = setInterval(() => showSlide(activeSlide + 1), 5000);
}

prevButton.addEventListener("click", () => {
  showSlide(activeSlide - 1);
  restartCarousel();
});

nextButton.addEventListener("click", () => {
  showSlide(activeSlide + 1);
  restartCarousel();
});

restartCarousel();

function activateContactForm(message = defaultContactMessage, note = "") {
  setTimeout(() => {
    const textarea = form.querySelector("textarea");
    textarea.value = message;
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;
    form.classList.remove("active");
    void form.offsetWidth;
    form.classList.add("active");
    formNote.textContent = note;
  }, 450);
}

discussLinks.forEach((link) => {
  link.addEventListener("click", () => {
    activateContactForm(defaultContactMessage);
  });
});

coopLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const topic = link.dataset.coopTopic;
    activateContactForm(link.dataset.coopMessage, `${topic}合作方向已带入留言。`);
  });

  link.addEventListener("keydown", (event) => {
    if (event.key !== " ") return;
    event.preventDefault();
    link.click();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get("name") || "您好";
  localStorage.setItem("waterInstituteContactLead", JSON.stringify(Object.fromEntries(data)));
  formNote.textContent = `${name}，合作意向已在本页记录。`;
  form.reset();
});
