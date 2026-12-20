
"use strict";

/* =========================================
   LEARNOVA.AI — MAIN APPLICATION
========================================= */

const LEARNOVA = {
  name: "LEARNOVA.AI",
  tagline: "A new era of learning",
  storagePrefix: "learnova_",

  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(this.storagePrefix + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(
      this.storagePrefix + key,
      JSON.stringify(value)
    );
  },

  remove(key) {
    localStorage.removeItem(this.storagePrefix + key);
  }
};

/* =========================================
   NOTIFICATIONS
========================================= */

function showToast(message) {
  const toast = document.createElement("div");

  toast.className = "learnova-toast";
  toast.textContent = message;

  Object.assign(toast.style, {
    position: "fixed",
    bottom: "25px",
    right: "20px",
    padding: "15px 20px",
    background: "#172b4a",
    color: "#ffffff",
    border: "1px solid #789eff66",
    borderRadius: "13px",
    zIndex: "9999",
    boxShadow: "0 15px 40px #0005",
    animation: "rise .3s ease"
  });

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function initializeNavigation() {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");

  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    navigation.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (
      !menuButton.contains(event.target) &&
      !navigation.contains(event.target)
    ) {
      navigation.classList.remove("open");
    }
  });
}

/* =========================================
   ACTIVE NAVIGATION
========================================= */

function highlightActivePage() {
  const currentPage =
    location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".nav-links a").forEach(link => {
    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {
      link.classList.add("active");
    }
  });
}

/* =========================================
   REVEAL ANIMATIONS
========================================= */

function initializeAnimations() {
  const elements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => {
      element.style.opacity = "1";
    });
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  elements.forEach(element => observer.observe(element));
}

/* =========================================
   STUDENT PROFILE
========================================= */

function getStudent() {
  return LEARNOVA.get("student", {
    name: "Learner",
    email: "",
    exam: "JEE Main"
  });
}

function saveStudent(student) {
  LEARNOVA.set("student", student);
  showToast("Your profile has been saved!");
}

/* =========================================
   STUDY TIME
========================================= */

function getStudyMinutes() {
  return LEARNOVA.get("study_minutes", 0);
}

function addStudyMinutes(minutes) {
  const current = getStudyMinutes();

  LEARNOVA.set(
    "study_minutes",
    current + Number(minutes)
  );

  showToast("Your study time has been updated!");
}

/* =========================================
   BOOKMARKS
========================================= */

function getBookmarks() {
  return LEARNOVA.get("bookmarks", []);
}

function saveBookmark(item) {
  const bookmarks = getBookmarks();

  if (!bookmarks.includes(item)) {
    bookmarks.push(item);
    LEARNOVA.set("bookmarks", bookmarks);
    showToast("Added to your bookmarks!");
  } else {
    showToast("Already saved!");
  }
}

/* =========================================
   STUDY PLANNER
========================================= */

function getStudyTasks() {
  return LEARNOVA.get("study_tasks", []);
}

function saveStudyTasks(tasks) {
  LEARNOVA.set("study_tasks", tasks);
}

/* =========================================
   DATE AND TIME
========================================= */

function updateDateTime() {
  const dateElement = document.querySelector("#learnova-date");
  const timeElement = document.querySelector("#learnova-time");

  function update() {
    const now = new Date();

    if (dateElement) {
      dateElement.textContent =
        now.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        });
    }

    if (timeElement) {
      timeElement.textContent =
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
    }
  }

  update();
  setInterval(update, 1000);
}

/* =========================================
   APPLICATION INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  initializeNavigation();
  highlightActivePage();
  initializeAnimations();
  updateDateTime();

  console.log("LEARNOVA.AI initialized successfully.");
});
