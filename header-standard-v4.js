/* ============================================================
GLOBAL HEADER v5 — FIXED FOR DYNAMIC LOADING
============================================================ */

/* ------------------------------------------------------------
MAIN HEADER INITIALISATION
------------------------------------------------------------ */
function initHeader() {

    /* Grab all header elements */
    const hamburger = document.getElementById("hsHamburger");
    const overlay = document.getElementById("hsMenuOverlay");
    const panel = document.getElementById("hsMenuPanel");
    const searchBar = document.getElementById("hsSearchBar");
    const searchIcon = document.getElementById("hsSearchIcon");
    const searchInput = document.getElementById("hsSearchInput");
    const darkIcon = document.getElementById("hsDarkIcon");
    const mobileSearchItem = document.getElementById("hsMobileSearchItem");
    const mobileDarkItem = document.getElementById("hsMobileDarkItem");
    const fab = document.getElementById("fab");
    const bookingFab = document.getElementById("bookingFab");

    /* ------------------------------------------------------------
    SAFETY CHECK — ENSURE HEADER EXISTS BEFORE ATTACHING LISTENERS
    ------------------------------------------------------------ */
    if (!hamburger || !overlay || !panel) {
        console.warn("Header not ready, retrying…");
        setTimeout(initHeader, 100);
        return;
    }

    /* ------------------------------------------------------------
    MENU - CPD-style dropdown
    Desktop (hover devices): hovering a section opens a flyout to the left.
    Touch / narrow screens: sections work as an accordion.
    Open state = .hs-on on #hsMenuOverlay (see header-standard-v4.css).
    ------------------------------------------------------------ */
    const hoverMQ = window.matchMedia("(hover:hover) and (min-width:768px)");

    /* Move overlay + iOS modal to <body> so no header ancestor can break
       position:fixed / z-index. Listeners and ids are unaffected. */
    if (overlay.parentNode !== document.body) document.body.appendChild(overlay);
    const iosModalEl = document.getElementById("iosModal");
    if (iosModalEl && iosModalEl.parentNode !== document.body) document.body.appendChild(iosModalEl);

    hamburger.setAttribute("aria-controls", "hsMenuPanel");
    hamburger.setAttribute("aria-expanded", "false");

    /* Turn every column that has an <h4> into a collapsible section */
    const sections = [];
    panel.querySelectorAll(".hs-menu-column").forEach(col => {
        const h4 = col.querySelector("h4");
        if (!h4) return;
        let header = col.querySelector(":scope > .hs-section-header");
        let content = col.querySelector(":scope > .hs-section-content");
        if (!header) {
            header = document.createElement("div");
            header.className = "hs-section-header";
            col.insertBefore(header, h4);
            header.appendChild(h4);
            content = document.createElement("div");
            content.className = "hs-section-content";
            while (header.nextSibling) content.appendChild(header.nextSibling);
            col.appendChild(content);
        }
        if (!header.querySelector(".arrow")) {
            const ar = document.createElement("span");
            ar.className = "arrow";
            ar.setAttribute("aria-hidden", "true");
            header.appendChild(ar);
        }
        col.classList.add("hs-section", "collapsed");
        header.setAttribute("role", "button");
        header.setAttribute("tabindex", "0");
        header.setAttribute("aria-expanded", "false");
        sections.push({ col, header, timer: null });
    });
    panel.classList.add("hs-js");

    function setSection(s, on) {
        s.col.classList.toggle("collapsed", !on);
        s.header.setAttribute("aria-expanded", String(on));
    }
    function openSection(s) {
        sections.forEach(o => { clearTimeout(o.timer); if (o !== s) setSection(o, false); });
        setSection(s, true);
    }
    function collapseAll() {
        sections.forEach(s => { clearTimeout(s.timer); setSection(s, false); });
    }

    sections.forEach(s => {
        s.col.addEventListener("mouseenter", () => {
            if (!hoverMQ.matches) return;
            clearTimeout(s.timer);
            s.timer = setTimeout(() => openSection(s), 110);
        });
        s.col.addEventListener("mouseleave", () => {
            if (!hoverMQ.matches) return;
            clearTimeout(s.timer);
            s.timer = setTimeout(() => setSection(s, false), 280);
        });
        s.header.addEventListener("click", () => {
            if (hoverMQ.matches) openSection(s);
            else if (s.col.classList.contains("collapsed")) openSection(s);
            else setSection(s, false);
        });
        s.header.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (s.col.classList.contains("collapsed")) openSection(s);
                else setSection(s, false);
            }
        });
    });

    /* Open / close the whole menu */
    const isMenuOpen = () => overlay.classList.contains("hs-on");

    function placeMenu() {               /* hang the panel just under the hamburger */
        let top = Math.round(hamburger.getBoundingClientRect().bottom + 8);
        if (!(top > 0 && top < 200)) top = 64;
        panel.style.setProperty("--hs-menu-top", top + "px");
    }

    function setMenu(on) {
        if (on) {
            placeMenu();
            const rv = document.getElementById("hsRecentlyViewed");
            if (rv && !rv.children.length) rv.innerHTML = '<span class="hs-none">Nothing yet.</span>';
        }
        overlay.classList.toggle("hs-on", on);
        hamburger.textContent = on ? "\u2715" : "\u2630";
        hamburger.setAttribute("aria-expanded", String(on));
        if (!on) collapseAll();
    }

    function closeMenu() { setMenu(false); }
    function toggleMenu() { setMenu(!isMenuOpen()); }

    hamburger.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleMenu();
    });

    /* click anywhere outside the panel closes it (capture, so it still works
       when other buttons stop propagation, e.g. the search icon) */
    document.addEventListener("click", (e) => {
        if (!isMenuOpen()) return;
        const t = e.target;
        if (t.closest && (t.closest("#hsMenuPanel") || t.closest("#hsHamburger"))) return;
        closeMenu();
    }, true);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isMenuOpen()) { closeMenu(); hamburger.focus(); }
    });

    window.addEventListener("resize", () => { if (isMenuOpen()) placeMenu(); });

    /* ------------------------------------------------------------
    SEARCH BAR
    ------------------------------------------------------------ */
    function toggleSearchBar() {
        searchBar.classList.toggle("open");
        if (searchBar.classList.contains("open")) {
            setTimeout(() => searchInput?.focus(), 50);
        }
    }

    searchIcon?.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleSearchBar();
    });

    mobileSearchItem?.addEventListener("click", () => {
        closeMenu();
        toggleSearchBar();
    });

    /* ------------------------------------------------------------
    DARK MODE
    ------------------------------------------------------------ */
    const DARK_MODE_KEY = "tw_dark_mode";

    function applyDarkMode() {
        if (localStorage.getItem(DARK_MODE_KEY) === "true") {
            document.body.classList.add("dark", "dark-mode");
        } else {
            document.body.classList.remove("dark", "dark-mode");
        }
    }

    function toggleDarkMode() {
        const enabled = !document.body.classList.contains("dark");

        document.body.classList.toggle("dark", enabled);
        document.body.classList.toggle("dark-mode", enabled);

        localStorage.setItem(DARK_MODE_KEY, enabled ? "true" : "false");
    }

    darkIcon?.addEventListener("click", toggleDarkMode);

    mobileDarkItem?.addEventListener("click", () => {
        closeMenu();
        toggleDarkMode();
    });

    applyDarkMode();

    /* ------------------------------------------------------------
    FAB BUTTONS
    ------------------------------------------------------------ */
    if (fab) {
        window.addEventListener("scroll", () => {
            fab.style.display = window.scrollY > 200 ? "flex" : "none";
        });

        fab.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    if (bookingFab) {
        bookingFab.style.display = "flex";
    }
}

