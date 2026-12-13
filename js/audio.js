// ============================================================================
// ANATOMÍA PLAY - Efectos de Sonido (Web Audio API) y Pronunciación (es-ES)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  var audioCtx = null;
  var soundEnabled = true;

  function ensureContext() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type, volume, delay) {
    var ctx = ensureContext();
    if (!ctx) return;
    try {
      var start = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (e) {
      // Silencio seguro si el navegador bloquea audio
    }
  }

  function setEnabled(val) {
    soundEnabled = Boolean(val);
    if (!soundEnabled) {
      stopSpeech();
    }
  }

  function isEnabled() {
    return soundEnabled;
  }

  function playClick() {
    playTone(540, 0.06, 'triangle', 0.08, 0);
  }

  function playFlip() {
    playTone(360, 0.07, 'sine', 0.08, 0);
    playTone(520, 0.09, 'sine', 0.08, 0.05);
  }

  function playCorrect() {
    playTone(523.25, 0.12, 'triangle', 0.14, 0);     // C5
    playTone(659.25, 0.16, 'triangle', 0.15, 0.07);  // E5
    playTone(783.99, 0.22, 'sine', 0.14, 0.14);      // G5
  }

  function playStreak(streak) {
    var base = 523.25 + Math.min(streak, 8) * 32;
    playTone(base, 0.11, 'triangle', 0.14, 0);
    playTone(base * 1.25, 0.13, 'triangle', 0.15, 0.06);
    playTone(base * 1.5, 0.22, 'sine', 0.16, 0.12);
    playTone(base * 2, 0.24, 'sine', 0.11, 0.18);
  }

  function playWrong() {
    playTone(250, 0.14, 'sawtooth', 0.07, 0);
    playTone(195, 0.22, 'triangle', 0.10, 0.09);
  }

  function playTick() {
    playTone(880, 0.05, 'sine', 0.06, 0);
  }

  function playVictory() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (n, idx) {
      playTone(n, 0.25, 'triangle', 0.15, idx * 0.1);
    });
    playTone(1046.5, 0.42, 'sine', 0.14, 0.42);
  }

  function playLevelUp() {
    var notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach(function (n, idx) {
      playTone(n, 0.22, 'triangle', 0.14, idx * 0.085);
    });
  }

  function stopSpeech() {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function canSpeak() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  function speak(text) {
    if (!canSpeak() || !text) return;
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES';
      utter.rate = 0.94;
      utter.pitch = 1.05;

      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var esVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('es-es') === 0; }) ||
                    voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('es') === 0; });
      if (esVoice) {
        utter.voice = esVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignorar si SpeechSynthesis falla en algún dispositivo
    }
  }

  App.Audio = {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    playClick: playClick,
    playFlip: playFlip,
    playCorrect: playCorrect,
    playStreak: playStreak,
    playWrong: playWrong,
    playTick: playTick,
    playVictory: playVictory,
    playLevelUp: playLevelUp,
    canSpeak: canSpeak,
    speak: speak,
    stopSpeech: stopSpeech
  };
})(window.AnatomiaApp);
