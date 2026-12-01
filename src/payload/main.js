'use strict';

var config = require('./config');
var styles = require('./styles');
var localize = require('./localize');
var dom = require('./dom');
var panel = require('./panel');
var rail = require('./rail');
var diagnostics = require('./diagnostics');

function bootstrap(installCfg) {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    if (window.__claudeFaRtl) return;
    window.__claudeFaRtl = true;

    var store = config.createStore(installCfg);
    var localizer = localize.createLocalizer();
    var cssText = null;
    var floatPanel = null;
    var railMgr = null;

    function syncStyle() {
        if (cssText === null) cssText = styles.buildCss(store.get());
        styles.injectStyle(document, cssText);
    }

    function applyState(prev) {
        var S = store.get();
        cssText = null;
        syncStyle();
        if (!document.body) return;

        if (!prev || prev.rtl !== S.rtl || prev.lists !== S.lists || prev.tables !== S.tables) {
            if (S.rtl) dom.fix(document.body, S);
            else dom.clearAll(document.body);
        }
        if (S.rtl && S.mirror) dom.setDir(document.documentElement, 'rtl');
        else dom.clearDir(document.documentElement);

        if (!prev || prev.localizeUi !== S.localizeUi) {
            localizer.apply(document.body, S.localizeUi);
        }
    }

    function syncPanels() {
        if (railMgr) railMgr.mount();
        var rp = railMgr ? railMgr.getPanel() : null;
        [rp, floatPanel].forEach(function (p) { if (p && p.isConnected) p.crtlSync(); });
    }

    function setSettings(patch) {
        var res = store.update(patch);
        applyState(res.prev);
        syncPanels();
    }

    function setSetting(key, value) {
        var patch = {};
        patch[key] = value;
        setSettings(patch);
    }

    function applyPreset(name) {
        var res = store.applyPreset(name);
        if (!res) return;
        applyState(res.prev);
        syncPanels();
    }

    function resetSettings() {
        var res = store.reset();
        applyState(res.prev);
        syncPanels();
    }

    var ctx = {
        store: store,
        localizer: localizer,
        setSettings: setSettings,
        setSetting: setSetting,
        applyPreset: applyPreset,
        resetSettings: resetSettings,
        toast: diagnostics.toast,
        getRailPanel: function () { return railMgr ? railMgr.getPanel() : null; }
    };

    railMgr = rail.createRailManager(ctx);
    railMgr.bindEvents();

    function openPanel() {
        var rp = railMgr.getPanel();
        if (rp && rp.isConnected) {
            if (store.get().collapsed) setSetting('collapsed', false);
            rp.scrollIntoView({ block: 'nearest' });
            return;
        }
        if (floatPanel && floatPanel.isConnected) {
            floatPanel.remove();
            return;
        }
        floatPanel = floatPanel || panel.buildFloat(ctx);
        document.body.appendChild(floatPanel);
        floatPanel.crtlSync();
    }

    function toggleRtlQuick() {
        var next = !store.get().rtl;
        setSetting('rtl', next);
        var isEn = store.get().panelLang === 'en';
        diagnostics.toast(isEn
            ? ('Claude RTL: ' + (next ? 'ON' : 'OFF'))
            : ('\u0631\u0627\u0633\u062a\u200c\u0686\u06cc\u0646: ' + (next ? '\u0631\u0648\u0634\u0646' : '\u062e\u0627\u0645\u0648\u0634')));
    }

    document.addEventListener('keydown', function (e) {
        if (!(e.ctrlKey && e.altKey && e.shiftKey)) return;
        if (e.code === 'KeyD') { e.preventDefault(); diagnostics.dump(ctx); }
        else if (e.code === 'KeyS') { e.preventDefault(); openPanel(); }
        else if (e.code === 'KeyR') { e.preventDefault(); toggleRtlQuick(); }
    }, true);

    window.addEventListener('storage', function (e) {
        if (e.key !== store.KEY && e.key !== null) return;
        var res = store.reload();
        applyState(res.prev);
        syncPanels();
    });

    function init() {
        applyState(null);
        railMgr.mount();

        dom.observe(document.documentElement, function (roots) {
            var S = store.get();
            syncStyle();
            if (roots.length > 60) {
                dom.fix(document.body, S);
                if (S.localizeUi) localizer.apply(document.body, true);
            } else {
                for (var i = 0; i < roots.length; i++) {
                    var r = roots[i];
                    if (!r.isConnected) continue;
                    dom.fix(r, S);
                    if (S.localizeUi) localizer.apply(r, true);
                }
            }
            railMgr.mount();
        }, railMgr.checkMenu);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}

module.exports = {
    bootstrap: bootstrap
};
