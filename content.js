(() => {
    const url = new URL(window.location.href);

    if (url.hostname === "worksimple-de.odoo.com") {
        const banner = document.createElement("div");
        banner.textContent = "⚠ PRODUKTION ⚠";
        // pointer-events: none, damit die Odoo-Navbar darunter klickbar bleibt
        banner.style.cssText =
            "position:fixed;top:0;left:0;right:0;z-index:2147483647;pointer-events:none;" +
            "background:#d00;color:#fff;font:bold 14px system-ui,sans-serif;text-align:center;" +
            "padding:4px;animation:labubu-blink 1s steps(1) infinite";
        const style = document.createElement("style");
        style.textContent = "@keyframes labubu-blink{50%{opacity:0}}";
        // document_start: body gibt es noch nicht, documentElement schon
        document.documentElement.append(style, banner);
        return;
    }

    const isOdoo =
        url.hostname.endsWith(".dev.odoo.com") ||
        (url.hostname === "localhost" && url.pathname.startsWith("/odoo"));

    if (!isOdoo) return;

    browser.storage.local.get({ enabled: true, debugMode: "default" }).then(({ enabled, debugMode }) => {
        const value = debugMode === "default" ? "Labubu" : debugMode;
        if (!enabled) {
            if (!url.searchParams.has("debug")) return;
            url.searchParams.delete("debug");
            window.location.replace(url.toString());
            return;
        }
        if (url.searchParams.get("debug") === value) return;
        url.searchParams.set("debug", value);
        window.location.replace(url.toString());
    });
})();
