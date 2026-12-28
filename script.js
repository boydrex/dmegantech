const themeToggle = document.querySelector("[data-theme-toggle]");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const themePreferenceKey = "d-megan-theme";
let isDarkTheme = false;

try {
    isDarkTheme = window.localStorage.getItem(themePreferenceKey) === "dark";
} catch (error) {
    console.warn("The saved color theme could not be read.", error);
}

function applyColorTheme(isDark) {
    if (isDark) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;

    themeToggle?.setAttribute("aria-pressed", String(isDark));
    themeToggle?.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle?.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    if (themeColorMeta) themeColorMeta.content = isDark ? "#080807" : "#f8f5ef";
}

applyColorTheme(isDarkTheme);

themeToggle?.addEventListener("click", () => {
    isDarkTheme = !isDarkTheme;
    applyColorTheme(isDarkTheme);

    try {
        window.localStorage.setItem(themePreferenceKey, isDarkTheme ? "dark" : "light");
    } catch (error) {
        console.warn("The color theme preference could not be saved.", error);
    }
});

document.querySelectorAll("img[data-product-image]").forEach((image) => {
    const imageSource = image.dataset.productImage;

    if (!imageSource) return;

    image.addEventListener("error", () => {
        const fallbackSource = image.dataset.fallbackSrc;
        image.removeAttribute("data-product-image");
        image.removeAttribute("data-fallback-src");
        console.warn("A product photo could not be loaded; using its local placeholder.", imageSource);
        if (fallbackSource) image.src = fallbackSource;
    });

    image.src = imageSource;
});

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

const founderDialog = document.querySelector("[data-founder-dialog]");
const founderOpen = document.querySelector("[data-founder-open]");
const founderClose = document.querySelector("[data-founder-close]");

founderOpen?.addEventListener("click", () => {
    if (founderDialog instanceof HTMLDialogElement) founderDialog.showModal();
});

founderClose?.addEventListener("click", () => {
    if (founderDialog instanceof HTMLDialogElement) founderDialog.close();
});

founderDialog?.addEventListener("click", (event) => {
    if (event.target === founderDialog && founderDialog instanceof HTMLDialogElement) founderDialog.close();
});

const collectionDialog = document.querySelector("[data-collection-dialog]");
const collectionDialogTitle = document.querySelector("#collection-dialog-title");
const collectionDialogSubtitle = document.querySelector("[data-collection-subtitle]");
const collectionImageGrid = document.querySelector("[data-collection-images]");
const imageViewer = document.querySelector("[data-image-viewer]");
const viewerImage = document.querySelector("[data-viewer-image]");
const viewerCaption = document.querySelector("[data-viewer-caption]");
const viewerDownload = document.querySelector("[data-viewer-download]");
let activeCollectionImages = [];
let activeCollectionTitle = "";
let activeImageIndex = 0;

function openArtworkViewer(index) {
    if (!(imageViewer instanceof HTMLDialogElement) || !viewerImage || !viewerCaption || !viewerDownload || activeCollectionImages.length === 0) return;
    activeImageIndex = (index + activeCollectionImages.length) % activeCollectionImages.length;
    const source = activeCollectionImages[activeImageIndex];
    const filename = source.split("/").pop();
    viewerImage.src = source;
    viewerImage.alt = `${activeCollectionTitle}, image ${activeImageIndex + 1}`;
    viewerCaption.textContent = `${activeCollectionTitle} · ${activeImageIndex + 1} of ${activeCollectionImages.length}`;
    viewerDownload.href = source;
    viewerDownload.download = filename;
    if (!imageViewer.open) imageViewer.showModal();
}

document.querySelectorAll("[data-collection][data-images]").forEach((collection, collectionIndex) => {
    const title = collection.dataset.title || "";
    const subtitle = collection.dataset.subtitle || "";
    const images = (collection.dataset.images || "").split(",").filter(Boolean);
    const preview = collection.querySelector("[data-collection-open]");
    const workCount = collection.querySelector("[data-work-count]");

    if (!preview || images.length === 0) return;

    preview.setAttribute("aria-label", `Open ${title}, ${images.length} images`);
    if (images.length === 2) preview.classList.add("collection-preview--two");
    images.slice(0, 3).forEach((source) => {
        const image = document.createElement("img");
        image.src = source;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        preview.append(image);
    });

    const count = document.createElement("span");
    count.className = "collection-count";
    count.textContent = `${images.length} ${images.length === 1 ? "WORK" : "WORKS"}`;
    count.setAttribute("aria-hidden", "true");
    preview.append(count);

    const arrow = document.createElement("span");
    arrow.className = "project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    preview.append(arrow);

    if (workCount) workCount.textContent = `${String(collectionIndex + 1).padStart(2, "0")} · ${images.length} WORKS`;

    preview.addEventListener("click", () => {
        if (!(collectionDialog instanceof HTMLDialogElement) || !collectionImageGrid || !collectionDialogTitle || !collectionDialogSubtitle) return;
        activeCollectionImages = images;
        activeCollectionTitle = title;
        collectionDialogTitle.textContent = title;
        collectionDialogSubtitle.textContent = subtitle;
        collectionImageGrid.replaceChildren();

        images.forEach((source, imageIndex) => {
            const item = document.createElement("div");
            item.className = "gallery-item";

            const imageButton = document.createElement("button");
            imageButton.className = "collection-image-button";
            imageButton.type = "button";
            imageButton.setAttribute("aria-label", `Open ${title}, image ${imageIndex + 1}`);
            imageButton.addEventListener("click", () => openArtworkViewer(imageIndex));

            const image = document.createElement("img");
            image.src = source;
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            imageButton.append(image);

            const download = document.createElement("a");
            download.className = "gallery-download";
            download.href = source;
            download.download = source.split("/").pop();
            download.setAttribute("aria-label", `Download ${title}, image ${imageIndex + 1}`);
            download.innerHTML = "Download image <span aria-hidden=\"true\">↓</span>";

            item.append(imageButton, download);
            collectionImageGrid.append(item);
        });

        collectionDialog.showModal();
    });
});

