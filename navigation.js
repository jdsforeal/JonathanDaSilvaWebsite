/* =========================
   NAVIGATION MOBILE
   ========================= */

const mobileMenuToggle =
    document.querySelector(
        ".mobile-menu-toggle"
    );

const mobileMenu =
    document.querySelector(
        ".mobile-menu"
    );

const mobileMenuLinks =
    document.querySelectorAll(
        ".mobile-menu-link"
    );

const mobileSubmenuLinks =
    document.querySelectorAll(
        ".mobile-submenu-link"
    );

const mobileSubmenuToggles =
    document.querySelectorAll(
        ".mobile-submenu-toggle"
    );

let isMobileMenuOpen = false;


/* =========================
   UTILITAIRES MENU MOBILE
   ========================= */

function resetMobileSubmenus() {

    document
        .querySelectorAll(
            ".mobile-nav-group"
        )
        .forEach((group) => {

            group.classList.remove(
                "is-open"
            );

            const toggle =
                group.querySelector(
                    ".mobile-submenu-toggle"
                );

            if (toggle) {

                toggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });

}


/* =========================
   OUVRIR LE MENU MOBILE
   ========================= */

function openMobileMenu() {

    if (
        !mobileMenu ||
        !mobileMenuToggle
    ) {
        return;
    }

    isMobileMenuOpen = true;

    mobileMenu.classList.add(
        "is-open"
    );

    mobileMenuToggle.classList.add(
        "is-open"
    );

    document.body.classList.add(
        "mobile-menu-open"
    );

    mobileMenuToggle.setAttribute(
        "aria-expanded",
        "true"
    );

    mobileMenuToggle.setAttribute(
        "aria-label",
        "Close menu"
    );

}


/* =========================
   FERMER LE MENU MOBILE
   ========================= */

function closeMobileMenu() {

    if (
        !mobileMenu ||
        !mobileMenuToggle
    ) {
        return;
    }

    isMobileMenuOpen = false;

    mobileMenu.classList.remove(
        "is-open"
    );

    mobileMenuToggle.classList.remove(
        "is-open"
    );

    document.body.classList.remove(
        "mobile-menu-open"
    );

    resetMobileSubmenus();

    mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    mobileMenuToggle.setAttribute(
        "aria-label",
        "Open menu"
    );

}


/* =========================
   BOUTON HAMBURGER
   ========================= */

if (
    mobileMenuToggle &&
    mobileMenu
) {

    mobileMenuToggle.addEventListener(
        "click",
        () => {

            if (isMobileMenuOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }

        }
    );

}


/* =========================
   SOUS-MENUS MOBILE
   ========================= */

mobileSubmenuToggles.forEach(
    (button) => {

        button.addEventListener(
            "click",
            () => {

                const group =
                    button.closest(
                        ".mobile-nav-group"
                    );

                if (!group) {
                    return;
                }

                const isOpen =
                    group.classList.contains(
                        "is-open"
                    );

                resetMobileSubmenus();

                if (!isOpen) {

                    group.classList.add(
                        "is-open"
                    );

                    button.setAttribute(
                        "aria-expanded",
                        "true"
                    );

                }

            }
        );

    }
);


/* =========================
   LIENS MOBILE
   ========================= */

mobileMenuLinks.forEach(
    (link) => {

        link.addEventListener(
            "click",
            closeMobileMenu
        );

    }
);

mobileSubmenuLinks.forEach(
    (link) => {

        link.addEventListener(
            "click",
            closeMobileMenu
        );

    }
);


/* =========================
   ÉCHAP POUR FERMER
   ========================= */

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            isMobileMenuOpen
        ) {

            closeMobileMenu();

            mobileMenuToggle?.focus();

        }

    }
);


/* =========================
   RETOUR DESKTOP
   ========================= */

window.addEventListener(
    "resize",
    () => {

        if (
            window.innerWidth > 1024 &&
            isMobileMenuOpen
        ) {

            closeMobileMenu();

        }

    }
);



/* =========================
   PRÉCHARGEMENT DES PAGES
   ========================= */

/*
    Objectif :
    rendre les clics entre les pages plus immédiats
    sans précharger les grosses images du portfolio.

    - Au survol / focus d'un lien local :
      le HTML cible est préchargé immédiatement.
    - Après quelques secondes d'inactivité :
      quelques pages locales sont préchargées doucement.
    - Désactivé si l'utilisateur a activé
      l'économie de données ou utilise une connexion 2G.
*/

const prefetchedPages =
    new Set();

