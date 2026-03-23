document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide?.createIcons) {
    window.lucide.createIcons();
  }

  const leadForm = document.querySelector("[data-home-form]");
  const heroZipInput = document.querySelector("#hero-zip");
  const leadFeedback = document.querySelector("#hero-feedback");
  const matchSummary = document.querySelector("[data-match-summary]");
  const summaryCoverage = document.querySelector("[data-summary-coverage]");
  const summarySituation = document.querySelector("[data-summary-situation]");
  const summaryLocation = document.querySelector("[data-summary-location]");
  const summaryContact = document.querySelector("[data-summary-contact]");
  const matchChoices = document.querySelectorAll("[data-match-group]");
  const matchInput = document.querySelector("[data-match-location]");
  const matchFeedback = document.querySelector("#match-feedback");
  const continueButtons = document.querySelectorAll("[data-match-continue]");
  const faqTriggers = document.querySelectorAll("[data-faq-trigger]");
  const matchStorageKey = "northbound-match-request";

  const matchState = {
    coverage: "Liability",
    situation: "Standard driver",
    contact: "Email",
    location: "your area",
    zip: "",
  };

  const renderSummary = () => {
    if (matchSummary) {
      matchSummary.textContent = `${matchState.coverage}, ${matchState.situation.toLowerCase()}, ${matchState.location}, with a preference for ${matchState.contact.toLowerCase()} follow-up.`;
    }

    if (summaryCoverage) {
      summaryCoverage.textContent = matchState.coverage;
    }

    if (summarySituation) {
      summarySituation.textContent = matchState.situation.replace(" driver", "");
    }

    if (summaryLocation) {
      summaryLocation.textContent = matchState.location === "your area" ? "Not provided" : matchState.location;
    }

    if (summaryContact) {
      summaryContact.textContent = matchState.contact;
    }
  };

  const persistMatchState = () => {
    const normalizedLocation =
      matchState.location === "your area" && heroZipInput?.value.trim()
        ? heroZipInput.value.trim()
        : matchState.location;

    window.localStorage.setItem(
      matchStorageKey,
      JSON.stringify({
        coverage: matchState.coverage,
        situation: matchState.situation,
        contact: matchState.contact,
        zip: heroZipInput?.value.trim() || matchState.zip || "",
        location: normalizedLocation === "your area" ? "Not provided" : normalizedLocation,
      })
    );
  };

  matchChoices.forEach((group) => {
    group.querySelectorAll(".match-choice").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll(".match-choice").forEach((choice) => {
          choice.classList.remove("is-selected");
        });

        button.classList.add("is-selected");
        matchState[group.dataset.matchGroup] = button.dataset.value;
        renderSummary();
        persistMatchState();
      });
    });
  });

  if (matchInput) {
    matchInput.addEventListener("input", () => {
      matchState.location = matchInput.value.trim() || "your area";
      renderSummary();
      persistMatchState();
    });
  }

  if (heroZipInput) {
    heroZipInput.addEventListener("input", () => {
      matchState.zip = heroZipInput.value.trim();
      persistMatchState();
    });
  }

  renderSummary();
  persistMatchState();

  if (leadForm && leadFeedback && heroZipInput) {
    leadForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!leadForm.reportValidity()) {
        return;
      }

      const formData = new FormData(leadForm);
      const zip = String(formData.get("zip") || "").trim();

      if (matchInput && !matchInput.value.trim()) {
        matchInput.value = zip;
      }

      matchState.zip = zip;
      matchState.location = zip || matchState.location;
      renderSummary();
      persistMatchState();
      leadFeedback.textContent = `Next step prepared for ${zip}: you can review quote options and decide whether to continue to provider matching.`;
    });
  }

  const animateAccordion = (panel, expand) => {
    if (!panel) {
      return;
    }

    panel.hidden = false;
    panel.style.overflow = "hidden";

    if (expand) {
      panel.style.display = "block";
      panel.style.height = "0px";
      panel.style.opacity = "0";

      requestAnimationFrame(() => {
        panel.style.height = `${panel.scrollHeight}px`;
        panel.style.opacity = "1";
      });

      const onExpandEnd = (event) => {
        if (event.propertyName !== "height") {
          return;
        }

        panel.style.height = "auto";
        panel.style.overflow = "";
        panel.removeEventListener("transitionend", onExpandEnd);
      };

      panel.addEventListener("transitionend", onExpandEnd);
      return;
    }

    panel.style.height = `${panel.scrollHeight}px`;
    panel.style.opacity = "1";

    requestAnimationFrame(() => {
      panel.style.height = "0px";
      panel.style.opacity = "0";
    });

    const onCollapseEnd = (event) => {
      if (event.propertyName !== "height") {
        return;
      }

      panel.hidden = true;
      panel.style.height = "";
      panel.style.opacity = "";
      panel.style.overflow = "";
      panel.removeEventListener("transitionend", onCollapseEnd);
    };

    panel.addEventListener("transitionend", onCollapseEnd);
  };

  faqTriggers.forEach((trigger) => {
    const item = trigger.closest(".accordion-item");
    const panel = item ? item.querySelector(".accordion-panel") : null;
    const isExpanded = trigger.getAttribute("aria-expanded") === "true";

    if (!panel) {
      return;
    }

    if (isExpanded) {
      panel.hidden = false;
      panel.style.height = "auto";
      panel.style.opacity = "1";
    } else {
      panel.hidden = true;
      panel.style.height = "0px";
      panel.style.opacity = "0";
    }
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

        if (otherPanel) {
          animateAccordion(otherPanel, false);
        }
      });

      trigger.setAttribute("aria-expanded", String(!isExpanded));

      if (panel) {
        animateAccordion(panel, !isExpanded);
      }
    });
  });

  if (matchFeedback) {
    continueButtons.forEach((button) => {
      button.addEventListener("click", () => {
        persistMatchState();
        matchFeedback.textContent = "Your comparison preferences are set. Continue to the contact page if you want to request provider quote options.";
      });
    });
  }
});
