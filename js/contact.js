document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("[data-contact-form]");
  const feedback = document.querySelector("#contact-feedback");
  const coverage = document.querySelector("#contact-coverage");
  const profile = document.querySelector("#contact-profile");
  const method = document.querySelector("#contact-method");
  const contactDetail = document.querySelector("#contact-detail");
  const contactDetailLabel = document.querySelector("[data-contact-detail-label]");
  const zip = document.querySelector("#contact-zip");
  const matchStorageKey = "northbound-match-request";

  const contactMethodConfig = {
    Email: {
      label: "Email",
      type: "email",
      autocomplete: "email",
      placeholder: "you@example.com",
    },
    Phone: {
      label: "Phone",
      type: "tel",
      autocomplete: "tel",
      placeholder: "(555) 123-4567",
    },
    Text: {
      label: "Mobile number",
      type: "tel",
      autocomplete: "tel",
      placeholder: "(555) 123-4567",
    },
  };

  if (method && contactDetail && contactDetailLabel) {
    const syncContactField = () => {
      const selectedMethod = contactMethodConfig[method.value] || contactMethodConfig.Email;

      contactDetailLabel.textContent = selectedMethod.label;
      contactDetail.type = selectedMethod.type;
      contactDetail.autocomplete = selectedMethod.autocomplete;
      contactDetail.placeholder = selectedMethod.placeholder;
      contactDetail.value = "";
    };

    method.addEventListener("change", syncContactField);
    syncContactField();
  }

  const storedMatchState = window.localStorage.getItem(matchStorageKey);

  if (storedMatchState) {
    try {
      const parsed = JSON.parse(storedMatchState);

      if (coverage && parsed.coverage) {
        coverage.value = parsed.coverage;
      }

      if (profile && parsed.situation) {
        profile.value = parsed.situation;
      }

      if (method && parsed.contact) {
        method.value = parsed.contact;
      }

      if (zip && /^[0-9]{5}$/.test(String(parsed.zip || "").trim())) {
        zip.value = parsed.zip;
      } else if (zip && /^[0-9]{5}$/.test(String(parsed.location || "").trim())) {
        zip.value = parsed.location;
      }

      if (method && contactDetail && contactDetailLabel) {
        const selectedMethod = contactMethodConfig[method.value] || contactMethodConfig.Email;
        contactDetailLabel.textContent = selectedMethod.label;
        contactDetail.type = selectedMethod.type;
        contactDetail.autocomplete = selectedMethod.autocomplete;
        contactDetail.placeholder = selectedMethod.placeholder;
      }
    } catch (error) {
      window.localStorage.removeItem(matchStorageKey);
    }
  }

  if (form && feedback) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.reportValidity()) {
        return;
      }

      const formData = new FormData(form);
      const name = String(formData.get("name") || "").trim();
      const selectedCoverage = String(formData.get("coverage") || "coverage options").trim();
      const selectedProfile = String(formData.get("profile") || "driver profile").trim().toLowerCase();

      feedback.textContent = `${name}, your request was captured for ${selectedCoverage.toLowerCase()} comparison follow-up with a ${selectedProfile} path.`;
      form.reset();

      if (method && contactDetail && contactDetailLabel) {
        method.value = "Email";
        const selectedMethod = contactMethodConfig.Email;
        contactDetailLabel.textContent = selectedMethod.label;
        contactDetail.type = selectedMethod.type;
        contactDetail.autocomplete = selectedMethod.autocomplete;
        contactDetail.placeholder = selectedMethod.placeholder;
      }

      window.localStorage.removeItem(matchStorageKey);
    });
  }
});
