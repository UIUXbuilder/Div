(() => {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Smooth scrolling for internal links
  const smoothLinks = document.querySelectorAll('a[href^="#"]');
  smoothLinks.forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navCollapse = document.getElementById("mainNav");
      if (
        navCollapse &&
        navCollapse.classList.contains("show") &&
        window.bootstrap?.Collapse
      ) {
        const instance =
          window.bootstrap.Collapse.getOrCreateInstance(navCollapse);
        instance.hide();
      }

      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
      history.pushState(null, "", href);
    });
  });

  // Button glow hover animation (JS-driven)
  const glowButtons = document.querySelectorAll(".btn-glow");
  glowButtons.forEach((btn) => {
    btn.addEventListener("mouseenter", () => btn.classList.add("is-glowing"));
    btn.addEventListener("mouseleave", () =>
      btn.classList.remove("is-glowing")
    );
    btn.addEventListener("focus", () => btn.classList.add("is-glowing"));
    btn.addEventListener("blur", () => btn.classList.remove("is-glowing"));
  });

  // Animated counters (stats)
  function animateCounter(el) {
    const target = Number(el.getAttribute("data-target") || "0");
    if (!Number.isFinite(target) || target <= 0) return;

    const duration = prefersReducedMotion ? 0 : 1200;
    const start = performance.now();
    const from = 0;

    const step = (now) => {
      if (duration === 0) {
        el.textContent = String(target);
        return;
      }

      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      el.textContent = String(value);

      if (t < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll("[data-counter]");
  const countersSeen = new WeakSet();

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (countersSeen.has(el)) return;
        countersSeen.add(el);
        animateCounter(el);
      });
    },
    { threshold: 0.35 }
  );

  counterEls.forEach((el) => counterObserver.observe(el));

  // Skills progress bars
  const skillEls = document.querySelectorAll("[data-skill]");
  const skillsSeen = new WeakSet();

  const skillsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (skillsSeen.has(el)) return;
        skillsSeen.add(el);

        const level = Math.max(
          0,
          Math.min(100, Number(el.getAttribute("data-level") || "0"))
        );
        el.style.transition = prefersReducedMotion
          ? "none"
          : "width 900ms ease";
        el.style.width = `${level}%`;
      });
    },
    { threshold: 0.35 }
  );

  skillEls.forEach((el) => skillsObserver.observe(el));

  // FAQ interaction helper: add class on open for future styling hooks
  const faq = document.getElementById("faqAccordion");
  if (faq) {
    faq.addEventListener("show.bs.collapse", (e) => {
      const item = e.target.closest(".accordion-item");
      if (item) item.classList.add("is-open");
    });
    faq.addEventListener("hide.bs.collapse", (e) => {
      const item = e.target.closest(".accordion-item");
      if (item) item.classList.remove("is-open");
    });
  }

  // Testimonials slider (vanilla)
  const testimonials = [
    {
      text: "Pixel-perfect UI, clean code, and the delivery was faster than expected. The neon theme looks premium and converts well.",
      name: "Alex Morgan",
      role: "Founder, NeonLabs",
      initial: "A",
    },
    {
      text: "Great communication and strong backend decisions. The API structure is scalable and easy for our team to maintain.",
      name: "Riya Patel",
      role: "Product Manager, Orbit",
      initial: "R",
    },
    {
      text: "The glassmorphism look is exactly what we wanted. Smooth interactions, responsive layout, and solid performance.",
      name: "Daniel Kim",
      role: "CTO, SkyStack",
      initial: "D",
    },
  ];

  const shell = document.querySelector("[data-testimonial]");
  const prevBtn = document.querySelector("[data-test-prev]");
  const nextBtn = document.querySelector("[data-test-next]");
  const dotsWrap = document.querySelector("[data-test-dots]");

  let index = 0;
  let timer = null;

  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    testimonials.forEach((_, i) => {
      const d = document.createElement("div");
      d.className = `dot${i === index ? " is-active" : ""}`;
      d.setAttribute("role", "button");
      d.setAttribute("tabindex", "0");
      d.addEventListener("click", () => goTo(i, true));
      d.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") goTo(i, true);
      });
      dotsWrap.appendChild(d);
    });
  }

  function render() {
    if (!shell) return;

    const t = testimonials[index];
    shell.style.opacity = "0";

    const apply = () => {
      shell.innerHTML = `
        <div class="testimonial-text">${t.text}</div>
        <div class="testimonial-person">
          <div class="person-avatar">${t.initial}</div>
          <div>
            <div class="person-name">${t.name}</div>
            <div class="person-role">${t.role}</div>
          </div>
        </div>
      `;
      shell.style.opacity = "1";
      renderDots();
    };

    if (prefersReducedMotion) {
      apply();
      return;
    }

    window.setTimeout(apply, 160);
  }

  function next(userInitiated = false) {
    index = (index + 1) % testimonials.length;
    render();
    if (userInitiated) restart();
  }

  function prev(userInitiated = false) {
    index = (index - 1 + testimonials.length) % testimonials.length;
    render();
    if (userInitiated) restart();
  }

  function goTo(i, userInitiated = false) {
    index = Math.max(0, Math.min(testimonials.length - 1, i));
    render();
    if (userInitiated) restart();
  }

  function restart() {
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) return;
    timer = window.setInterval(() => next(false), 6500);
  }

  if (prevBtn) prevBtn.addEventListener("click", () => prev(true));
  if (nextBtn) nextBtn.addEventListener("click", () => next(true));

  if (shell) {
    shell.style.transition = "opacity 220ms ease";
    render();
    restart();
  }

  // Contact form: lightweight front-end validation only
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = contactForm.querySelector("#name");
      const email = contactForm.querySelector("#email");
      const message = contactForm.querySelector("#message");

      const ok =
        name?.value.trim() && email?.value.trim() && message?.value.trim();
      if (!ok) {
        contactForm.classList.add("was-validated");
        return;
      }

      // Demo behavior: clear form
      contactForm.reset();
      contactForm.classList.remove("was-validated");
    });
  }
})();