document.querySelector("[data-collection-close]")?.addEventListener("click", () => {
    if (collectionDialog instanceof HTMLDialogElement) collectionDialog.close();
});

collectionDialog?.addEventListener("click", (event) => {
    if (event.target === collectionDialog && collectionDialog instanceof HTMLDialogElement) collectionDialog.close();
});

document.querySelector("[data-viewer-close]")?.addEventListener("click", () => {
    if (imageViewer instanceof HTMLDialogElement) imageViewer.close();
});

document.querySelector("[data-viewer-previous]")?.addEventListener("click", () => openArtworkViewer(activeImageIndex - 1));
document.querySelector("[data-viewer-next]")?.addEventListener("click", () => openArtworkViewer(activeImageIndex + 1));

imageViewer?.addEventListener("click", (event) => {
    if (event.target === imageViewer && imageViewer instanceof HTMLDialogElement) imageViewer.close();
});

imageViewer?.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && imageViewer instanceof HTMLDialogElement) {
        event.preventDefault();
        imageViewer.close();
    }
    if (event.key === "ArrowLeft") openArtworkViewer(activeImageIndex - 1);
    if (event.key === "ArrowRight") openArtworkViewer(activeImageIndex + 1);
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

const laptopShowcase = document.querySelector("[data-laptop-showcase]");
const laptopCarousel = laptopShowcase?.querySelector("[data-laptop-carousel]");
const laptopSlides = laptopCarousel ? [...laptopCarousel.querySelectorAll(".laptop-carousel-card")] : [];
const laptopPreviousButton = laptopShowcase?.querySelector("[data-laptop-previous]");
const laptopNextButton = laptopShowcase?.querySelector("[data-laptop-next]");

if (
    laptopShowcase &&
    laptopCarousel &&
    laptopSlides.length > 1 &&
    laptopPreviousButton instanceof HTMLButtonElement &&
    laptopNextButton instanceof HTMLButtonElement
) {
    const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let carouselIsVisible = !("IntersectionObserver" in window);
    let pointerIsOverCarousel = false;
    let pointerIsDragging = false;
    let focusIsInCarousel = false;
    let autoplayTimer = 0;

    function moveLaptopCarousel(direction) {
        const maxScroll = Math.max(0, laptopCarousel.scrollWidth - laptopCarousel.clientWidth);
        const firstSlide = laptopSlides[0];
        const secondSlide = laptopSlides[1];
        const step = secondSlide.offsetLeft - firstSlide.offsetLeft;

        if (maxScroll === 0 || step === 0) return;

        const currentScroll = laptopCarousel.scrollLeft;
        const targetScroll = direction > 0
            ? currentScroll >= maxScroll - 8 ? 0 : Math.min(currentScroll + step, maxScroll)
            : currentScroll <= 8 ? maxScroll : Math.max(currentScroll - step, 0);

        laptopCarousel.scrollTo({
            left: targetScroll,
            behavior: reducedMotionPreference.matches ? "auto" : "smooth"
        });
    }

    function updateLaptopAutoplay() {
        window.clearInterval(autoplayTimer);
        autoplayTimer = 0;

        if (
            reducedMotionPreference.matches ||
            !carouselIsVisible ||
            pointerIsOverCarousel ||
            pointerIsDragging ||
            focusIsInCarousel ||
            document.hidden
        ) return;

        autoplayTimer = window.setInterval(() => moveLaptopCarousel(1), 5000);
    }

    laptopPreviousButton.addEventListener("click", () => moveLaptopCarousel(-1));
    laptopNextButton.addEventListener("click", () => moveLaptopCarousel(1));

    laptopCarousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveLaptopCarousel(event.key === "ArrowRight" ? 1 : -1);
        }
    });

    laptopShowcase.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
            pointerIsOverCarousel = true;
            updateLaptopAutoplay();
        }
    });

    laptopShowcase.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") {
            pointerIsOverCarousel = false;
            updateLaptopAutoplay();
        }
    });

    laptopCarousel.addEventListener("pointerdown", () => {
        pointerIsDragging = true;
        updateLaptopAutoplay();
    });

    ["pointerup", "pointercancel"].forEach((eventName) => {
        laptopCarousel.addEventListener(eventName, () => {
            pointerIsDragging = false;
            updateLaptopAutoplay();
        });
    });

    laptopShowcase.addEventListener("focusin", () => {
        focusIsInCarousel = true;
        updateLaptopAutoplay();
    });

    laptopShowcase.addEventListener("focusout", () => {
        window.setTimeout(() => {
            focusIsInCarousel = laptopShowcase.contains(document.activeElement);
            updateLaptopAutoplay();
        }, 0);
    });

    document.addEventListener("visibilitychange", updateLaptopAutoplay);
    reducedMotionPreference.addEventListener("change", updateLaptopAutoplay);

    if ("IntersectionObserver" in window) {
        const carouselVisibilityObserver = new IntersectionObserver((entries) => {
            carouselIsVisible = entries.some((entry) => entry.isIntersecting);
            updateLaptopAutoplay();
        }, { threshold: 0.2 });
        carouselVisibilityObserver.observe(laptopShowcase);
    }

    updateLaptopAutoplay();
}
