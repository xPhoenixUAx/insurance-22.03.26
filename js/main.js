document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".site-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const dropdowns = document.querySelectorAll("[data-dropdown]");
  const page = body.dataset.page;
  const cookieConsentKey = "northbound-cookie-consent";
  const mobileCallBubbleDismissKey = "northbound-mobile-call-bubble-dismissed";

  if (page) {
    const currentLink = document.querySelector(`[data-nav="${page}"]`);

    if (currentLink) {
      if (currentLink.matches("a")) {
        currentLink.setAttribute("aria-current", "page");
      } else {
        currentLink.classList.add("is-current");
      }
    }
  }

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const setHeaderState = () => {
    if (!header) {
      return;
    }

    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  const closeDropdowns = (activeDropdown = null) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== activeDropdown) {
        const toggle = dropdown.querySelector("[data-dropdown-toggle]");

        dropdown.dataset.open = "false";

        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
        }
      }
    });
  };

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector("[data-dropdown-toggle]");

    if (!toggle) {
      return;
    }

    dropdown.dataset.open = "false";
    toggle.setAttribute("aria-expanded", "false");

    toggle.addEventListener("click", (event) => {
      event.preventDefault();

      const isOpen = dropdown.dataset.open === "true";
      closeDropdowns(dropdown);
      dropdown.dataset.open = String(!isOpen);
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    dropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        dropdown.dataset.open = "false";
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    dropdown.addEventListener("mouseenter", () => {
      if (window.innerWidth > 920) {
        closeDropdowns(dropdown);
        dropdown.dataset.open = "true";
        toggle.setAttribute("aria-expanded", "true");
      }
    });

    dropdown.addEventListener("mouseleave", () => {
      if (window.innerWidth > 920) {
        dropdown.dataset.open = "false";
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-dropdown]")) {
      closeDropdowns();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDropdowns();
    }
  });

  if (nav && navToggle) {
    const closeMenu = () => {
      nav.dataset.open = "false";
      navToggle.setAttribute("aria-expanded", "false");
      body.classList.remove("menu-open");
      closeDropdowns();
    };

    navToggle.addEventListener("click", () => {
      const isOpen = nav.dataset.open === "true";
      nav.dataset.open = String(!isOpen);
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      body.classList.toggle("menu-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) {
        closeMenu();
      } else {
        closeDropdowns();
      }
    });
  }

  const revealNodes = document.querySelectorAll("[data-reveal]");

  if (revealNodes.length) {
    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            activeObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    revealNodes.forEach((node) => observer.observe(node));
  }

  const existingConsent = window.localStorage.getItem(cookieConsentKey);
  const mobileCall = document.querySelector(".mobile-call");

  if (!existingConsent) {
    const banner = document.createElement("aside");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML = `
      <div class="cookie-banner__copy">
        <strong>Cookie notice</strong>
        <p>
          We use cookies to keep the site working, understand usage, and improve the comparison experience.
          Read our <a href="cookie-policy.html">Cookie Policy</a>.
        </p>
      </div>
      <div class="cookie-banner__actions">
        <button class="btn btn-secondary" type="button" data-cookie-choice="essential">Only essential</button>
        <button class="btn btn-primary" type="button" data-cookie-choice="accepted">Accept all</button>
      </div>
    `;

    document.body.appendChild(banner);
    window.requestAnimationFrame(() => {
      banner.dataset.visible = "true";
    });

    banner.querySelectorAll("[data-cookie-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        const choice = button.getAttribute("data-cookie-choice") || "essential";
        window.localStorage.setItem(cookieConsentKey, choice);
        banner.dataset.visible = "false";

        window.setTimeout(() => {
          banner.remove();
        }, 220);
      });
    });
  }

  if (mobileCall) {
    const bubble = document.createElement("div");
    bubble.className = "mobile-call-bubble";
    bubble.setAttribute("aria-hidden", "true");
    bubble.innerHTML = `
      <span>Call to compare</span>
      <button type="button" class="mobile-call-bubble__close" aria-label="Dismiss call prompt">×</button>
    `;
    document.body.appendChild(bubble);

    const closeBubble = () => {
      bubble.dataset.visible = "false";
      bubble.setAttribute("aria-hidden", "true");
    };

    bubble.querySelector(".mobile-call-bubble__close")?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.localStorage.setItem(mobileCallBubbleDismissKey, "true");
      closeBubble();
    });

    const syncMobileCallBubble = () => {
      const dismissed = window.localStorage.getItem(mobileCallBubbleDismissKey) === "true";
      const shouldShow =
        !dismissed &&
        window.innerWidth <= 920 &&
        window.scrollY > Math.max(240, (document.documentElement.scrollHeight - window.innerHeight) * 0.5);

      if (shouldShow) {
        bubble.dataset.visible = "true";
        bubble.setAttribute("aria-hidden", "false");
      } else {
        closeBubble();
      }
    };

    syncMobileCallBubble();
    window.addEventListener("scroll", syncMobileCallBubble, { passive: true });
    window.addEventListener("resize", syncMobileCallBubble);
  }
});
