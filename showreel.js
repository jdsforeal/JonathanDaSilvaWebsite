/* JDS 2027 — SHOWREEL FULLSCREEN
   Uses Vimeo Player API exactly like project.js; native controls remain available. */
(() => {
    "use strict";

    const iframe = document.querySelector(".showreel-frame iframe");
    const button = document.getElementById("showreel-fullscreen");
    if (!iframe || !button) return;
    button.hidden = true;

    const apiUrl = "https://player.vimeo.com/api/player.js";
    const loadVimeo = () => new Promise((resolve, reject) => {
        if (window.Vimeo && window.Vimeo.Player) {
            resolve(window.Vimeo);
            return;
        }

        let script = document.querySelector('script[src="' + apiUrl + '"]');
        const needsInsert = !script;
        if (needsInsert) {
            script = document.createElement("script");
            script.src = apiUrl;
            script.async = true;
        }

        script.addEventListener("load", () => {
            if (window.Vimeo && window.Vimeo.Player) resolve(window.Vimeo);
            else reject(new Error("Vimeo Player API unavailable."));
        }, { once: true });
        script.addEventListener("error", () => {
            reject(new Error("Vimeo Player API unavailable."));
        }, { once: true });

        if (needsInsert) document.head.appendChild(script);
    });

    let player = null;
    loadVimeo()
        .then((Vimeo) => {
            player = new Vimeo.Player(iframe);
            if (typeof player.requestFullscreen !== "function") {
                throw new Error("Vimeo fullscreen unavailable.");
            }
            return player.ready();
        })
        .then(() => { button.hidden = false; })
        .catch(() => { button.hidden = true; });

    function fallbackFullscreen() {
        // As in the project pages, use the iframe's native API if Vimeo rejects.
        // On unsupported devices Vimeo's own fullscreen control remains available.
        try {
            const request = iframe.requestFullscreen || iframe.webkitRequestFullscreen;
            if (request) Promise.resolve(request.call(iframe)).catch(() => {});
        } catch (_) {
            // No custom overlay or scroll lock: keep the normal Vimeo player.
        }
    }

    button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!player || button.hidden) return;
        try {
            Promise.resolve(player.requestFullscreen()).catch(fallbackFullscreen);
        } catch (_) {
            fallbackFullscreen();
        }
    });
})();