function shouldPrefetchPages() {

    const connection =
        navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection;

    if (connection?.saveData) {
        return false;
    }

    const effectiveType =
        connection?.effectiveType || "";

    if (
        effectiveType === "slow-2g" ||
        effectiveType === "2g"
    ) {
        return false;
    }

    return true;
}


function getLocalHtmlUrl(link) {

    const href =
        link?.getAttribute("href");

    if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank"
    ) {
        return null;
    }

    try {

        const url =
            new URL(
                href,
                window.location.href
            );

        if (
            url.origin !==
            window.location.origin
        ) {
            return null;
        }

        const pathname =
            url.pathname.toLowerCase();

        const isHtmlPage =
            pathname.endsWith(".html") ||
            pathname.endsWith("/");

        if (!isHtmlPage) {
            return null;
        }

        url.hash = "";

        return url.href;

    } catch {

        return null;

    }

}


function prefetchPage(url) {

    if (
        !url ||
        !shouldPrefetchPages() ||
        prefetchedPages.has(url)
    ) {
        return;
    }

    prefetchedPages.add(url);

    const link =
        document.createElement("link");

    link.rel =
        "prefetch";

    link.href =
        url;

    document.head.appendChild(
        link
    );

}


function installLinkPrefetch() {

    if (!shouldPrefetchPages()) {
        return;
    }

    document.addEventListener(
        "pointerover",
        (event) => {

            const link =
                event.target.closest("a[href]");

            const url =
                getLocalHtmlUrl(link);

            if (url) {
                prefetchPage(url);
            }

        },
        {
            passive: true
        }
    );

    document.addEventListener(
        "focusin",
        (event) => {

            const link =
                event.target.closest("a[href]");

            const url =
                getLocalHtmlUrl(link);

            if (url) {
                prefetchPage(url);
            }

        }
    );

    document.addEventListener(
        "touchstart",
        (event) => {

            const link =
                event.target.closest("a[href]");

            const url =
                getLocalHtmlUrl(link);

            if (url) {
                prefetchPage(url);
            }

        },
        {
            passive: true
        }
    );

    const idlePrefetch = () => {

        const urls =
            [
                ...new Set(
                    Array
                        .from(
                            document.querySelectorAll(
                                "a[href]"
                            )
                        )
                        .map(getLocalHtmlUrl)
                        .filter(Boolean)
                )
            ]
            .slice(0, 8);

        urls.forEach(
            (url, index) => {

                setTimeout(
                    () => {
                        prefetchPage(url);
                    },
                    index * 250
                );

            }
        );

    };

    if (
        "requestIdleCallback" in window
    ) {

        window.requestIdleCallback(
            idlePrefetch,
            {
                timeout: 3500
            }
        );

    } else {

        setTimeout(
            idlePrefetch,
            2500
        );

    }

}

installLinkPrefetch();


// === JDS 2027 PORTFOLIO FILTER START ===
(() => {
    const nav = document.querySelector(".portfolio-categories");
    const sections = [...document.querySelectorAll(".portfolio-section[id]")];
    if (!nav || !sections.length) return;

    const links = [...nav.querySelectorAll(".portfolio-category-link")];
    const valid = new Set(["all", ...sections.map(section => section.id)]);

    function categoryFromHash() {
        const value = window.location.hash.slice(1);
        return valid.has(value) ? value : "all";
    }

    function showCategory(category, scrollToTop = false) {
        const selected = valid.has(category) ? category : "all";
        document.body.dataset.portfolioFilter = selected;

        sections.forEach(section => {
            section.hidden = selected !== "all" && section.id !== selected;
        });

        links.forEach(link => {
            const active = link.getAttribute("href") === "#" + selected;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });

        if (scrollToTop) window.scrollTo({ top: 0, behavior: "instant" });
    }

    links.forEach(link => {
        link.addEventListener("click", event => {
            const target = link.getAttribute("href").slice(1);
            if (!valid.has(target) || event.button !== 0 ||
                event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

            event.preventDefault();

            const previous = categoryFromHash();
            if (previous !== target) {
                try { window.history.pushState(null, "", "#" + target); }
                catch { window.location.hash = target; }
            }

            showCategory(target, true);
        });
    });

    window.addEventListener("popstate", () => showCategory(categoryFromHash(), true));
    window.addEventListener("hashchange", () => showCategory(categoryFromHash(), true));

    const initial = categoryFromHash();
    showCategory(initial);
    if (initial !== "all") requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
})();
// === JDS 2027 PORTFOLIO FILTER END ===
