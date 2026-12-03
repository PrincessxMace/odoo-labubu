(() => {
    const url = new URL(window.location.href);

    // Odoo.sh: Produktion läuft auf <projekt>.odoo.com, Staging und Dev auf *.dev.odoo.com.
    // Die Seiten von Odoo selbst (Doku, Login, Apps) sind keine Produktion.
    const ODOO_OWN_HOSTS = ["www.odoo.com", "accounts.odoo.com", "apps.odoo.com", "upgrade.odoo.com", "runbot.odoo.com"];
    const isProd =
        url.hostname.endsWith(".odoo.com") &&
        !url.hostname.endsWith(".dev.odoo.com") &&
        !ODOO_OWN_HOSTS.includes(url.hostname);

    if (isProd) {
        const banners = ["top", "bottom"].map((edge) => {
            const banner = document.createElement("div");
            banner.textContent = "⚠ ☢ 🚨 ⚠ PRODUKTION ⚠ 🚨 ☢ ⚠ PRODUKTION ⚠ 🚨 ☢ ⚠";
            // pointer-events: none, damit die Odoo-Navbar darunter klickbar bleibt
            banner.style.cssText =
                `position:fixed;${edge}:0;left:0;right:0;z-index:2147483647;pointer-events:none;` +
                "background:#ff10f0;color:#fff;font:bold 14px system-ui,sans-serif;text-align:center;" +
                "padding:4px;white-space:nowrap;overflow:hidden;" +
                "text-shadow:0 0 4px #fff,0 0 8px #ff10f0;box-shadow:0 0 12px #ff10f0,0 0 24px #ff10f0;" +
                "animation:labubu-blink 1s steps(1) infinite";
            return banner;
        });
        const style = document.createElement("style");
        style.textContent = "@keyframes labubu-blink{50%{opacity:0}}";
        // document_start: body gibt es noch nicht, documentElement schon
        document.documentElement.append(style, ...banners);
    }

    const isOdoo =
        url.hostname.endsWith(".dev.odoo.com") ||
        (url.hostname === "localhost" && url.pathname.startsWith("/odoo"));

    if (!isOdoo && !isProd) return;

    browser.storage.local
        .get({ enabled: true, debugMode: "default", prodDebug: false })
        .then(({ enabled, debugMode, prodDebug }) => {
            // Prod ohne zweiten Toggle: URL bleibt unangetastet, auch ein manuelles debug=1
            if (isProd && !prodDebug) return;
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
