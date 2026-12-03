const HINTS = {
    default: "Debug menu + technical fields.",
    assets: "Unminified JS/CSS — use for frontend debugging.",
    tests: "Loads QUnit test suites in the browser.",
};

const ODOO_OWN_HOSTS = ["www.odoo.com", "accounts.odoo.com", "apps.odoo.com", "upgrade.odoo.com", "runbot.odoo.com"];

const toggle = document.getElementById("toggle");
const label = document.getElementById("label");
const dot = document.getElementById("dot");
const modeSelect = document.getElementById("debugMode");
const hint = document.getElementById("hint");
const prodToggle = document.getElementById("prodToggle");

browser.storage.local
    .get({ enabled: true, debugMode: "default", prodDebug: false })
    .then(({ enabled, debugMode, prodDebug }) => {
        modeSelect.value = debugMode;
        hint.textContent = HINTS[debugMode];
        prodToggle.checked = prodDebug;
        apply(enabled);
    });

function reloadIfOdoo() {
    browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
        if (!tab?.url) return;
        const url = new URL(tab.url);
        const isProd =
            url.hostname.endsWith(".odoo.com") &&
            !url.hostname.endsWith(".dev.odoo.com") &&
            !ODOO_OWN_HOSTS.includes(url.hostname);
        const isOdoo =
            isProd ||
            url.hostname.endsWith(".dev.odoo.com") ||
            (url.hostname === "localhost" && url.pathname.startsWith("/odoo"));
        if (isOdoo) browser.tabs.reload(tab.id);
    });
}

toggle.addEventListener("change", () => {
    const enabled = toggle.checked;
    browser.storage.local.set({ enabled });
    apply(enabled);
    reloadIfOdoo();
});

modeSelect.addEventListener("change", () => {
    browser.storage.local.set({ debugMode: modeSelect.value });
    hint.textContent = HINTS[modeSelect.value];
    reloadIfOdoo();
});

prodToggle.addEventListener("change", () => {
    browser.storage.local.set({ prodDebug: prodToggle.checked });
    reloadIfOdoo();
});

function apply(enabled) {
    toggle.checked = enabled;
    label.textContent = enabled ? "Aktiv" : "Deaktiviert";
    dot.classList.toggle("on", enabled);
    const icon = enabled ? "icon-on.svg" : "icon-off.svg";
    browser.browserAction.setIcon({ path: { 32: icon, 64: icon } });
}
