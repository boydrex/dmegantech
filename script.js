const topbar = document.querySelector(".topbar");
const menuToggle = document.querySelector(".menu-toggle");
const dropdown = document.querySelector(".nav-dropdown");
const dropdownTrigger = document.querySelector(".dropdown-trigger");

function closeNavigation() {
    dropdown?.classList.remove("is-open");
    dropdownTrigger?.setAttribute("aria-expanded", "false");
    topbar?.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
}

menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    topbar?.classList.toggle("menu-open", isOpen);
    if (!isOpen) {
        dropdown?.classList.remove("is-open");
        dropdownTrigger?.setAttribute("aria-expanded", "false");
    }
});

dropdownTrigger?.addEventListener("click", () => {
    const isOpen = dropdownTrigger.getAttribute("aria-expanded") !== "true";
    dropdownTrigger.setAttribute("aria-expanded", String(isOpen));
    dropdown?.classList.toggle("is-open", isOpen);
});

document.addEventListener("click", (event) => {
    if (topbar && !topbar.contains(event.target)) closeNavigation();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        const dropdownWasOpen = dropdown?.classList.contains("is-open");
        const menuWasOpen = topbar?.classList.contains("menu-open");
        closeNavigation();
        if (dropdownWasOpen) dropdownTrigger?.focus();
        else if (menuWasOpen) menuToggle?.focus();
    }
});

document.querySelectorAll(".nav-links a:not(.nav-contact)").forEach((link) => {
    const target = link.getAttribute("href")?.split("#")[0].toLowerCase();
    const current = window.location.pathname.split("/").pop().toLowerCase();
    const isHome = !current || current === "index.html";
    if (target && (target === current || (isHome && target === "index.html"))) {
        link.setAttribute("aria-current", "page");
    }
    link.addEventListener("click", closeNavigation);
});

document.querySelectorAll(".faq-question").forEach((button) => {
    button.addEventListener("click", () => {
        const isOpen = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(isOpen));
        button.closest(".faq-item")?.classList.toggle("is-open", isOpen);
    });
});

document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item) => observer.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}