/* ------------------------------------------------------------
ACTIVE PAGE HIGHLIGHT + RECENTLY VIEWED
------------------------------------------------------------ */
function initHeaderEnhancements() {

    /* Active page highlight */
    const currentPage = window.location.pathname.split("/").pop();
    document.querySelectorAll(".hs-menu-column a").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("hs-active-link");
        }
    });

    /* Recently viewed pages */
    const pageTitle = document.title;
    const pageURL = window.location.pathname;

    let viewed = JSON.parse(localStorage.getItem("hsRecentlyViewed") || "[]");

    viewed = viewed.filter(v => v.url !== pageURL);
    viewed.unshift({ title: pageTitle, url: pageURL });
    viewed = viewed.slice(0, 5);

    localStorage.setItem("hsRecentlyViewed", JSON.stringify(viewed));

    const rvContainer = document.getElementById("hsRecentlyViewed");
    if (rvContainer) {
        rvContainer.innerHTML = viewed
            .map(v => `<a href="${v.url}">${v.title}</a>`)
            .join("");
    }
}

/* ------------------------------------------------------------
MOBILE BAR INITIALISATION
------------------------------------------------------------ */
function initMobileBar() {
    const mobileBar = document.querySelector(".mobile-sticky-bar");
    if (mobileBar) mobileBar.style.display = "flex";
}
/* ============================================================
ADD TO HOME SCREEN (PWA INSTALL)
============================================================ */

let deferredPrompt;

function initA2HS() {
    const installBtn = document.getElementById("hsInstallBtn");
    const iosModal = document.getElementById("iosModal");
    const closeIosModal = document.getElementById("closeIosModal");

    if (!installBtn || !iosModal || !closeIosModal) {
        console.warn("A2HS elements not found yet");
        return;
    }

    // Detect iOS Safari
    function isIos() {
        return /iphone|ipad|ipod/i.test(navigator.userAgent);
    }

    function isInStandaloneMode() {
        return ('standalone' in window.navigator) && window.navigator.standalone;
    }

    // iOS behaviour
    if (isIos() && !isInStandaloneMode()) {
        installBtn.style.display = "inline-flex";
        installBtn.addEventListener("click", () => {
            iosModal.style.display = "flex";
        });
        closeIosModal.addEventListener("click", () => {
            iosModal.style.display = "none";
        });
        return;
    }

    // Android / Desktop behaviour
    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.style.display = "inline-flex";
    });

    installBtn.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
    });
}
window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    document.getElementById("scrollProgress").style.width = progress + "%";
});

// Do NOT auto-run here anymore – initA2HS will be called from index.html



