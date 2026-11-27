/**
 * Aurora Auth — UI Controller & DOM Interactions
 */
(function (global, doc) {
  "use strict";

  const auth = global.AuroraAuth;

  const VIEW_TITLES = {
    signin: "Aurora Auth — Sign In",
    signup: "Aurora Auth — Create Account",
    forgot: "Aurora Auth — Reset Password",
    dashboard: "Aurora Auth — Dashboard",
  };

  const views = {
    signin: doc.getElementById("view-signin"),
    signup: doc.getElementById("view-signup"),
    forgot: doc.getElementById("view-forgot"),
    dashboard: doc.getElementById("view-dashboard"),
  };

  const toastContainer = doc.getElementById("toast-container");
  const themeToggle = doc.getElementById("theme-toggle");
  const themeLabel = doc.getElementById("theme-label");

  // Sign-In elements
  const signinForm = doc.getElementById("signin-form");
  const signinEmail = doc.getElementById("signin-email");
  const signinPassword = doc.getElementById("signin-password");
  const rememberMe = doc.getElementById("remember-me");
  const signinSubmit = doc.getElementById("signin-submit");
  const signinFormError = doc.getElementById("signin-form-error");

  // Sign-Up elements
  const signupForm = doc.getElementById("signup-form");
  const signupName = doc.getElementById("signup-name");
  const signupEmail = doc.getElementById("signup-email");
  const signupPassword = doc.getElementById("signup-password");
  const signupConfirm = doc.getElementById("signup-confirm");
  const signupTerms = doc.getElementById("signup-terms");
  const signupSubmit = doc.getElementById("signup-submit");
  const signupFormError = doc.getElementById("signup-form-error");
  const strengthMeter = doc.querySelector(".strength-meter");
  const strengthLabel = doc.getElementById("strength-label");
  const passwordRulesList = doc.getElementById("password-rules");

  // Forgot password elements
  const forgotForm = doc.getElementById("forgot-form");
  const forgotEmail = doc.getElementById("forgot-email");
  const forgotSubmit = doc.getElementById("forgot-submit");
  const forgotSuccess = doc.getElementById("forgot-success");
  const forgotSuccessText = doc.getElementById("forgot-success-text");

  // Dashboard elements
  const userAvatar = doc.getElementById("user-avatar");
  const userNameDisplay = doc.getElementById("user-name-display");
  const userEmailDisplay = doc.getElementById("user-email-display");
  const sessionTimeDisplay = doc.getElementById("session-time-display");
  const signoutBtn = doc.getElementById("signout-btn");
  const resetDemoBtn = doc.getElementById("reset-demo-btn");

  function showToast(message, type = "info") {
    const toast = doc.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    global.setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function applyTheme(theme) {
    doc.documentElement.setAttribute("data-theme", theme);
    themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
    auth.saveTheme(theme);
  }

  function setFieldError(inputEl, errorId, message) {
    const errorEl = doc.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message || "";
    }
    if (inputEl) {
      inputEl.classList.toggle("input-invalid", Boolean(message));
      inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function setFormAlert(alertEl, message) {
    if (!alertEl) return;
    alertEl.textContent = message || "";
    alertEl.classList.toggle("hidden", !message);
  }

  function setLoading(buttonEl, isLoading) {
    buttonEl.disabled = isLoading;
    buttonEl.classList.toggle("is-loading", isLoading);
  }

  function switchView(targetView) {
    Object.entries(views).forEach(([key, section]) => {
      section.classList.toggle("hidden", key !== targetView);
    });
    doc.title = VIEW_TITLES[targetView] || "Aurora Auth";
  }

  function getInitials(name) {
    const parts = String(name || "AU")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "AU";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderDashboard(session) {
    userAvatar.textContent = getInitials(session.name);
    userNameDisplay.textContent = session.name;
    userEmailDisplay.textContent = session.email;
    sessionTimeDisplay.textContent = new Date(session.signedInAt).toLocaleString();
    switchView("dashboard");
  }

  function fillDemoCredentials() {
    switchView("signin");
    signinEmail.value = auth.DEMO_CREDENTIALS.email;
    signinPassword.value = auth.DEMO_CREDENTIALS.password;
    setFieldError(signinEmail, "signin-email-error", "");
    setFieldError(signinPassword, "signin-password-error", "");
    setFormAlert(signinFormError, "");
    showToast("Demo credentials filled. Click Sign in to continue.", "info");
  }

  function updateStrengthMeter(password) {
    const result = auth.evaluatePasswordStrength(password);
    strengthMeter.setAttribute("data-score", String(result.score));
    strengthLabel.textContent = result.label;

    const ruleItems = passwordRulesList.querySelectorAll("li[data-rule]");
    ruleItems.forEach((item) => {
      const ruleName = item.getAttribute("data-rule");
      item.classList.toggle("met", Boolean(result.rules[ruleName]));
    });
  }

  function bindEvents() {
    // Theme switching
    themeToggle.addEventListener("click", () => {
      const current = doc.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    // View switchers
    doc.querySelectorAll("[data-switch-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-switch-view");
        forgotSuccess.classList.add("hidden");
        setFormAlert(signinFormError, "");
        setFormAlert(signupFormError, "");
        switchView(target);
      });
    });

    // Password show/hide toggles
    doc.querySelectorAll(".toggle-password").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = doc.getElementById(btn.getAttribute("data-target"));
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.setAttribute("aria-pressed", String(!showing));
        btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      });
    });

    // Demo fill buttons
    const fillBtn = doc.getElementById("fill-demo-btn");
    const quickDemoLink = doc.getElementById("quick-demo-link");
    if (fillBtn) fillBtn.addEventListener("click", fillDemoCredentials);
    if (quickDemoLink) {
      quickDemoLink.addEventListener("click", (e) => {
        e.preventDefault();
        fillDemoCredentials();
      });
    }

    // OAuth demo buttons
    doc.querySelectorAll(".btn-oauth").forEach((btn) => {
      btn.addEventListener("click", () => {
        const provider = btn.getAttribute("data-provider");
        showToast(`${provider} OAuth requires a backend redirect URI in production.`, "info");
      });
    });

    // Sign-In submission
    signinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setFormAlert(signinFormError, "");

      const email = signinEmail.value.trim();
      const password = signinPassword.value;
      let valid = true;

      if (!auth.isValidEmail(email)) {
        setFieldError(signinEmail, "signin-email-error", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(signinEmail, "signin-email-error", "");
      }

      if (!password) {
        setFieldError(signinPassword, "signin-password-error", "Password is required.");
        valid = false;
      } else {
        setFieldError(signinPassword, "signin-password-error", "");
      }

      if (!valid) return;

      setLoading(signinSubmit, true);
      try {
        const session = await auth.signIn({
          email,
          password,
          remember: rememberMe.checked,
        });
        signinPassword.value = "";
        showToast(`Welcome back, ${session.name}!`, "success");
        renderDashboard(session);
      } catch (err) {
        setFormAlert(signinFormError, err.message);
      } finally {
        setLoading(signinSubmit, false);
      }
    });

    // Real-time strength meter
    signupPassword.addEventListener("input", () => {
      updateStrengthMeter(signupPassword.value);
    });

    // Sign-Up submission
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setFormAlert(signupFormError, "");

      const name = signupName.value.trim();
      const email = signupEmail.value.trim();
      const password = signupPassword.value;
      const confirm = signupConfirm.value;
      const strength = auth.evaluatePasswordStrength(password);
      let valid = true;

      if (name.length < 2) {
        setFieldError(signupName, "signup-name-error", "Enter at least 2 characters.");
        valid = false;
      } else {
        setFieldError(signupName, "signup-name-error", "");
      }

      if (!auth.isValidEmail(email)) {
        setFieldError(signupEmail, "signup-email-error", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(signupEmail, "signup-email-error", "");
      }

      if (strength.score < 3) {
        setFieldError(
          signupPassword,
          "signup-password-error",
          "Use at least 8 characters and meet 3+ strength rules."
        );
        valid = false;
      } else {
        setFieldError(signupPassword, "signup-password-error", "");
      }

      if (confirm !== password || !confirm) {
        setFieldError(signupConfirm, "signup-confirm-error", "Passwords do not match.");
        valid = false;
      } else {
        setFieldError(signupConfirm, "signup-confirm-error", "");
      }

      if (!signupTerms.checked) {
        setFieldError(null, "signup-terms-error", "Please accept the demo terms to continue.");
        valid = false;
      } else {
        setFieldError(null, "signup-terms-error", "");
      }

      if (!valid) return;

      setLoading(signupSubmit, true);
      try {
        const session = await auth.signUp({ name, email, password });
        signupForm.reset();
        updateStrengthMeter("");
        showToast("Account created! You are now signed in.", "success");
        renderDashboard(session);
      } catch (err) {
        setFormAlert(signupFormError, err.message);
      } finally {
        setLoading(signupSubmit, false);
      }
    });

    // Forgot password submission
    forgotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      forgotSuccess.classList.add("hidden");

      const email = forgotEmail.value.trim();
      if (!auth.isValidEmail(email)) {
        setFieldError(forgotEmail, "forgot-email-error", "Please enter a valid email address.");
        return;
      }
      setFieldError(forgotEmail, "forgot-email-error", "");

      setLoading(forgotSubmit, true);
      try {
        const result = await auth.requestPasswordReset(email);
        forgotSuccessText.textContent = result.message;
        forgotSuccess.classList.remove("hidden");
        showToast("Reset instructions simulated.", "info");
      } finally {
        setLoading(forgotSubmit, false);
      }
    });

    // Sign out
    signoutBtn.addEventListener("click", () => {
      auth.signOut();
      showToast("You have been signed out.", "info");
      switchView("signin");
    });

    // Reset demo storage
    resetDemoBtn.addEventListener("click", async () => {
      await auth.resetDemoData();
      signinForm.reset();
      showToast("Demo data reset to default.", "info");
      switchView("signin");
    });
  }

  async function init() {
    applyTheme(auth.getSavedTheme());
    await auth.ensureDemoUser();

    const remembered = auth.getRememberedEmail();
    if (remembered) {
      signinEmail.value = remembered;
      rememberMe.checked = true;
    }

    bindEvents();

    const activeSession = auth.getSession();
    if (activeSession) {
      renderDashboard(activeSession);
    } else {
      switchView("signin");
    }
  }

  init();
})(window, document);
