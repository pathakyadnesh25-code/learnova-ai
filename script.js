
"use strict";

/* =========================================================
   LEARNOVA.AI — MAIN WEBSITE JAVASCRIPT
   Shared website functions + Supabase Authentication
========================================================= */

(function () {
  /* -------------------------------------------------------
     1. SUPABASE CONFIGURATION
     Replace these two values with your own project details.
  ------------------------------------------------------- */

  const SUPABASE_URL = "https://nyvzbswhoaquicqmiqzg.supabase.co";
  const SUPABASE_KEY = "sb_publishable_M3cwdJd330gJOI09KlNRLg_2yPsLVzE";

  let supabaseClient = null;

  function initializeSupabase() {
    if (
      !SUPABASE_URL.startsWith("https://") ||
      SUPABASE_URL.includes("https://nyvzbswhoaquicqmiqzg.supabase.co") ||
      !SUPABASE_KEY ||
      SUPABASE_KEY.includes("sb_publishable_M3cwdJd330gJOI09KlNRLg_2yPsLVzE")
    ) {
      console.warn("LEARNOVA: Add your Supabase URL and publishable/anon key.");
      return null;
    }

    if (!window.supabase || !window.supabase.createClient) {
      console.error("Supabase library could not be loaded.");
      return null;
    }

    try {
      supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );
      return supabaseClient;
    } catch (error) {
      console.error("Supabase initialization error:", error);
      return null;
    }
  }

  /* -------------------------------------------------------
     2. SAFE LOCAL STORAGE
  ------------------------------------------------------- */

  const STORAGE_KEYS = {
    profile: "learnovaProfile",
    bookmarks: "learnovaBookmarks",
    tasks: "learnovaStudyTasks",
    studySeconds: "learnovaStudySeconds",
    tests: "learnovaTests",
    currentAttempt: "learnovaCurrentAttempt",
    theme: "learnovaTheme"
  };

  const Storage = {
    get(key, fallback = null) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch (error) {
        console.warn("LEARNOVA storage read error:", error);
        return fallback;
      }
    },

    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.warn("LEARNOVA storage write error:", error);
        return false;
      }
    },

    remove(key) {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        console.warn("LEARNOVA storage remove error:", error);
        return false;
      }
    }
  };

  /* -------------------------------------------------------
     3. COMMON HELPERS
  ------------------------------------------------------- */

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };
      return entities[character];
    });
  }

  function setMessage(element, message, type = "") {
    if (!element) return;

    element.textContent = message;
    element.classList.remove(
      "auth-message-error",
      "auth-message-success"
    );

    if (type === "error") {
      element.classList.add("auth-message-error");
    }

    if (type === "success") {
      element.classList.add("auth-message-success");
    }
  }

  function getFriendlyAuthError(error) {
    const message = String(error?.message || "").toLowerCase();

    if (message.includes("invalid login credentials")) {
      return "Incorrect email or password. Please check and try again.";
    }

    if (message.includes("already registered") ||
        message.includes("user already registered")) {
      return "An account with this email already exists. Please log in.";
    }

    if (message.includes("password should be at least")) {
      return "Your password must contain at least 8 characters.";
    }

    if (message.includes("email not confirmed")) {
      return "Please verify your email address before logging in.";
    }

    if (message.includes("rate limit")) {
      return "Too many attempts. Please wait a little and try again.";
    }

    if (message.includes("fetch")) {
      return "Connection problem. Check your internet and try again.";
    }

    return error?.message || "Something went wrong. Please try again.";
  }

  /* -------------------------------------------------------
     4. TOAST NOTIFICATIONS
  ------------------------------------------------------- */

  let toastTimeout = null;

  function showToast(message, type = "success") {
    let toast = document.getElementById("learnova-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "learnova-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }

    toast.textContent = String(message);
    toast.className = "show";

    if (type === "success" || type === "error") {
      toast.classList.add(type);
    }

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* -------------------------------------------------------
     5. MOBILE NAVIGATION
  ------------------------------------------------------- */

  function setupMobileNavigation() {
    const toggleButtons = document.querySelectorAll(
      ".menu-toggle, [data-menu-toggle]"
    );

    toggleButtons.forEach((button) => {
      if (button.dataset.learnovaReady === "true") return;

      button.dataset.learnovaReady = "true";
      button.setAttribute("aria-expanded", "false");

      button.addEventListener("click", () => {
        const nav =
          button.parentElement?.querySelector(".nav-links") ||
          document.querySelector("[data-nav-links]") ||
          document.querySelector(".nav-links");

        if (!nav) return;

        const isOpen = nav.classList.toggle("open");

        button.setAttribute("aria-expanded", String(isOpen));
        button.setAttribute(
          "aria-label",
          isOpen ? "Close navigation menu" : "Open navigation menu"
        );
      });
    });

    document.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        const nav = link.closest(".nav-links");
        if (!nav) return;

        nav.classList.remove("open");

        const toggle = document.querySelector(
          ".menu-toggle, [data-menu-toggle]"
        );

        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* -------------------------------------------------------
     6. ACTIVE NAVIGATION LINK
  ------------------------------------------------------- */

  function setupActiveNavigation() {
    const currentPage =
      window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;

      try {
        const linkPage = new URL(href, window.location.href)
          .pathname.split("/").pop();

        if (linkPage === currentPage) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        } else {
          link.classList.remove("active");
          link.removeAttribute("aria-current");
        }
      } catch (error) {
        // Ignore invalid navigation URLs.
      }
    });
  }

  /* -------------------------------------------------------
     7. SCROLL REVEAL ANIMATIONS
  ------------------------------------------------------- */

  function setupRevealAnimations() {
    const elements = document.querySelectorAll("[data-reveal]");

    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));
  }

  /* -------------------------------------------------------
     8. INDIAN DATE AND LIVE CLOCK
  ------------------------------------------------------- */

  function setupDateAndTime() {
    const indiaOptions = { timeZone: "Asia/Kolkata" };

    document.querySelectorAll("[data-year], .current-year").forEach((el) => {
      el.textContent = new Intl.DateTimeFormat("en-IN", {
        ...indiaOptions,
        year: "numeric"
      }).format(new Date());
    });

    function updateDateAndClock() {
      const now = new Date();

      const dateText = new Intl.DateTimeFormat("en-IN", {
        ...indiaOptions,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);

      const timeText = new Intl.DateTimeFormat("en-IN", {
        ...indiaOptions,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }).format(now);

      document.querySelectorAll("[data-current-date]").forEach((el) => {
        el.textContent = dateText;
      });

      document.querySelectorAll("[data-live-clock]").forEach((el) => {
        el.textContent = timeText;
      });
    }

    updateDateAndClock();

    if (!window.learnovaClockInterval) {
      window.learnovaClockInterval = setInterval(
        updateDateAndClock,
        1000
      );
    }
  }

  /* -------------------------------------------------------
     9. PROFILE MANAGEMENT
  ------------------------------------------------------- */

  function getProfile() {
    return Storage.get(STORAGE_KEYS.profile, {});
  }

  function saveProfile(profile) {
    const current = getProfile();

    const updated = {
      ...current,
      ...profile,
      updatedAt: new Date().toISOString()
    };

    const saved = Storage.set(STORAGE_KEYS.profile, updated);

    if (saved) {
      updateProfileDisplay();
      showToast("Profile updated successfully.");
    } else {
      showToast("Could not save your profile.", "error");
    }

    return saved;
  }

  function updateProfileDisplay() {
    const profile = getProfile();

    document.querySelectorAll("[data-user-name]").forEach((el) => {
      el.textContent = profile.name || "Student";
    });

    document.querySelectorAll("[data-user-email]").forEach((el) => {
      el.textContent = profile.email || "Add your email";
    });

    document.querySelectorAll("[data-user-initial]").forEach((el) => {
      const name = profile.name || "Student";
      el.textContent = name.trim().charAt(0).toUpperCase();
    });

    document.querySelectorAll("[data-user-exam]").forEach((el) => {
      el.textContent = profile.exam || "Choose your examination";
    });
  }

  function setupProfileForms() {
    document.querySelectorAll("[data-profile-form]").forEach((form) => {
      if (form.dataset.learnovaReady === "true") return;

      form.dataset.learnovaReady = "true";

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const profile = {};

        ["name", "email", "phone", "exam", "target"].forEach((field) => {
          const value = formData.get(field);
          if (value !== null) {
            profile[field] = String(value).trim();
          }
        });

        saveProfile(profile);
      });
    });

    const profile = getProfile();

    document.querySelectorAll("[data-profile-field]").forEach((input) => {
      const field = input.dataset.profileField;

      if (field && profile[field] !== undefined) {
        input.value = profile[field];
      }
    });
  }

  /* -------------------------------------------------------
     10. SUPABASE SIGNUP AND LOGIN
  ------------------------------------------------------- */

  function setupAuthenticationForms() {
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");

    if (signupForm) {
      signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("signupMessage");
        const button = document.getElementById("signupButton");

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        const exam = document.getElementById("exam").value;
        const password = document.getElementById("newPassword").value;
        const confirm = document.getElementById("confirmPassword").value;

        if (password !== confirm) {
          setMessage(message, "Your passwords do not match.", "error");
          return;
        }

        if (password.length < 8) {
          setMessage(message, "Password must contain at least 8 characters.", "error");
          return;
        }

        if (!/^[6-9][0-9]{9}$/.test(mobile)) {
          setMessage(message, "Enter a valid 10-digit Indian mobile number.", "error");
          return;
        }

        if (!supabaseClient) {
          setMessage(
            message,
            "Authentication is not configured yet. Add your Supabase project URL and key in script.js.",
            "error"
          );
          return;
        }

        button.disabled = true;
        button.textContent = "Creating account...";
        setMessage(message, "Please wait while your account is created.");

        try {
          const redirectURL = new URL("login.html", window.location.href).href;

          const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: redirectURL,
              data: {
                full_name: name,
                mobile: mobile,
                exam: exam
              }
            }
          });

          if (error) throw error;

          Storage.set(STORAGE_KEYS.profile, {
            name,
            email,
            phone: mobile,
            exam,
            updatedAt: new Date().toISOString()
          });

          if (data.session) {
            setMessage(
              message,
              "Your account has been created successfully. Redirecting to your dashboard...",
              "success"
            );

            window.location.href = "student-dashboard.html";
          } else {
            setMessage(
              message,
              "Account created! Please check your email and click the verification link. After verifying, return here and log in.",
              "success"
            );

            signupForm.reset();
          }
        } catch (error) {
          console.error("Signup error:", error);
          setMessage(message, getFriendlyAuthError(error), "error");
        } finally {
          button.disabled = false;
          button.textContent = "Create account";
        }
      });
    }

    if (loginForm) {
      const passwordInput = document.getElementById("password");
      const showPassword = document.getElementById("showPassword");

      if (showPassword && passwordInput) {
        showPassword.addEventListener("change", () => {
          passwordInput.type = showPassword.checked ? "text" : "password";
        });
      }

      loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("loginMessage");
        const button = document.getElementById("loginButton");

        const email = document.getElementById("email").value.trim();
        const password = passwordInput.value;

        if (!supabaseClient) {
          setMessage(
            message,
            "Authentication is not configured yet. Add your Supabase project URL and key in script.js.",
            "error"
          );
          return;
        }

        button.disabled = true;
        button.textContent = "Logging in...";
        setMessage(message, "Verifying your account...");

        try {
          const { data, error } =
            await supabaseClient.auth.signInWithPassword({
              email,
              password
            });

          if (error) throw error;

          const user = data.user;
          const metadata = user.user_metadata || {};
          const existing = getProfile();

          Storage.set(STORAGE_KEYS.profile, {
            ...existing,
            name: metadata.full_name || existing.name || "Student",
            email: user.email || email,
            phone: metadata.mobile || existing.phone || "",
            exam: metadata.exam || existing.exam || "",
            updatedAt: new Date().toISOString()
          });

          setMessage(
            message,
            "Login successful. Opening your dashboard...",
            "success"
          );

          window.location.href = "student-dashboard.html";
        } catch (error) {
          console.error("Login error:", error);
          setMessage(message, getFriendlyAuthError(error), "error");
        } finally {
          button.disabled = false;
          button.textContent = "Log in";
        }
      });
    }
  }

  /* -------------------------------------------------------
     11. SESSION AND LOGOUT HELPERS
  ------------------------------------------------------- */

  async function getCurrentUser() {
    if (!supabaseClient) return null;

    try {
      const { data, error } = await supabaseClient.auth.getUser();
      if (error) return null;
      return data.user || null;
    } catch (error) {
      console.error("Session check error:", error);
      return null;
    }
  }

  async function logout() {
    if (!supabaseClient) {
      showToast("Supabase authentication is not configured.", "error");
      return false;
    }

    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;

      window.location.href = "login.html";
      return true;
    } catch (error) {
      console.error("Logout error:", error);
      showToast(getFriendlyAuthError(error), "error");
      return false;
    }
  }

  function setupLogoutButtons() {
    document.querySelectorAll("[data-logout], #logoutButton").forEach((button) => {
      if (button.dataset.learnovaReady === "true") return;

      button.dataset.learnovaReady = "true";
      button.addEventListener("click", logout);
    });
  }

  /* -------------------------------------------------------
     12. BOOKMARK MANAGEMENT
  ------------------------------------------------------- */

  function getBookmarks() {
    const bookmarks = Storage.get(STORAGE_KEYS.bookmarks, []);
    return Array.isArray(bookmarks) ? bookmarks : [];
  }

  function isBookmarked(id) {
    return getBookmarks().some((item) => {
      return String(typeof item === "object" ? item.id : item) === String(id);
    });
  }

  function toggleBookmark(id, title = "") {
    if (!id) return false;

    const bookmarks = getBookmarks();

    const existingIndex = bookmarks.findIndex((item) => {
      return String(typeof item === "object" ? item.id : item) === String(id);
    });

    let added = false;

    if (existingIndex >= 0) {
      bookmarks.splice(existingIndex, 1);
    } else {
      bookmarks.push({
        id: String(id),
        title: String(title || id),
        savedAt: new Date().toISOString()
      });
      added = true;
    }

    const saved = Storage.set(STORAGE_KEYS.bookmarks, bookmarks);

    if (saved) {
      updateBookmarkButtons();
      updateBookmarkCount();
      showToast(added ? "Added to bookmarks." : "Removed from bookmarks.");
    }

    return added;
  }

  function updateBookmarkButtons() {
    document.querySelectorAll("[data-bookmark-toggle]").forEach((button) => {
      const id = button.dataset.bookmarkToggle;
      if (!id) return;

      const saved = isBookmarked(id);

      button.classList.toggle("bookmarked", saved);
      button.setAttribute("aria-pressed", String(saved));

      const label = button.querySelector("[data-bookmark-label]");
      if (label) {
        label.textContent = saved ? "Bookmarked" : "Bookmark";
      }
    });
  }

  function updateBookmarkCount() {
    const count = getBookmarks().length;

    document.querySelectorAll("[data-bookmark-count]").forEach((el) => {
      el.textContent = count;
    });
  }

  function setupBookmarkButtons() {
    document.querySelectorAll("[data-bookmark-toggle]").forEach((button) => {
      if (button.dataset.learnovaReady === "true") return;

      button.dataset.learnovaReady = "true";

      button.addEventListener("click", () => {
        const id = button.dataset.bookmarkToggle;
        const title =
          button.dataset.bookmarkTitle ||
          button.getAttribute("aria-label") ||
          id;

        toggleBookmark(id, title);
      });
    });

    updateBookmarkButtons();
    updateBookmarkCount();
  }

  /* -------------------------------------------------------
     13. STUDY TIME TRACKING
  ------------------------------------------------------- */

  let studySessionSeconds = 0;
  let studyInterval = null;

  function getTotalStudySeconds() {
    const total = Number(Storage.get(STORAGE_KEYS.studySeconds, 0));
    return Number.isFinite(total) && total >= 0 ? total : 0;
  }

  function formatStudyTime(seconds) {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);

    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  function updateStudyTimeDisplay() {
    const total = getTotalStudySeconds() + studySessionSeconds;
    const formatted = formatStudyTime(total);

    document.querySelectorAll("[data-study-time]").forEach((el) => {
      el.textContent = formatted;
    });

    document.querySelectorAll("[data-study-seconds]").forEach((el) => {
      el.textContent = total;
    });
  }

  function saveStudySession() {
    if (studySessionSeconds <= 0) return;

    const total = getTotalStudySeconds() + studySessionSeconds;

    if (Storage.set(STORAGE_KEYS.studySeconds, total)) {
      studySessionSeconds = 0;
    }

    updateStudyTimeDisplay();
  }

  function startStudyTracking() {
    if (studyInterval) return;

    studyInterval = setInterval(() => {
      if (document.visibilityState !== "visible") return;

      studySessionSeconds += 15;
      updateStudyTimeDisplay();

      if (studySessionSeconds >= 60) {
        saveStudySession();
      }
    }, 15000);
  }

  function setupStudyTracking() {
    updateStudyTimeDisplay();
    startStudyTracking();

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        saveStudySession();
      }
    });

    window.addEventListener("pagehide", saveStudySession);
  }

  /* -------------------------------------------------------
     14. STUDY PLANNER TASKS
  ------------------------------------------------------- */

  function getTasks() {
    const tasks = Storage.get(STORAGE_KEYS.tasks, []);
    return Array.isArray(tasks) ? tasks : [];
  }

  function saveTasks(tasks) {
    return Storage.set(STORAGE_KEYS.tasks, tasks);
  }

  function addTask(title) {
    const cleanTitle = String(title || "").trim();

    if (!cleanTitle) {
      showToast("Please enter a task first.", "error");
      return false;
    }

    const tasks = getTasks();

    tasks.push({
      id: "task-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      title: cleanTitle,
      completed: false,
      createdAt: new Date().toISOString()
    });

    if (!saveTasks(tasks)) {
      showToast("Could not save your task.", "error");
      return false;
    }

    renderTasks();
    showToast("Study task added.");
    return true;
  }

  function toggleTask(id) {
    const tasks = getTasks();
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks(tasks);
    renderTasks();
  }

  function deleteTask(id) {
    const tasks = getTasks().filter((item) => item.id !== id);
    saveTasks(tasks);
    renderTasks();
    showToast("Task removed.");
  }

  function renderTasks() {
    const list = document.querySelector("[data-task-list]");
    if (!list) return;

    const tasks = getTasks();

    if (!tasks.length) {
      list.innerHTML = '<p class="muted">No study tasks yet. Add your first task.</p>';
      updateTaskProgress();
      return;
    }

    list.innerHTML = tasks.map((task) => {
      const safeTitle = escapeHTML(task.title);
      const safeId = escapeHTML(task.id);

      return `
        <div class="task-item" data-task-id="${safeId}">
          <label class="task-label">
            <input type="checkbox"
              data-task-complete="${safeId}"
              ${task.completed ? "checked" : ""}>
            <span class="${task.completed ? "task-completed" : ""}">
              ${safeTitle}
            </span>
          </label>
          <button type="button" class="btn btn-outline"
            data-task-delete="${safeId}" aria-label="Delete task">
            Delete
          </button>
        </div>
      `;
    }).join("");

    updateTaskProgress();
  }

  function updateTaskProgress() {
    const tasks = getTasks();
    const completed = tasks.filter((task) => task.completed).length;
    const percent = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;

    document.querySelectorAll("[data-task-progress]").forEach((el) => {
      el.textContent = percent + "%";
    });

    document.querySelectorAll("[data-task-progress-bar]").forEach((el) => {
      el.style.width = percent + "%";
    });

    document.querySelectorAll("[data-task-completed-count]").forEach((el) => {
      el.textContent = completed;
    });

    document.querySelectorAll("[data-task-total-count]").forEach((el) => {
      el.textContent = tasks.length;
    });
  }

  function setupTaskPlanner() {
    const form = document.querySelector("[data-task-form]");

    if (form && form.dataset.learnovaReady !== "true") {
      form.dataset.learnovaReady = "true";

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        const input =
          form.querySelector("[name='task']") ||
          form.querySelector("[data-task-input]");

        if (!input) return;

        if (addTask(input.value)) {
          input.value = "";
        }
      });
    }

    document.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const checkbox = target.closest("[data-task-complete]");
      if (checkbox) toggleTask(checkbox.dataset.taskComplete);
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const button = target.closest("[data-task-delete]");
      if (button) deleteTask(button.dataset.taskDelete);
    });

    renderTasks();
  }

  /* -------------------------------------------------------
     15. DASHBOARD HELPERS
  ------------------------------------------------------- */

  function updateDashboard() {
    const bookmarks = getBookmarks();
    const tests = Storage.get(STORAGE_KEYS.tests, []);
    const safeTests = Array.isArray(tests) ? tests : [];

    document.querySelectorAll("[data-dashboard-bookmarks]").forEach((el) => {
      el.textContent = bookmarks.length;
    });

    document.querySelectorAll("[data-dashboard-tests]").forEach((el) => {
      el.textContent = safeTests.length;
    });

    document.querySelectorAll("[data-dashboard-study-time]").forEach((el) => {
      el.textContent = formatStudyTime(getTotalStudySeconds());
    });
  }

  /* -------------------------------------------------------
     16. DEMO FORM HANDLING
  ------------------------------------------------------- */

  function setupDemoForms() {
    document.querySelectorAll("[data-demo-form]").forEach((form) => {
      if (form.dataset.learnovaReady === "true") return;

      form.dataset.learnovaReady = "true";

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        showToast("This feature will be activated after backend integration.");
      });
    });
  }

  /* -------------------------------------------------------
     17. PUBLIC LEARNOVA API
  ------------------------------------------------------- */

  const API = window.LEARNOVA || {};

  API.storage = Storage;
  API.keys = STORAGE_KEYS;
  API.showToast = showToast;

  API.getProfile = getProfile;
  API.saveProfile = saveProfile;

  API.getBookmarks = getBookmarks;
  API.isBookmarked = isBookmarked;
  API.toggleBookmark = toggleBookmark;

  API.getTotalStudySeconds = getTotalStudySeconds;
  API.formatStudyTime = formatStudyTime;

  API.getTasks = getTasks;
  API.addTask = addTask;
  API.toggleTask = toggleTask;
  API.deleteTask = deleteTask;
  API.renderTasks = renderTasks;

  API.updateDashboard = updateDashboard;

  API.getCurrentUser = getCurrentUser;
  API.logout = logout;
  API.supabase = () => supabaseClient;

  window.LEARNOVA = API;

  /* -------------------------------------------------------
     18. INITIALIZE WEBSITE
  ------------------------------------------------------- */

  function initializeLearnova() {
    initializeSupabase();

    setupMobileNavigation();
    setupActiveNavigation();
    setupRevealAnimations();
    setupDateAndTime();

    setupProfileForms();
    updateProfileDisplay();

    setupAuthenticationForms();
    setupLogoutButtons();

    setupBookmarkButtons();
    setupStudyTracking();

    setupTaskPlanner();
    setupDemoForms();

    updateDashboard();

    document.dispatchEvent(new CustomEvent("learnova:ready"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeLearnova);
  } else {
    initializeLearnova();
  }

})();
