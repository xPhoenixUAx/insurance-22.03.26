document.addEventListener("DOMContentLoaded", () => {
  const pageTitle = document.body.dataset.coverage || "coverage";
  const form = document.querySelector("[data-coverage-request]");
  const feedback = document.querySelector("#coverage-feedback");
  const faqTriggers = document.querySelectorAll("[data-detail-faq-trigger]");
  const animationDuration = 260;

  const setPanelState = (panel, expanded) => {
    if (!panel) {
      return;
    }

    panel.hidden = false;
    panel.style.overflow = "hidden";
    panel.style.transition = `height ${animationDuration}ms ease, opacity ${animationDuration}ms ease`;

    if (expanded) {
      panel.style.height = "auto";
      panel.style.opacity = "1";
      return;
    }

    panel.style.height = "0px";
    panel.style.opacity = "0";
    panel.hidden = true;
  };

  const openPanel = (panel) => {
    if (!panel) {
      return;
    }

    panel.hidden = false;
    panel.style.overflow = "hidden";
    panel.style.transition = `height ${animationDuration}ms ease, opacity ${animationDuration}ms ease`;
    panel.style.height = "0px";
    panel.style.opacity = "0";

    requestAnimationFrame(() => {
      panel.style.height = `${panel.scrollHeight}px`;
      panel.style.opacity = "1";
    });

    window.setTimeout(() => {
      panel.style.height = "auto";
    }, animationDuration);
  };

  const closePanel = (panel) => {
    if (!panel || panel.hidden) {
      return;
    }

    panel.style.overflow = "hidden";
    panel.style.transition = `height ${animationDuration}ms ease, opacity ${animationDuration}ms ease`;
    panel.style.height = `${panel.scrollHeight}px`;
    panel.style.opacity = "1";

    requestAnimationFrame(() => {
      panel.style.height = "0px";
      panel.style.opacity = "0";
    });

    window.setTimeout(() => {
      panel.hidden = true;
    }, animationDuration);
  };

  faqTriggers.forEach((trigger) => {
    const item = trigger.closest(".accordion-item");
    const panel = item ? item.querySelector(".accordion-panel") : null;
    const expanded = trigger.getAttribute("aria-expanded") === "true";

    setPanelState(panel, expanded);
  });

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion-item");
      const panel = item ? item.querySelector(".accordion-panel") : null;
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      faqTriggers.forEach((otherTrigger) => {
        const otherItem = otherTrigger.closest(".accordion-item");
        const otherPanel = otherItem ? otherItem.querySelector(".accordion-panel") : null;

        otherTrigger.setAttribute("aria-expanded", "false");
        closePanel(otherPanel);
      });

      trigger.setAttribute("aria-expanded", String(!isExpanded));

      if (panel) {
        if (isExpanded) {
          closePanel(panel);
        } else {
          openPanel(panel);
        }
      }
    });
  });

  if (form && feedback) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.reportValidity()) {
        return;
      }

      const formData = new FormData(form);
      const zip = String(formData.get("zip") || "").trim();
      const contact = String(formData.get("contact") || "").trim().toLowerCase();

      feedback.textContent = `${pageTitle} comparison preferences were prepared for ${zip}. The next step is choosing which providers you want to hear from by ${contact}.`;
      form.reset();
    });
  }
});
