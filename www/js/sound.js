(function (root) {
  'use strict';

  var ctx = null;
  var muted = false;

  try {
    muted = localStorage.getItem('magnetbot_muted') === '1';
  } catch (e) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay) {
    var ac = ensureContext();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.14, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch (e) {}
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = !!val;
    try {
      localStorage.setItem('magnetbot_muted', muted ? '1' : '0');
    } catch (e) {}
    return muted;
  }

  function toggleMuted() {
    return setMuted(!muted);
  }

  function playPull() {
    tone(240, 480, 0.16, 'sine', 0.15, 0);
    tone(360, 620, 0.12, 'triangle', 0.08, 0.04);
  }

  function playPush() {
    tone(440, 170, 0.16, 'triangle', 0.16, 0);
    tone(220, 110, 0.14, 'sine', 0.10, 0.02);
  }

  function playNoMove() {
    tone(160, 120, 0.09, 'sine', 0.08, 0);
  }

  function playBounce() {
    tone(150, 75, 0.08, 'triangle', 0.14, 0);
  }

  function playFlip() {
    tone(330, 660, 0.12, 'sine', 0.14, 0);
    tone(660, 990, 0.14, 'triangle', 0.12, 0.08);
  }

  function playDoorOpen() {
    tone(392, 523, 0.10, 'sine', 0.13, 0);
    tone(523, 784, 0.16, 'sine', 0.13, 0.07);
  }

  function playCopperBrake() {
    tone(290, 115, 0.22, 'sine', 0.16, 0);
    tone(435, 170, 0.20, 'triangle', 0.08, 0.02);
  }

  function playCompassTick() {
    tone(920, 640, 0.06, 'triangle', 0.12, 0);
    tone(1280, 960, 0.05, 'sine', 0.09, 0.03);
  }

  function playSkinSelect() {
    tone(523.25, 783.99, 0.10, 'sine', 0.13, 0);
    tone(783.99, 1046.5, 0.12, 'triangle', 0.10, 0.06);
  }

  function playZap() {
    tone(190, 85, 0.14, 'sawtooth', 0.14, 0);
    tone(140, 55, 0.18, 'square', 0.10, 0.06);
    tone(230, 70, 0.16, 'sawtooth', 0.09, 0.12);
  }

  function playWin() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      tone(notes[i], notes[i] * 1.01, 0.18, 'triangle', 0.15, i * 0.09);
    }
  }

  function playHint() {
    tone(587.33, 880, 0.14, 'sine', 0.12, 0);
  }

  function playPortal() {
    tone(330, 880, 0.14, 'sine', 0.14, 0);
    tone(660, 1320, 0.16, 'triangle', 0.10, 0.04);
  }

  function playPortalBlocked() {
    tone(190, 95, 0.12, 'triangle', 0.15, 0);
  }

  function playBossWin() {
    var notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      tone(notes[i], notes[i] * 1.015, 0.22, 'triangle', 0.16, i * 0.085);
    }
  }

  function playBumper() {
    tone(540, 880, 0.08, 'triangle', 0.13, 0);
  }

  function playACFlip() {
    tone(280, 460, 0.09, 'sawtooth', 0.08, 0);
  }

  function playIceBreak() {
    tone(920, 420, 0.11, 'triangle', 0.14, 0);
    tone(1280, 620, 0.08, 'sine', 0.10, 0.025);
  }

  function playCrystal() {
    tone(784, 1175, 0.09, 'sine', 0.13, 0);
    tone(1175, 1568, 0.12, 'sine', 0.12, 0.055);
  }

  root.MagnetSound = {
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMuted: toggleMuted,
    playPull: playPull,
    playPush: playPush,
    playNoMove: playNoMove,
    playBounce: playBounce,
    playFlip: playFlip,
    playDoorOpen: playDoorOpen,
    playCopperBrake: playCopperBrake,
    playCompassTick: playCompassTick,
    playSkinSelect: playSkinSelect,
    playZap: playZap,
    playWin: playWin,
    playBossWin: playBossWin,
    playBumper: playBumper,
    playACFlip: playACFlip,
    playIceBreak: playIceBreak,
    playCrystal: playCrystal,
    playPortal: playPortal,
    playPortalBlocked: playPortalBlocked,
    playHint: playHint
  };
})(typeof window !== 'undefined' ? window : globalThis);
