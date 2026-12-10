(function (root) {
  'use strict';

  var backHandler = null;
  var capacitorBackHooked = false;

  function getCapacitorPlugins() {
    if (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return null;
  }

  var storage = {
    get: function (key, fallback) {
      try {
        if (typeof localStorage === 'undefined') return fallback;
        var raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {}
    }
  };

  function vibratePattern(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  function impact(style, msPattern) {
    var plugins = getCapacitorPlugins();
    if (plugins && plugins.Haptics && typeof plugins.Haptics.impact === 'function') {
      try {
        plugins.Haptics.impact({ style: style || 'LIGHT' }).catch(function () {});
        return;
      } catch (e) {}
    }
    vibratePattern(msPattern);
  }

  var haptics = {
    preview: function () { impact('LIGHT', 10); },
    pulse: function () { impact('MEDIUM', 16); },
    bounce: function () { impact('LIGHT', 8); },
    flip: function () { impact('MEDIUM', [12, 30, 18]); },
    copper: function () { impact('MEDIUM', [18, 25, 10]); },
    compass: function () { impact('LIGHT', 14); },
    portal: function () { impact('MEDIUM', [14, 24, 20]); },
    bumper: function () { impact('LIGHT', 14); },
    ice: function () { impact('MEDIUM', [16, 18, 22]); },
    crystal: function () { impact('LIGHT', [10, 18, 12]); },
    zap: function () { impact('HEAVY', [35, 30, 45]); },
    win: function () { impact('MEDIUM', [20, 40, 20, 40, 45]); }
  };

  function registerBackHandler(cb) {
    backHandler = cb;
    var plugins = getCapacitorPlugins();
    if (!capacitorBackHooked && plugins && plugins.App && typeof plugins.App.addListener === 'function') {
      capacitorBackHooked = true;
      try {
        plugins.App.addListener('backButton', function () {
          if (backHandler) backHandler();
        });
      } catch (e) {}
    }
  }

  function handleEscape() {
    if (backHandler) return backHandler();
    return false;
  }

  function isTouchCapable() {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
  }

  var api = {
    storage: storage,
    haptics: haptics,
    registerBackHandler: registerBackHandler,
    handleEscape: handleEscape,
    isTouchCapable: isTouchCapable
  };

  root.MagnetPlatform = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
