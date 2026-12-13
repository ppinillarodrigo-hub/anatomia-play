// ============================================================================
// ANATOMÍA PLAY - Persistencia de Progreso, Maestría, Repaso y Logros
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  var STORAGE_KEY = 'anatomia_play_6primaria_v1';

  function createDefaultState() {
    return {
      playerName: '',
      xp: 0,
      gamesPlayed: 0,
      bestStreak: 0,
      timeAttackBest: 0,
      bestExamGrade: 0,
      soundEnabled: true,
      exploredIds: [],
      achievements: [],
      mastery: {} // { [id]: { correct: 0, wrong: 0, stars: 0, needsReview: false, cleanAfterMiss: 0 } }
    };
  }

  var state = createDefaultState();

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state = Object.assign(createDefaultState(), parsed);
          if (!Array.isArray(state.exploredIds)) state.exploredIds = [];
          if (!Array.isArray(state.achievements)) state.achievements = [];
          if (!state.mastery || typeof state.mastery !== 'object') state.mastery = {};
        }
      }
    } catch (e) {
      state = createDefaultState();
    }
    if (App.Audio) {
      App.Audio.setEnabled(state.soundEnabled);
    }
    return state;
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Almacenamiento en memoria si localStorage no está disponible
    }
  }

  function resetAll() {
    var keepSound = state.soundEnabled;
    state = createDefaultState();
    state.soundEnabled = keepSound;
    save();
    return state;
  }

  function getState() {
    return state;
  }

  function setPlayerName(name) {
    state.playerName = String(name || '').trim().slice(0, 24);
    save();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    if (App.Audio) App.Audio.setEnabled(state.soundEnabled);
    save();
    return state.soundEnabled;
  }

  function getItemMastery(id) {
    if (!state.mastery[id]) {
      state.mastery[id] = { correct: 0, wrong: 0, stars: 0, needsReview: false, cleanAfterMiss: 0 };
    }
    return state.mastery[id];
  }

  function computeStars(m) {
    var total = m.correct + m.wrong;
    var acc = total > 0 ? m.correct / total : 0;
    if (m.correct >= 5 && acc >= 0.72) return 3;
    if (m.correct >= 3 && acc >= 0.55) return 2;
    if (m.correct >= 1) return 1;
    return 0;
  }

  function unlockAchievement(id, newlyUnlocked) {
    if (state.achievements.indexOf(id) === -1) {
      state.achievements.push(id);
      if (newlyUnlocked) newlyUnlocked.push(id);
    }
  }

  function checkCollectionAchievements(newlyUnlocked) {
    var items = App.Data.ITEMS;
    var bones = items.filter(function (i) { return i.type === 'hueso'; });
    var muscles = items.filter(function (i) { return i.type === 'musculo'; });

    var allBones = bones.every(function (b) { return getItemMastery(b.id).stars >= 1; });
    if (allBones) unlockAchievement('all_bones_1star', newlyUnlocked);

    var allMuscles = muscles.every(function (m) { return getItemMastery(m.id).stars >= 1; });
    if (allMuscles) unlockAchievement('all_muscles_1star', newlyUnlocked);

    var masteredCount = items.filter(function (i) { return getItemMastery(i.id).stars >= 3; }).length;
    if (masteredCount >= 20) unlockAchievement('master_20', newlyUnlocked);

    if (state.exploredIds.length >= 15) {
      unlockAchievement('explorer_15', newlyUnlocked);
    }
  }

  function recordExplore(id) {
    var newlyUnlocked = [];
    if (state.exploredIds.indexOf(id) === -1) {
      state.exploredIds.push(id);
      state.xp += 4;
    }
    checkCollectionAchievements(newlyUnlocked);
    save();
    return newlyUnlocked;
  }

  function recordAnswer(id, isCorrect, currentStreak) {
    var prevRank = App.Data.getRankForXp(state.xp).current.level;
    var newlyUnlocked = [];
    var m = getItemMastery(id);

    if (isCorrect) {
      m.correct += 1;
      if (m.needsReview) {
        m.cleanAfterMiss = (m.cleanAfterMiss || 0) + 1;
        if (m.cleanAfterMiss >= 2) {
          m.needsReview = false;
          m.cleanAfterMiss = 0;
        }
      }
      var bonus = currentStreak >= 5 ? 6 : (currentStreak >= 3 ? 3 : 0);
      state.xp += 10 + bonus;
      if (currentStreak > state.bestStreak) {
        state.bestStreak = currentStreak;
      }
      if (currentStreak >= 5) unlockAchievement('streak_5', newlyUnlocked);
      if (currentStreak >= 10) unlockAchievement('streak_10', newlyUnlocked);
    } else {
      m.wrong += 1;
      m.needsReview = true;
      m.cleanAfterMiss = 0;
    }

    m.stars = computeStars(m);
    checkCollectionAchievements(newlyUnlocked);
    save();

    var newRank = App.Data.getRankForXp(state.xp).current.level;
    return {
      leveledUp: newRank > prevRank,
      newRank: App.Data.getRankForXp(state.xp).current,
      newlyUnlocked: newlyUnlocked,
      stars: m.stars
    };
  }

  function recordGameComplete(opts) {
    // opts: { mode, score, total, mistakes, bonusXp }
    var prevRank = App.Data.getRankForXp(state.xp).current.level;
    var newlyUnlocked = [];

    state.gamesPlayed += 1;
    state.xp += (opts.bonusXp || 20);
    unlockAchievement('first_game', newlyUnlocked);

    if ((opts.mode === 'detective' || opts.mode === 'quiz') && opts.mistakes === 0 && opts.total >= 5) {
      unlockAchievement('perfect_round', newlyUnlocked);
    }
    if (opts.mode === 'timeattack') {
      if (opts.score > state.timeAttackBest) {
        state.timeAttackBest = opts.score;
      }
      if (opts.score >= 10) {
        unlockAchievement('time_10', newlyUnlocked);
      }
    }
    if (opts.mode === 'match' && opts.mistakes === 0) {
      unlockAchievement('match_perfect', newlyUnlocked);
    }
    if (opts.mode === 'doctor' && opts.mistakes === 0) {
      unlockAchievement('doctor_perfect', newlyUnlocked);
    }
    if (opts.mode === 'classifier' && opts.mistakes === 0) {
      unlockAchievement('classifier_perfect', newlyUnlocked);
    }
    if (opts.mode === 'theory' && opts.score >= 8) {
      unlockAchievement('theory_ace', newlyUnlocked);
    }
    if (opts.mode === 'mockexam' && typeof opts.grade === 'number') {
      if (opts.grade > (state.bestExamGrade || 0)) {
        state.bestExamGrade = Number(opts.grade.toFixed(1));
      }
      if (opts.grade >= 9) {
        unlockAchievement('exam_sobresaliente', newlyUnlocked);
      }
    }

    checkCollectionAchievements(newlyUnlocked);
    save();

    var newRank = App.Data.getRankForXp(state.xp).current.level;
    return {
      leveledUp: newRank > prevRank,
      newRank: App.Data.getRankForXp(state.xp).current,
      newlyUnlocked: newlyUnlocked
    };
  }

  function getReviewItems() {
    return App.Data.ITEMS.filter(function (item) {
      var m = state.mastery[item.id];
      return m && m.needsReview;
    });
  }

  function getMasteryStats() {
    var items = App.Data.ITEMS;
    var total = items.length;
    var started = 0;
    var mastered = 0;
    var totalStars = 0;
    var maxStars = total * 3;
    var bonesStarted = 0;
    var musclesStarted = 0;

    items.forEach(function (item) {
      var m = state.mastery[item.id];
      var s = m ? (m.stars || 0) : 0;
      totalStars += s;
      if (s >= 1) {
        started += 1;
        if (item.type === 'hueso') bonesStarted += 1;
        else musclesStarted += 1;
      }
      if (s >= 3) mastered += 1;
    });

    return {
      total: total,
      started: started,
      mastered: mastered,
      totalStars: totalStars,
      maxStars: maxStars,
      bonesStarted: bonesStarted,
      bonesTotal: items.filter(function (i) { return i.type === 'hueso'; }).length,
      musclesStarted: musclesStarted,
      musclesTotal: items.filter(function (i) { return i.type === 'musculo'; }).length,
      reviewCount: getReviewItems().length
    };
  }

  App.Storage = {
    load: load,
    save: save,
    resetAll: resetAll,
    getState: getState,
    setPlayerName: setPlayerName,
    toggleSound: toggleSound,
    getItemMastery: getItemMastery,
    recordExplore: recordExplore,
    recordAnswer: recordAnswer,
    recordGameComplete: recordGameComplete,
    getReviewItems: getReviewItems,
    getMasteryStats: getMasteryStats
  };
})(window.AnatomiaApp);
