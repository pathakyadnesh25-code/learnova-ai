
"use strict";

/* =========================================================
   LEARNOVA.AI — MAIN WEBSITE JAVASCRIPT
   File: script.js

   Shared functionality:
   1. Local storage
   2. Toast notifications
   3. Mobile navigation
   4. Active navigation links
   5. Scroll reveal animations
   6. Student profile display
   7. Bookmark management
   8. Study time tracking
   9. Study planner tasks
   10. Dashboard helpers
========================================================= */

(function () {
  /* -------------------------------------------------------
     1. SAFE LOCAL STORAGE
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
     2. TOAST NOTIFICATIONS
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
    toast.className = "";
    toast.classList.add("show");

    if (type === "success" || type === "error") {
      toast.classList.add(type);
    }

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* -------------------------------------------------------
     3. MOBILE NAVIGATION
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
     4. ACTIVE NAVIGATION LINK
  ------------------------------------------------------- */

  function setupActiveNavigation() {
    const currentPage =
      window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;

      let linkPage = "";

      try {
        linkPage = new URL(href, window.location.href)
          .pathname.split("/")
          .pop();
      } catch (error) {
        return;
      }

      if (linkPage === currentPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });
  }

  /* -------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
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
      {
        threshold: 0.12
      }
    );

    elements.forEach((element) => observer.observe(element));
  }

  /* -------------------------------------------------------
     6. CURRENT YEAR, DATE AND TIME
  ------------------------------------------------------- */

  function setupDateAndTime() {
    const now = new Date();

    document.querySelectorAll("[data-year], .current-year").forEach((el) => {
      el.textContent = now.getFullYear();
    });

    document.querySelectorAll("[data-current-date]").forEach((el) => {
      el.textContent = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    });

    function updateClock() {
      const time = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });

      document.querySelectorAll("[data-live-clock]").forEach((el) => {
        el.textContent = time;
      });
    }

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* -------------------------------------------------------
     7. STUDENT PROFILE DISPLAY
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
     8. BOOKMARK MANAGEMENT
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
      showToast(
        added ? "Added to bookmarks." : "Removed from bookmarks."
      );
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
     9. STUDY TIME TRACKING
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

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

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
     10. STUDY PLANNER TASKS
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

      return `
        <div class="task-item" data-task-id="${escapeHTML(task.id)}">
          <label class="task-label">
            <input
              type="checkbox"
              data-task-complete="${escapeHTML(task.id)}"
              ${task.completed ? "checked" : ""}
            >
            <span class="${task.completed ? "task-completed" : ""}">
              ${safeTitle}
            </span>
          </label>
          <button
            type="button"
            class="btn btn-outline"
            data-task-delete="${escapeHTML(task.id)}"
            aria-label="Delete task"
          >Delete</button>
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
      const checkbox = event.target.closest("[data-task-complete]");
      if (!checkbox) return;

      toggleTask(checkbox.dataset.taskComplete);
    });

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-task-delete]");
      if (!button) return;

      deleteTask(button.dataset.taskDelete);
    });

    renderTasks();
  }

  /* -------------------------------------------------------
     11. DASHBOARD HELPERS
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
     12. SAFE HTML TEXT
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

  /* -------------------------------------------------------
     13. DEMO FORM HANDLING
  ------------------------------------------------------- */

  function setupDemoForms() {
    document.querySelectorAll("[data-demo-form]").forEach((form) => {
      if (form.dataset.learnovaReady === "true") return;

      form.dataset.learnovaReady = "true";

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        showToast(
          "This feature will be activated after backend integration."
        );
      });
    });
  }

  /* -------------------------------------------------------
     14. PUBLIC LEARNOVA API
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

  window.LEARNOVA = API;

  /* -------------------------------------------------------
     15. INITIALIZE WEBSITE
  ------------------------------------------------------- */

  function initializeLearnova() {
    setupMobileNavigation();
    setupActiveNavigation();
    setupRevealAnimations();
    setupDateAndTime();

    setupProfileForms();
    updateProfileDisplay();

    setupBookmarkButtons();
    setupStudyTracking();

    setupTaskPlanner();
    setupDemoForms();

    updateDashboard();

    document.dispatchEvent(
      new CustomEvent("learnova:ready")
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeLearnova);
  } else {
    initializeLearnova();
  }

})();
