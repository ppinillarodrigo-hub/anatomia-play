// ============================================================================
// ANATOMÍA PLAY - Modos de Juego (Atlas, Detective, Quiz, Contrarreloj, Parejas, Repaso)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  function renderStars(count) {
    var html = '<span class="stars-inline" aria-label="' + count + ' de 3 estrellas">';
    for (var i = 1; i <= 3; i++) {
      html += '<span class="star-icon ' + (i <= count ? 'is-lit' : '') + '">★</span>';
    }
    html += '</span>';
    return html;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildEndSummaryHtml(opts) {
    var acc = opts.total > 0 ? Math.round((opts.score / opts.total) * 100) : 100;
    var stars = opts.stars != null ? opts.stars : (acc >= 90 ? 3 : (acc >= 65 ? 2 : 1));
    var title = opts.title || (stars === 3 ? '¡Increíble, Doctora!' : (stars === 2 ? '¡Muy buen trabajo!' : '¡Buen entrenamiento!'));
    var missedHtml = '';

    if (opts.missedIds && opts.missedIds.length > 0) {
      var uniqueMissed = [];
      opts.missedIds.forEach(function (id) {
        if (uniqueMissed.indexOf(id) === -1) uniqueMissed.push(id);
      });
      missedHtml =
        '<div class="summary-missed">' +
          '<h4>📝 Para repasar un poquito más:</h4>' +
          '<div class="missed-chips">' +
            uniqueMissed.map(function (id) {
              var it = App.Data.getById(id);
              return it ? '<span class="missed-chip">' + (it.type === 'hueso' ? '🦴 ' : '💪 ') + escapeHtml(it.name) + '</span>' : '';
            }).join('') +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="summary-card pop-in">' +
        '<div class="summary-mascot">' + App.SvgData.getMascotSvg(stars >= 2 ? 'celebrate' : 'happy') + '</div>' +
        '<div class="summary-stars">' +
          '<span class="big-star ' + (stars >= 1 ? 'lit' : '') + '">★</span>' +
          '<span class="big-star ' + (stars >= 2 ? 'lit' : '') + '">★</span>' +
          '<span class="big-star ' + (stars >= 3 ? 'lit' : '') + '">★</span>' +
        '</div>' +
        '<h2 class="summary-title">' + escapeHtml(title) + '</h2>' +
        (opts.subtitle ? '<p class="summary-subtitle">' + escapeHtml(opts.subtitle) + '</p>' : '') +
        '<div class="summary-stats-grid">' +
          opts.metrics.map(function (m) {
            return '<div class="summary-stat"><span class="stat-val">' + escapeHtml(m.value) + '</span><span class="stat-lbl">' + escapeHtml(m.label) + '</span></div>';
          }).join('') +
        '</div>' +
        missedHtml +
        '<div class="summary-actions">' +
          '<button type="button" class="btn-chunky btn-primary" data-action="replay">🔁 Jugar otra vez</button>' +
          (opts.missedIds && opts.missedIds.length > 0
            ? '<button type="button" class="btn-chunky btn-amber" data-action="review-missed">🎯 Repasar mis fallos</button>'
            : '') +
          '<button type="button" class="btn-chunky btn-ghost" data-action="home">🏠 Menú principal</button>' +
        '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // MODO 1: ATLAS INTERACTIVO (Explorar y Aprender)
  // ==========================================================================
  function startAtlas(container, ctx) {
    var activeZone = 'all';
    var currentLayer = (ctx.initialLayer === 'musculo') ? 'musculo' : 'hueso';
    var currentView = 'front';
    var selectedId = currentLayer === 'hueso' ? 'craneo' : 'frontal';

    container.innerHTML =
      '<div class="mode-header">' +
        '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
        '<div class="mode-title-group">' +
          '<h2>🗺️ Atlas Interactivo</h2>' +
          '<p>Toca cualquier hueso o músculo para descubrir su truco de estudio</p>' +
        '</div>' +
      '</div>' +
      '<div class="two-col-layout atlas-layout">' +
        '<div class="panel-card body-panel" id="atlas-body-host"></div>' +
        '<div class="atlas-side">' +
          '<div class="panel-card info-card" id="atlas-info-card"></div>' +
          '<div class="panel-card directory-card">' +
            '<div class="directory-header">' +
              '<h3>Lista rápida</h3>' +
              '<span class="directory-count" id="atlas-dir-count"></span>' +
            '</div>' +
            '<div class="zone-chips" id="atlas-zone-chips">' +
              '<button type="button" class="zone-chip is-active" data-zone="all">Todos</button>' +
              '<button type="button" class="zone-chip" data-zone="cabeza">🧠 Cabeza</button>' +
              '<button type="button" class="zone-chip" data-zone="tronco">🛡️ Tronco</button>' +
              '<button type="button" class="zone-chip" data-zone="brazos">💪 Brazos</button>' +
              '<button type="button" class="zone-chip" data-zone="piernas">🏃 Piernas</button>' +
            '</div>' +
            '<div class="directory-list" id="atlas-dir-list"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var infoEl = container.querySelector('#atlas-info-card');
    var dirListEl = container.querySelector('#atlas-dir-list');
    var dirCountEl = container.querySelector('#atlas-dir-count');

    var viewer = App.BodyViewer.create(container.querySelector('#atlas-body-host'), {
      layer: currentLayer,
      view: currentView,
      interactive: true,
      showHoverName: true,
      showLabels: false,
      allowLayerToggle: true,
      allowViewToggle: true,
      allowLabelsToggle: true,
      onSelect: function (id) {
        App.Audio.playClick();
        selectItem(id, false);
      },
      onLayerChange: function (newLayer) {
        currentLayer = newLayer;
        activeZone = 'all';
        syncZoneChips();
        var list = getVisibleItems();
        if (list.length) selectItem(list[0].id, false);
      },
      onViewChange: function (newView) {
        currentView = newView;
        // Mantener selección si está en esta vista, si no elegir la primera visible
        var sel = App.Data.getById(selectedId);
        if (!sel || sel.views.indexOf(currentView) === -1) {
          var firstInView = App.Data.ITEMS.find(function (i) {
            return i.type === currentLayer && i.views.indexOf(currentView) !== -1;
          });
          if (firstInView) selectedId = firstInView.id;
        }
        renderInfoCard();
        renderDirectory();
        viewer.clearHighlights();
        if (selectedId) viewer.highlightPart(selectedId, 'is-selected', true);
      }
    });

    function getVisibleItems() {
      return App.Data.ITEMS.filter(function (item) {
        if (item.type !== currentLayer) return false;
        if (activeZone !== 'all' && item.zone !== activeZone) return false;
        return true;
      });
    }

    function syncZoneChips() {
      container.querySelectorAll('#atlas-zone-chips .zone-chip').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-zone') === activeZone);
      });
    }

    function selectItem(id, allowAutoFlip) {
      var item = App.Data.getById(id);
      if (!item) return;
      selectedId = id;
      currentLayer = item.type;

      if (allowAutoFlip && item.views.indexOf(currentView) === -1) {
        currentView = item.preferredView;
        viewer.setState(currentLayer, currentView, true);
      } else if (viewer.getLayer() !== currentLayer) {
        viewer.setState(currentLayer, item.preferredView, true);
        currentView = item.preferredView;
      }

      var unlocked = App.Storage.recordExplore(id);
      ctx.onProgressUpdate(unlocked, false);

      viewer.clearHighlights();
      viewer.highlightPart(id, 'is-selected', true);
      renderInfoCard();
      renderDirectory();
    }

    function renderInfoCard() {
      var item = App.Data.getById(selectedId);
      if (!item) return;
      var mastery = App.Storage.getItemMastery(item.id);
      var zoneInfo = App.Data.ZONES[item.zone];
      var list = getVisibleItems();
      var idx = list.findIndex(function (i) { return i.id === item.id; });
      var viewLabel = item.views.length === 2
        ? 'Visible de frente y espalda'
        : (item.views[0] === 'front' ? 'Vista frontal' : 'Vista trasera (espalda)');

      infoEl.innerHTML =
        '<div class="info-top">' +
          '<div class="info-badges">' +
            '<span class="pill-tag ' + (item.type === 'hueso' ? 'pill-bone' : 'pill-muscle') + '">' +
              (item.type === 'hueso' ? '🦴 Hueso' : '💪 Músculo') +
            '</span>' +
            '<span class="pill-tag pill-neutral">' + zoneInfo.icon + ' ' + escapeHtml(zoneInfo.label) + '</span>' +
          '</div>' +
          '<div class="info-mastery" title="Tu nivel de dominio">' + renderStars(mastery.stars) + '</div>' +
        '</div>' +
        '<div class="info-title-row">' +
          '<h3 class="info-name">' + escapeHtml(item.name) + '</h3>' +
          (App.Audio.canSpeak()
            ? '<button type="button" class="btn-speak" id="btn-atlas-speak" title="Escuchar pronunciación">🔊 Escuchar</button>'
            : '') +
        '</div>' +
        '<div class="info-view-note">📍 ' + viewLabel + '</div>' +
        '<div class="info-block">' +
          '<div class="info-block-title">⚙️ ¿Para qué sirve?</div>' +
          '<p>' + escapeHtml(item.functionText) + '</p>' +
        '</div>' +
        '<div class="info-block info-trick">' +
          '<div class="info-block-title">💡 Truco para el examen</div>' +
          '<p>' + escapeHtml(item.trick) + '</p>' +
        '</div>' +
        '<div class="info-block info-fun">' +
          '<div class="info-block-title">🤩 ¿Sabías que...?</div>' +
          '<p>' + escapeHtml(item.curiosity) + '</p>' +
        '</div>' +
        '<div class="info-nav-row">' +
          '<button type="button" class="btn-mini" id="btn-atlas-prev">← Anterior</button>' +
          '<span class="info-counter">' + (idx >= 0 ? (idx + 1) + ' / ' + list.length : '') + '</span>' +
          '<button type="button" class="btn-mini" id="btn-atlas-next">Siguiente →</button>' +
        '</div>';

      var speakBtn = infoEl.querySelector('#btn-atlas-speak');
      if (speakBtn) {
        speakBtn.addEventListener('click', function () {
          App.Audio.speak(item.name);
        });
      }
      var prevBtn = infoEl.querySelector('#btn-atlas-prev');
      var nextBtn = infoEl.querySelector('#btn-atlas-next');
      if (prevBtn && nextBtn && list.length > 0) {
        prevBtn.addEventListener('click', function () {
          App.Audio.playClick();
          var prevIdx = idx <= 0 ? list.length - 1 : idx - 1;
          selectItem(list[prevIdx].id, true);
        });
        nextBtn.addEventListener('click', function () {
          App.Audio.playClick();
          var nextIdx = idx >= list.length - 1 ? 0 : idx + 1;
          selectItem(list[nextIdx].id, true);
        });
      }
    }

    function renderDirectory() {
      var list = getVisibleItems();
      dirCountEl.textContent = list.length + (currentLayer === 'hueso' ? ' huesos' : ' músculos');
      dirListEl.innerHTML = list.map(function (item) {
        var m = App.Storage.getItemMastery(item.id);
        var isSel = item.id === selectedId;
        var isWide = item.name.length >= 19;
        var backTag = (item.views.length === 1 && item.views[0] === 'back') ? '<span class="tag-mini">Espalda</span>' : '';
        var reviewDot = m.needsReview ? '<span class="review-dot" title="Necesita repaso"></span>' : '';
        return (
          '<button type="button" class="dir-item' + (isSel ? ' is-selected' : '') + (isWide ? ' is-wide' : '') + '" data-item-id="' + item.id + '">' +
            '<span class="dir-item-name">' + reviewDot + escapeHtml(item.name) + ' ' + backTag + '</span>' +
            renderStars(m.stars) +
          '</button>'
        );
      }).join('');
    }

    function onContainerClick(e) {
      var zoneBtn = e.target.closest('#atlas-zone-chips .zone-chip');
      if (zoneBtn) {
        App.Audio.playClick();
        activeZone = zoneBtn.getAttribute('data-zone');
        syncZoneChips();
        renderDirectory();
        return;
      }
      var dirBtn = e.target.closest('.dir-item[data-item-id]');
      if (dirBtn) {
        App.Audio.playClick();
        selectItem(dirBtn.getAttribute('data-item-id'), true);
      }
    }

    container.addEventListener('click', onContainerClick);
    selectItem(selectedId, true);

    return {
      cleanup: function () {
        container.removeEventListener('click', onContainerClick);
        viewer.destroy();
        App.Audio.stopSpeech();
      }
    };
  }

  // ==========================================================================
  // MODO 2: DETECTIVE ANATÓMICO (¡Encuéntralo en el cuerpo!)
  // También sirve para el Modo Repaso Inteligente ("Mis Difíciles")
  // ==========================================================================
  function startDetective(container, ctx) {
    var isSmartReview = Boolean(ctx.smartReview);
    var config = {
      category: ctx.category || 'all',
      count: 10,
      expertFlip: false
    };

    var activeViewer = null;
    var pendingTimer = null;
    var game = null;

    function clearTimer() {
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
    }

    function renderSetup() {
      if (isSmartReview) {
        var reviewPool = App.Storage.getReviewItems();
        if (reviewPool.length === 0) {
          // Si no tiene fallos, usar los menos practicados (0 estrellas)
          reviewPool = App.Data.ITEMS.filter(function (i) {
            return App.Storage.getItemMastery(i.id).stars < 2;
          });
        }
        if (reviewPool.length === 0) {
          reviewPool = App.Data.ITEMS.slice();
        }
        launchRound(App.Data.shuffle(reviewPool).slice(0, Math.min(10, reviewPool.length)));
        return;
      }

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>🔎 Detective del Cuerpo</h2>' +
            '<p>Te decimos el nombre y tú lo señalas en el cuerpo humano</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup-card pop-in">' +
          '<div class="setup-section">' +
            '<label class="setup-label">1. ¿Qué quieres repasar?</label>' +
            '<div class="choice-row" data-group="category">' +
              '<button type="button" class="choice-pill ' + (config.category === 'hueso' ? 'is-active' : '') + '" data-val="hueso">🦴 Solo Huesos</button>' +
              '<button type="button" class="choice-pill ' + (config.category === 'musculo' ? 'is-active' : '') + '" data-val="musculo">💪 Solo Músculos</button>' +
              '<button type="button" class="choice-pill ' + (config.category === 'all' ? 'is-active' : '') + '" data-val="all">🌈 Todo mezclado</button>' +
            '</div>' +
          '</div>' +
          '<div class="setup-section">' +
            '<label class="setup-label">2. ¿Cuántas preguntas?</label>' +
            '<div class="choice-row" data-group="count">' +
              '<button type="button" class="choice-pill ' + (config.count === 8 ? 'is-active' : '') + '" data-val="8">⚡ 8 rápidas</button>' +
              '<button type="button" class="choice-pill ' + (config.count === 10 ? 'is-active' : '') + '" data-val="10">⭐ 10 normal</button>' +
              '<button type="button" class="choice-pill ' + (config.count === 99 ? 'is-active' : '') + '" data-val="99">🏆 ¡Todos!</button>' +
            '</div>' +
          '</div>' +
          '<div class="setup-section">' +
            '<label class="setup-label">3. Nivel de giro del cuerpo</label>' +
            '<div class="choice-row" data-group="expert">' +
              '<button type="button" class="choice-pill ' + (!config.expertFlip ? 'is-active' : '') + '" data-val="false">😊 Normal (gira solo)</button>' +
              '<button type="button" class="choice-pill ' + (config.expertFlip ? 'is-active' : '') + '" data-val="true">🧠 Experta (giras tú)</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-start-detective">🚀 ¡Empezar a jugar!</button>' +
        '</div>';

      container.querySelectorAll('.choice-row').forEach(function (row) {
        row.addEventListener('click', function (e) {
          var pill = e.target.closest('.choice-pill');
          if (!pill) return;
          App.Audio.playClick();
          var grp = row.getAttribute('data-group');
          var val = pill.getAttribute('data-val');
          if (grp === 'category') config.category = val;
          else if (grp === 'count') config.count = parseInt(val, 10);
          else if (grp === 'expert') config.expertFlip = (val === 'true');
          row.querySelectorAll('.choice-pill').forEach(function (p) {
            p.classList.toggle('is-active', p === pill);
          });
        });
      });

      container.querySelector('#btn-start-detective').addEventListener('click', function () {
        App.Audio.playClick();
        var pool = App.Data.shuffle(App.Data.getFilteredItems(config.category));
        var selected = pool.slice(0, Math.min(config.count, pool.length));
        launchRound(selected);
      });
    }

    function launchRound(questions) {
      if (activeViewer) {
        activeViewer.destroy();
        activeViewer = null;
      }
      clearTimer();

      game = {
        questions: questions,
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        missedIds: [],
        attemptsLeft: 2,
        hintShown: false,
        locked: false
      };

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill" id="det-progress">1 / ' + questions.length + '</div>' +
            '<div class="hud-pill hud-score" id="det-score">⭐ 0</div>' +
            '<div class="hud-pill hud-streak" id="det-streak">🔥 0</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" id="det-bar" style="width:0%"></div></div>' +
        '<div class="two-col-layout game-layout">' +
          '<div class="panel-card body-panel" id="det-body-host"></div>' +
          '<div class="game-side">' +
            '<div class="panel-card prompt-card">' +
              '<div class="prompt-eyebrow" id="det-eyebrow">SEÑALA EN EL CUERPO</div>' +
              '<div class="prompt-target-row">' +
                '<h2 class="prompt-target-name" id="det-target-name"></h2>' +
                (App.Audio.canSpeak() ? '<button type="button" class="btn-icon-circle" id="det-speak" title="Escuchar nombre">🔊</button>' : '') +
              '</div>' +
              '<div class="prompt-subhint" id="det-subhint"></div>' +
              '<div class="prompt-tools">' +
                '<button type="button" class="btn-mini btn-hint" id="det-hint-btn">💡 Ver pista</button>' +
                '<span class="attempts-indicator" id="det-attempts">2 intentos</span>' +
              '</div>' +
            '</div>' +
            '<div class="panel-card feedback-card" id="det-feedback">' +
              '<div class="feedback-mascot">' + App.SvgData.getMascotSvg('happy') + '</div>' +
              '<div class="feedback-body">' +
                '<p class="feedback-title" id="det-fb-title">¡Toca la parte correcta en el dibujo!</p>' +
                '<p class="feedback-detail" id="det-fb-detail">Si necesitas ayuda, pulsa en «Ver pista».</p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn-chunky btn-primary is-hidden" id="det-next-btn">Siguiente pregunta →</button>' +
          '</div>' +
        '</div>';

      var first = questions[0];
      activeViewer = App.BodyViewer.create(container.querySelector('#det-body-host'), {
        layer: first.type,
        view: config.expertFlip ? 'front' : first.preferredView,
        interactive: true,
        showHoverName: false,
        showLabels: false,
        allowLayerToggle: false,
        allowViewToggle: config.expertFlip,
        allowLabelsToggle: false,
        onSelect: handleBodyClick
      });

      var speakBtn = container.querySelector('#det-speak');
      if (speakBtn) {
        speakBtn.addEventListener('click', function () {
          var cur = game.questions[game.index];
          if (cur) App.Audio.speak(cur.name);
        });
      }

      container.querySelector('#det-hint-btn').addEventListener('click', function () {
        if (game.locked) return;
        var cur = game.questions[game.index];
        if (!cur) return;
        App.Audio.playClick();
        game.hintShown = true;
        var z = App.Data.ZONES[cur.zone];
        var sideHint = config.expertFlip
          ? (' · ' + (cur.views.length === 2 ? 'Se ve de frente y espalda' : (cur.views[0] === 'front' ? 'Está en la vista frontal' : 'Está en la espalda')))
          : '';
        container.querySelector('#det-subhint').innerHTML =
          '<div class="hint-banner">💡 <strong>Zona:</strong> ' + escapeHtml(z.label) + sideHint + '<br>' + escapeHtml(cur.shortClue) + '</div>';
      });

      container.querySelector('#det-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        clearTimer();
        advanceQuestion();
      });

      showCurrentQuestion();
    }

    function setFeedback(mood, title, detail, tone) {
      var fb = container.querySelector('#det-feedback');
      if (!fb) return;
      fb.className = 'panel-card feedback-card' + (tone ? ' tone-' + tone : '');
      fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg(mood);
      container.querySelector('#det-fb-title').textContent = title;
      container.querySelector('#det-fb-detail').textContent = detail;
    }

    function showCurrentQuestion() {
      var cur = game.questions[game.index];
      game.attemptsLeft = 2;
      game.hintShown = false;
      game.locked = false;

      container.querySelector('#det-progress').textContent = (game.index + 1) + ' / ' + game.questions.length;
      container.querySelector('#det-score').textContent = '⭐ ' + game.score;
      container.querySelector('#det-streak').textContent = '🔥 ' + game.streak;
      container.querySelector('#det-bar').style.width = Math.round((game.index / game.questions.length) * 100) + '%';

      var eyebrow = container.querySelector('#det-eyebrow');
      eyebrow.innerHTML = cur.type === 'hueso'
        ? '<span class="pill-tag pill-bone">🦴 Encuentra este HUESO</span>'
        : '<span class="pill-tag pill-muscle">💪 Encuentra este MÚSCULO</span>';

      container.querySelector('#det-target-name').textContent = cur.name;
      container.querySelector('#det-subhint').innerHTML = config.expertFlip
        ? '<span class="muted-note">Puedes usar «Girar» si crees que está en la otra vista.</span>'
        : '';
      container.querySelector('#det-attempts').textContent = '2 intentos';
      container.querySelector('#det-next-btn').classList.add('is-hidden');

      var targetView = config.expertFlip ? activeViewer.getView() : cur.preferredView;
      activeViewer.setState(cur.type, targetView, true);
      activeViewer.clearHighlights();
      activeViewer.setInteractive(true);

      setFeedback('happy', '¡A buscar!', 'Toca directamente sobre el dibujo del cuerpo.', '');
    }

    function handleBodyClick(clickedId) {
      if (game.locked) return;
      var cur = game.questions[game.index];
      if (!cur) return;

      if (clickedId === cur.id) {
        game.locked = true;
        activeViewer.setInteractive(false);
        game.score += 1;
        game.streak += 1;
        if (game.streak > game.bestStreak) game.bestStreak = game.streak;

        var res = App.Storage.recordAnswer(cur.id, true, game.streak);
        ctx.onProgressUpdate(res.newlyUnlocked, res.leveledUp, res.newRank);

        if (game.streak >= 3) {
          App.Audio.playStreak(game.streak);
          ctx.confetti(28);
        } else {
          App.Audio.playCorrect();
        }

        activeViewer.clearHighlights();
        activeViewer.revealAnswer(cur.id, '✓ ' + cur.name);

        var praise = game.streak >= 3 ? App.Data.pickRandom(App.Data.PRAISE_STREAK) : App.Data.pickRandom(App.Data.PRAISE_CORRECT);
        setFeedback('celebrate', praise, '💡 Truco: ' + cur.trick, 'success');

        container.querySelector('#det-score').textContent = '⭐ ' + game.score;
        container.querySelector('#det-streak').textContent = '🔥 ' + game.streak;
        container.querySelector('#det-attempts').textContent = '¡Acertado! ✓';
        container.querySelector('#det-next-btn').classList.remove('is-hidden');

        pendingTimer = setTimeout(advanceQuestion, 1450);
      } else {
        App.Audio.playWrong();
        game.attemptsLeft -= 1;
        var clickedItem = App.Data.getById(clickedId);
        var clickedName = clickedItem ? clickedItem.name : 'otra parte';

        activeViewer.clearHighlights();
        activeViewer.highlightPart(clickedId, 'is-wrong', false);

        if (game.attemptsLeft > 0) {
          container.querySelector('#det-attempts').textContent = '1 intento restante';
          var z = App.Data.ZONES[cur.zone];
          setFeedback(
            'oops',
            '¡Casi! Has tocado: ' + clickedName,
            'Pista: busca en ' + z.label.toLowerCase() + ' (' + cur.shortClue.toLowerCase() + ').',
            'warn'
          );
          // En modo experta, avisar si está en la otra vista
          if (config.expertFlip && cur.views.indexOf(activeViewer.getView()) === -1) {
            container.querySelector('#det-subhint').innerHTML =
              '<div class="hint-banner">🔄 ¡Ojo! Este ' + cur.type + ' está en la otra vista. Pulsa <strong>Girar</strong>.</div>';
          }
        } else {
          game.locked = true;
          activeViewer.setInteractive(false);
          game.streak = 0;
          game.mistakes += 1;
          game.missedIds.push(cur.id);

          var resFail = App.Storage.recordAnswer(cur.id, false, 0);
          ctx.onProgressUpdate(resFail.newlyUnlocked, false);

          // Mostrar exactamente dónde estaba (girando si hace falta)
          if (cur.views.indexOf(activeViewer.getView()) === -1) {
            activeViewer.setState(cur.type, cur.preferredView, true);
          }
          activeViewer.clearHighlights();
          activeViewer.revealAnswer(cur.id, cur.name);

          setFeedback(
            'oops',
            'Estaba aquí: ' + cur.name,
            '💡 Truco para no olvidarlo: ' + cur.trick,
            'error'
          );
          container.querySelector('#det-streak').textContent = '🔥 0';
          container.querySelector('#det-attempts').textContent = 'Resuelto';
          container.querySelector('#det-next-btn').classList.remove('is-hidden');
        }
      }
    }

    function advanceQuestion() {
      game.index += 1;
      if (game.index >= game.questions.length) {
        finishRound();
      } else {
        showCurrentQuestion();
      }
    }

    function finishRound() {
      clearTimer();
      if (activeViewer) {
        activeViewer.destroy();
        activeViewer = null;
      }

      var bonus = game.mistakes === 0 ? 35 : 20;
      var complete = App.Storage.recordGameComplete({
        mode: 'detective',
        score: game.score,
        total: game.questions.length,
        mistakes: game.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(70);

      var acc = Math.round((game.score / game.questions.length) * 100);
      container.innerHTML = buildEndSummaryHtml({
        score: game.score,
        total: game.questions.length,
        missedIds: game.missedIds,
        subtitle: isSmartReview ? '¡Sesión de repaso inteligente completada!' : '¡Gran trabajo de detective anatómica!',
        metrics: [
          { value: game.score + '/' + game.questions.length, label: 'Aciertos' },
          { value: acc + '%', label: 'Precisión' },
          { value: '🔥 ' + game.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'Bonus ronda' }
        ]
      });

      bindSummaryActions();
    }

    function bindSummaryActions() {
      var replayBtn = container.querySelector('[data-action="replay"]');
      var reviewBtn = container.querySelector('[data-action="review-missed"]');
      var homeBtn = container.querySelector('[data-action="home"]');

      if (replayBtn) {
        replayBtn.addEventListener('click', function () {
          App.Audio.playClick();
          renderSetup();
        });
      }
      if (reviewBtn) {
        reviewBtn.addEventListener('click', function () {
          App.Audio.playClick();
          var items = [];
          game.missedIds.forEach(function (id) {
            var it = App.Data.getById(id);
            if (it && items.indexOf(it) === -1) items.push(it);
          });
          if (items.length) launchRound(App.Data.shuffle(items));
        });
      }
      if (homeBtn) {
        homeBtn.addEventListener('click', function () {
          ctx.navigate('home');
        });
      }
    }

    renderSetup();

    return {
      cleanup: function () {
        clearTimer();
        if (activeViewer) activeViewer.destroy();
        App.Audio.stopSpeech();
      }
    };
  }

  // ==========================================================================
  // MODO 3: QUIZ DEL CUERPO (Visual + Preguntas de Examen + 50/50 + Vidas)
  // ==========================================================================
  function startQuiz(container, ctx) {
    var config = {
      category: 'all',
      relaxMode: false
    };

    var activeViewer = null;
    var pendingTimer = null;
    var keyHandler = null;
    var quiz = null;

    function clearTimer() {
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
    }

    function buildDistractors(targetItem) {
      var sameType = App.Data.ITEMS.filter(function (i) {
        return i.type === targetItem.type && i.id !== targetItem.id;
      });
      // Priorizar misma zona para que sea un buen reto educativo
      var sameZone = App.Data.shuffle(sameType.filter(function (i) { return i.zone === targetItem.zone; }));
      var others = App.Data.shuffle(sameType.filter(function (i) { return i.zone !== targetItem.zone; }));
      var picks = sameZone.slice(0, 2).concat(others).slice(0, 3);
      return App.Data.shuffle(picks.concat([targetItem]));
    }

    function generateQuizDeck(category) {
      var items = App.Data.shuffle(App.Data.getFilteredItems(category));
      var extras = App.Data.shuffle(
        App.Data.EXTRA_QUIZ_QUESTIONS.filter(function (q) {
          return category === 'all' || q.type === category;
        })
      );

      var deck = [];
      // 6 preguntas visuales + 4 preguntas de función/curiosidad = 10 preguntas variadas
      var visualItems = items.slice(0, 6);
      visualItems.forEach(function (item) {
        deck.push({
          kind: 'visual',
          target: item,
          prompt: item.type === 'hueso'
            ? '¿Qué hueso está brillando en el cuerpo?'
            : '¿Qué músculo está brillando en el cuerpo?',
          hint: 'Está en ' + App.Data.ZONES[item.zone].label.toLowerCase() + '. ' + item.shortClue + '.',
          options: buildDistractors(item)
        });
      });

      extras.slice(0, 4).forEach(function (q) {
        var target = App.Data.getById(q.targetId);
        if (!target) return;
        deck.push({
          kind: 'fact',
          target: target,
          prompt: q.prompt,
          hint: q.hint,
          options: buildDistractors(target)
        });
      });

      return App.Data.shuffle(deck).slice(0, 10);
    }

    function renderSetup() {
      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>❓ Quiz del Cuerpo</h2>' +
            '<p>Adivina qué brilla en el dibujo y responde preguntas de examen</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup-card pop-in">' +
          '<div class="setup-section">' +
            '<label class="setup-label">1. Elige tema</label>' +
            '<div class="choice-row" data-group="category">' +
              '<button type="button" class="choice-pill ' + (config.category === 'hueso' ? 'is-active' : '') + '" data-val="hueso">🦴 Huesos</button>' +
              '<button type="button" class="choice-pill ' + (config.category === 'musculo' ? 'is-active' : '') + '" data-val="musculo">💪 Músculos</button>' +
              '<button type="button" class="choice-pill ' + (config.category === 'all' ? 'is-active' : '') + '" data-val="all">🌈 Todo mezclado</button>' +
            '</div>' +
          '</div>' +
          '<div class="setup-section">' +
            '<label class="setup-label">2. Estilo de partida</label>' +
            '<div class="choice-row" data-group="relax">' +
              '<button type="button" class="choice-pill ' + (!config.relaxMode ? 'is-active' : '') + '" data-val="false">❤️ Desafío (3 vidas)</button>' +
              '<button type="button" class="choice-pill ' + (config.relaxMode ? 'is-active' : '') + '" data-val="true">😌 Modo Relax (sin vidas)</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-start-quiz">🎯 ¡Empezar Quiz!</button>' +
        '</div>';

      container.querySelectorAll('.choice-row').forEach(function (row) {
        row.addEventListener('click', function (e) {
          var pill = e.target.closest('.choice-pill');
          if (!pill) return;
          App.Audio.playClick();
          var grp = row.getAttribute('data-group');
          var val = pill.getAttribute('data-val');
          if (grp === 'category') config.category = val;
          else if (grp === 'relax') config.relaxMode = (val === 'true');
          row.querySelectorAll('.choice-pill').forEach(function (p) {
            p.classList.toggle('is-active', p === pill);
          });
        });
      });

      container.querySelector('#btn-start-quiz').addEventListener('click', function () {
        App.Audio.playClick();
        launchQuiz(generateQuizDeck(config.category));
      });
    }

    function launchQuiz(deck) {
      if (activeViewer) {
        activeViewer.destroy();
        activeViewer = null;
      }
      clearTimer();

      quiz = {
        deck: deck,
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        missedIds: [],
        lives: 3,
        fiftyLeft: 2,
        fiftyUsedThisQ: false,
        locked: false
      };

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill" id="qz-progress">1 / ' + deck.length + '</div>' +
            '<div class="hud-pill hud-score" id="qz-score">⭐ 0</div>' +
            '<div class="hud-pill hud-streak" id="qz-streak">🔥 0</div>' +
            (!config.relaxMode ? '<div class="hud-pill hud-lives" id="qz-lives">❤️❤️❤️</div>' : '<div class="hud-pill">😌 Relax</div>') +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" id="qz-bar" style="width:0%"></div></div>' +
        '<div class="two-col-layout game-layout">' +
          '<div class="panel-card body-panel" id="qz-body-host"></div>' +
          '<div class="game-side">' +
            '<div class="panel-card quiz-question-card">' +
              '<div class="quiz-badges-row">' +
                '<span id="qz-kind-badge"></span>' +
                '<div class="lifelines">' +
                  '<button type="button" class="btn-mini btn-lifeline" id="qz-5050">✂️ 50/50 (<span id="qz-5050-count">2</span>)</button>' +
                  '<button type="button" class="btn-mini btn-hint" id="qz-hint">💡 Pista</button>' +
                '</div>' +
              '</div>' +
              '<h2 class="quiz-prompt-text" id="qz-prompt"></h2>' +
              '<div id="qz-hint-box"></div>' +
              '<div class="quiz-options-grid" id="qz-options"></div>' +
            '</div>' +
            '<div class="panel-card feedback-card is-hidden" id="qz-feedback">' +
              '<div class="feedback-mascot"></div>' +
              '<div class="feedback-body">' +
                '<p class="feedback-title" id="qz-fb-title"></p>' +
                '<p class="feedback-detail" id="qz-fb-detail"></p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn-chunky btn-primary is-hidden" id="qz-next-btn">Siguiente pregunta →</button>' +
          '</div>' +
        '</div>';

      activeViewer = App.BodyViewer.create(container.querySelector('#qz-body-host'), {
        layer: deck[0].target.type,
        view: deck[0].target.preferredView,
        interactive: false,
        showHoverName: false,
        showLabels: false,
        allowLayerToggle: false,
        allowViewToggle: false,
        allowLabelsToggle: false
      });

      container.querySelector('#qz-5050').addEventListener('click', useFiftyFifty);
      container.querySelector('#qz-hint').addEventListener('click', showHint);
      container.querySelector('#qz-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        clearTimer();
        advanceQuiz();
      });

      if (keyHandler) document.removeEventListener('keydown', keyHandler);
      keyHandler = function (e) {
        if (!quiz) return;
        if (e.key >= '1' && e.key <= '4' && !quiz.locked) {
          var idx = parseInt(e.key, 10) - 1;
          var btns = container.querySelectorAll('.quiz-option-btn');
          if (btns[idx] && !btns[idx].disabled) {
            btns[idx].click();
          }
        } else if (e.key === 'Enter' && quiz.locked) {
          var nextBtn = container.querySelector('#qz-next-btn');
          if (nextBtn && !nextBtn.classList.contains('is-hidden')) {
            nextBtn.click();
          }
        }
      };
      document.addEventListener('keydown', keyHandler);

      renderQuestion();
    }

    function renderLives() {
      var el = container.querySelector('#qz-lives');
      if (!el) return;
      var hearts = '';
      for (var i = 0; i < 3; i++) {
        hearts += i < quiz.lives ? '❤️' : '🤍';
      }
      el.textContent = hearts;
    }

    function renderQuestion() {
      var q = quiz.deck[quiz.index];
      quiz.locked = false;
      quiz.fiftyUsedThisQ = false;

      container.querySelector('#qz-progress').textContent = (quiz.index + 1) + ' / ' + quiz.deck.length;
      container.querySelector('#qz-score').textContent = '⭐ ' + quiz.score;
      container.querySelector('#qz-streak').textContent = '🔥 ' + quiz.streak;
      container.querySelector('#qz-bar').style.width = Math.round((quiz.index / quiz.deck.length) * 100) + '%';
      renderLives();

      var btn50 = container.querySelector('#qz-5050');
      btn50.disabled = quiz.fiftyLeft <= 0;
      container.querySelector('#qz-5050-count').textContent = quiz.fiftyLeft;

      var kindBadge = container.querySelector('#qz-kind-badge');
      if (q.kind === 'visual') {
        kindBadge.innerHTML = '<span class="pill-tag pill-amber">👀 Pregunta Visual</span>';
      } else {
        kindBadge.innerHTML = '<span class="pill-tag pill-purple">🧠 Pregunta de Examen</span>';
      }

      container.querySelector('#qz-prompt').textContent = q.prompt;
      container.querySelector('#qz-hint-box').innerHTML = '';
      container.querySelector('#qz-feedback').classList.add('is-hidden');
      container.querySelector('#qz-next-btn').classList.add('is-hidden');

      activeViewer.setState(q.target.type, q.target.preferredView, true);
      activeViewer.clearHighlights();
      if (q.kind === 'visual') {
        activeViewer.highlightPart(q.target.id, 'is-target', true);
      }

      var optionsEl = container.querySelector('#qz-options');
      var letters = ['A', 'B', 'C', 'D'];
      optionsEl.innerHTML = q.options.map(function (opt, idx) {
        return (
          '<button type="button" class="quiz-option-btn" data-opt-id="' + opt.id + '">' +
            '<span class="opt-key">' + letters[idx] + '</span>' +
            '<span class="opt-text">' + escapeHtml(opt.name) + '</span>' +
          '</button>'
        );
      }).join('');

      optionsEl.querySelectorAll('.quiz-option-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleOptionPick(btn.getAttribute('data-opt-id'));
        });
      });
    }

    function useFiftyFifty() {
      if (quiz.locked || quiz.fiftyLeft <= 0 || quiz.fiftyUsedThisQ) return;
      var q = quiz.deck[quiz.index];
      quiz.fiftyLeft -= 1;
      quiz.fiftyUsedThisQ = true;
      App.Audio.playClick();

      container.querySelector('#qz-5050-count').textContent = quiz.fiftyLeft;
      container.querySelector('#qz-5050').disabled = true;

      var wrongBtns = Array.prototype.slice.call(container.querySelectorAll('.quiz-option-btn')).filter(function (b) {
        return b.getAttribute('data-opt-id') !== q.target.id;
      });
      App.Data.shuffle(wrongBtns).slice(0, 2).forEach(function (b) {
        b.disabled = true;
        b.classList.add('is-eliminated');
      });
    }

    function showHint() {
      if (quiz.locked) return;
      var q = quiz.deck[quiz.index];
      App.Audio.playClick();
      container.querySelector('#qz-hint-box').innerHTML =
        '<div class="hint-banner">💡 ' + escapeHtml(q.hint) + '</div>';
    }

    function handleOptionPick(pickedId) {
      if (quiz.locked) return;
      quiz.locked = true;
      var q = quiz.deck[quiz.index];
      var isCorrect = pickedId === q.target.id;

      container.querySelectorAll('.quiz-option-btn').forEach(function (btn) {
        var oid = btn.getAttribute('data-opt-id');
        btn.disabled = true;
        if (oid === q.target.id) btn.classList.add('is-correct');
        else if (oid === pickedId && !isCorrect) btn.classList.add('is-wrong');
      });

      var fb = container.querySelector('#qz-feedback');
      fb.classList.remove('is-hidden', 'tone-success', 'tone-error');

      // Mostrar en el cuerpo exactamente la respuesta correcta
      activeViewer.clearHighlights();
      activeViewer.revealAnswer(q.target.id, q.target.name);

      if (isCorrect) {
        quiz.score += 1;
        quiz.streak += 1;
        if (quiz.streak > quiz.bestStreak) quiz.bestStreak = quiz.streak;

        var res = App.Storage.recordAnswer(q.target.id, true, quiz.streak);
        ctx.onProgressUpdate(res.newlyUnlocked, res.leveledUp, res.newRank);

        if (quiz.streak >= 3) {
          App.Audio.playStreak(quiz.streak);
          ctx.confetti(24);
        } else {
          App.Audio.playCorrect();
        }

        fb.classList.add('tone-success');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('celebrate');
        container.querySelector('#qz-fb-title').textContent = App.Data.pickRandom(App.Data.PRAISE_CORRECT);
        container.querySelector('#qz-fb-detail').textContent = '💡 ' + q.target.trick;
      } else {
        App.Audio.playWrong();
        quiz.streak = 0;
        quiz.mistakes += 1;
        quiz.missedIds.push(q.target.id);
        if (!config.relaxMode) {
          quiz.lives = Math.max(0, quiz.lives - 1);
          renderLives();
        }
        var resFail = App.Storage.recordAnswer(q.target.id, false, 0);
        ctx.onProgressUpdate(resFail.newlyUnlocked, false);

        fb.classList.add('tone-error');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('oops');
        container.querySelector('#qz-fb-title').textContent = 'La respuesta correcta es: ' + q.target.name;
        container.querySelector('#qz-fb-detail').textContent = '💡 Truco: ' + q.target.trick;
      }

      container.querySelector('#qz-score').textContent = '⭐ ' + quiz.score;
      container.querySelector('#qz-streak').textContent = '🔥 ' + quiz.streak;

      var nextBtn = container.querySelector('#qz-next-btn');
      if (!config.relaxMode && quiz.lives <= 0) {
        nextBtn.textContent = 'Ver resultados →';
      } else if (quiz.index >= quiz.deck.length - 1) {
        nextBtn.textContent = 'Ver resultados finales →';
      } else {
        nextBtn.textContent = 'Siguiente pregunta →';
      }
      nextBtn.classList.remove('is-hidden');
    }

    function advanceQuiz() {
      if ((!config.relaxMode && quiz.lives <= 0) || quiz.index >= quiz.deck.length - 1) {
        finishQuiz();
      } else {
        quiz.index += 1;
        renderQuestion();
      }
    }

    function finishQuiz() {
      clearTimer();
      if (activeViewer) {
        activeViewer.destroy();
        activeViewer = null;
      }
      if (keyHandler) {
        document.removeEventListener('keydown', keyHandler);
        keyHandler = null;
      }

      var answeredTotal = quiz.index + 1;
      var bonus = quiz.mistakes === 0 ? 40 : 20;
      var complete = App.Storage.recordGameComplete({
        mode: 'quiz',
        score: quiz.score,
        total: quiz.deck.length,
        mistakes: quiz.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(70);

      var outOfLives = !config.relaxMode && quiz.lives <= 0;
      var acc = Math.round((quiz.score / Math.max(1, answeredTotal)) * 100);

      container.innerHTML = buildEndSummaryHtml({
        score: quiz.score,
        total: quiz.deck.length,
        missedIds: quiz.missedIds,
        title: outOfLives ? '¡Te quedaste sin vidas, pero has aprendido mucho!' : undefined,
        subtitle: outOfLives ? 'Repasa los fallos y vuelve a intentarlo, ¡seguro que lo superas!' : '¡Quiz anatómico completado!',
        metrics: [
          { value: quiz.score + '/' + quiz.deck.length, label: 'Aciertos' },
          { value: acc + '%', label: 'Precisión' },
          { value: '🔥 ' + quiz.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'Bonus quiz' }
        ]
      });

      var replayBtn = container.querySelector('[data-action="replay"]');
      var reviewBtn = container.querySelector('[data-action="review-missed"]');
      var homeBtn = container.querySelector('[data-action="home"]');

      if (replayBtn) replayBtn.addEventListener('click', function () { App.Audio.playClick(); renderSetup(); });
      if (reviewBtn) reviewBtn.addEventListener('click', function () { App.Audio.playClick(); ctx.navigate('review'); });
      if (homeBtn) homeBtn.addEventListener('click', function () { ctx.navigate('home'); });
    }

    renderSetup();

    return {
      cleanup: function () {
        clearTimer();
        if (activeViewer) activeViewer.destroy();
        if (keyHandler) document.removeEventListener('keydown', keyHandler);
        App.Audio.stopSpeech();
      }
    };
  }

  // ==========================================================================
  // MODO 4: CONTRARRELOJ 60 SEGUNDOS (¡Modo Turbo!)
  // ==========================================================================
  function startTimeAttack(container, ctx) {
    var category = 'all';
    var activeViewer = null;
    var tickInterval = null;
    var nextTimeout = null;
    var ta = null;

    function stopTimers() {
      if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
      if (nextTimeout) { clearTimeout(nextTimeout); nextTimeout = null; }
    }

    function renderSetup() {
      var best = App.Storage.getState().timeAttackBest || 0;
      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>⏱️ Contrarreloj 60s</h2>' +
            '<p>¡Acierta tantos como puedas! Cada 3 seguidos sumas +3 segundos</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup-card pop-in">' +
          '<div class="record-banner">🏆 Tu récord actual: <strong>' + best + ' aciertos</strong></div>' +
          '<div class="setup-section">' +
            '<label class="setup-label">Elige qué quieres encontrar a toda velocidad:</label>' +
            '<div class="choice-row" id="ta-cat-row">' +
              '<button type="button" class="choice-pill ' + (category === 'hueso' ? 'is-active' : '') + '" data-val="hueso">🦴 Huesos</button>' +
              '<button type="button" class="choice-pill ' + (category === 'musculo' ? 'is-active' : '') + '" data-val="musculo">💪 Músculos</button>' +
              '<button type="button" class="choice-pill ' + (category === 'all' ? 'is-active' : '') + '" data-val="all">🌈 Todo mezclado</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-coral btn-lg" id="btn-start-ta">⚡ ¡EMPEZAR 60 SEGUNDOS!</button>' +
        '</div>';

      container.querySelector('#ta-cat-row').addEventListener('click', function (e) {
        var pill = e.target.closest('.choice-pill');
        if (!pill) return;
        App.Audio.playClick();
        category = pill.getAttribute('data-val');
        container.querySelectorAll('#ta-cat-row .choice-pill').forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
      });

      container.querySelector('#btn-start-ta').addEventListener('click', function () {
        App.Audio.playClick();
        launchSprint();
      });
    }

    function launchSprint() {
      stopTimers();
      if (activeViewer) { activeViewer.destroy(); activeViewer = null; }

      var pool = App.Data.getFilteredItems(category);
      ta = {
        pool: pool,
        queue: App.Data.shuffle(pool),
        current: null,
        timeLeft: 60,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        missedIds: [],
        locked: false
      };

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Salir</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill hud-timer" id="ta-timer">⏱️ 60s</div>' +
            '<div class="hud-pill hud-score" id="ta-score">⭐ 0</div>' +
            '<div class="hud-pill hud-streak" id="ta-streak">🔥 0</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track timer-track"><div class="progress-bar-fill timer-fill" id="ta-bar" style="width:100%"></div></div>' +
        '<div class="two-col-layout game-layout">' +
          '<div class="panel-card body-panel" id="ta-body-host"></div>' +
          '<div class="game-side">' +
            '<div class="panel-card prompt-card ta-prompt-card">' +
              '<div class="prompt-eyebrow" id="ta-eyebrow">¡TOCA RÁPIDO!</div>' +
              '<h2 class="prompt-target-name" id="ta-target-name"></h2>' +
              '<div class="ta-combo-meter" id="ta-combo-meter">Racha para +3s: ○ ○ ○</div>' +
              '<div class="ta-flash-msg" id="ta-flash-msg"></div>' +
            '</div>' +
            '<button type="button" class="btn-mini btn-skip" id="ta-skip-btn">⏭️ Pasar (sin puntos)</button>' +
          '</div>' +
        '</div>';

      ta.current = nextItem();
      activeViewer = App.BodyViewer.create(container.querySelector('#ta-body-host'), {
        layer: ta.current.type,
        view: ta.current.preferredView,
        interactive: true,
        showHoverName: false,
        showLabels: false,
        allowLayerToggle: false,
        allowViewToggle: false,
        allowLabelsToggle: false,
        onSelect: handleClick
      });

      container.querySelector('#ta-skip-btn').addEventListener('click', function () {
        if (ta.locked) return;
        App.Audio.playClick();
        ta.streak = 0;
        ta.missedIds.push(ta.current.id);
        loadNextTarget();
      });

      showTarget();

      tickInterval = setInterval(function () {
        ta.timeLeft -= 1;
        updateTimerUi();
        if (ta.timeLeft <= 10 && ta.timeLeft > 0) {
          App.Audio.playTick();
        }
        if (ta.timeLeft <= 0) {
          finishSprint();
        }
      }, 1000);
    }

    function nextItem() {
      if (ta.queue.length === 0) {
        ta.queue = App.Data.shuffle(ta.pool);
      }
      var item = ta.queue.pop();
      if (ta.current && item.id === ta.current.id && ta.queue.length > 0) {
        ta.queue.unshift(item);
        item = ta.queue.pop();
      }
      return item;
    }

    function updateTimerUi() {
      var timerEl = container.querySelector('#ta-timer');
      var barEl = container.querySelector('#ta-bar');
      if (!timerEl || !barEl) return;
      timerEl.textContent = '⏱️ ' + Math.max(0, ta.timeLeft) + 's';
      timerEl.classList.toggle('is-urgent', ta.timeLeft <= 10);
      barEl.style.width = Math.min(100, Math.max(0, Math.round((ta.timeLeft / 60) * 100))) + '%';
      barEl.classList.toggle('is-urgent', ta.timeLeft <= 10);
    }

    function updateComboMeter() {
      var mod = ta.streak % 3;
      var dots = '';
      for (var i = 1; i <= 3; i++) {
        dots += i <= mod ? '● ' : '○ ';
      }
      var el = container.querySelector('#ta-combo-meter');
      if (el) el.textContent = 'Racha para +3s: ' + dots.trim();
    }

    function showTarget() {
      ta.locked = false;
      var cur = ta.current;
      container.querySelector('#ta-eyebrow').innerHTML = cur.type === 'hueso'
        ? '<span class="pill-tag pill-bone">🦴 HUESO</span>'
        : '<span class="pill-tag pill-muscle">💪 MÚSCULO</span>';
      container.querySelector('#ta-target-name').textContent = cur.name;
      container.querySelector('#ta-score').textContent = '⭐ ' + ta.score;
      container.querySelector('#ta-streak').textContent = '🔥 ' + ta.streak;
      updateComboMeter();

      activeViewer.setState(cur.type, cur.preferredView, false);
      activeViewer.clearHighlights();
      activeViewer.setInteractive(true);
    }

    function loadNextTarget() {
      ta.current = nextItem();
      showTarget();
    }

    function handleClick(clickedId) {
      if (ta.locked) return;
      ta.locked = true;
      var cur = ta.current;
      var flash = container.querySelector('#ta-flash-msg');

      if (clickedId === cur.id) {
        ta.score += 1;
        ta.streak += 1;
        if (ta.streak > ta.bestStreak) ta.bestStreak = ta.streak;

        var res = App.Storage.recordAnswer(cur.id, true, ta.streak);
        ctx.onProgressUpdate(res.newlyUnlocked, res.leveledUp, res.newRank);

        var bonusText = '¡Bien! +1';
        if (ta.streak % 3 === 0) {
          ta.timeLeft = Math.min(90, ta.timeLeft + 3);
          updateTimerUi();
          bonusText = '⚡ ¡RACHA x' + ta.streak + '! +3 segundos extra';
          App.Audio.playStreak(ta.streak);
          ctx.confetti(20);
        } else {
          App.Audio.playCorrect();
        }

        activeViewer.highlightPart(cur.id, 'is-correct', true);
        container.querySelector('#ta-score').textContent = '⭐ ' + ta.score;
        container.querySelector('#ta-streak').textContent = '🔥 ' + ta.streak;
        updateComboMeter();
        flash.innerHTML = '<span class="flash-ok">' + bonusText + '</span>';
        nextTimeout = setTimeout(loadNextTarget, 380);
      } else {
        App.Audio.playWrong();
        ta.streak = 0;
        ta.mistakes += 1;
        ta.missedIds.push(cur.id);
        App.Storage.recordAnswer(cur.id, false, 0);

        activeViewer.highlightPart(clickedId, 'is-wrong', false);
        activeViewer.revealAnswer(cur.id, cur.name);
        container.querySelector('#ta-streak').textContent = '🔥 0';
        updateComboMeter();
        flash.innerHTML = '<span class="flash-bad">Era: ' + escapeHtml(cur.name) + '</span>';
        nextTimeout = setTimeout(loadNextTarget, 780);
      }
    }

    function finishSprint() {
      stopTimers();
      if (activeViewer) { activeViewer.destroy(); activeViewer = null; }

      var prevBest = App.Storage.getState().timeAttackBest || 0;
      var isNewRecord = ta.score > prevBest && ta.score > 0;
      var bonus = Math.max(15, ta.score * 3);

      var complete = App.Storage.recordGameComplete({
        mode: 'timeattack',
        score: ta.score,
        total: ta.score + ta.mistakes,
        mistakes: ta.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(isNewRecord ? 100 : 55);

      var stars = ta.score >= 14 ? 3 : (ta.score >= 8 ? 2 : 1);
      container.innerHTML = buildEndSummaryHtml({
        score: ta.score,
        total: Math.max(1, ta.score + ta.mistakes),
        stars: stars,
        missedIds: ta.missedIds,
        title: isNewRecord ? '🏆 ¡NUEVO RÉCORD PERSONAL!' : '⏱️ ¡Tiempo cumplido!',
        subtitle: isNewRecord
          ? '¡Has batido tu propia marca en el modo Contrarreloj!'
          : '¡Gran velocidad! Practica otra vez para batir tu récord.',
        metrics: [
          { value: String(ta.score), label: 'Aciertos en 60s' },
          { value: '🏆 ' + Math.max(prevBest, ta.score), label: 'Mejor récord' },
          { value: '🔥 ' + ta.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'XP ganada' }
        ]
      });

      var replayBtn = container.querySelector('[data-action="replay"]');
      var reviewBtn = container.querySelector('[data-action="review-missed"]');
      var homeBtn = container.querySelector('[data-action="home"]');
      if (replayBtn) replayBtn.addEventListener('click', function () { App.Audio.playClick(); renderSetup(); });
      if (reviewBtn) reviewBtn.addEventListener('click', function () { App.Audio.playClick(); ctx.navigate('review'); });
      if (homeBtn) homeBtn.addEventListener('click', function () { ctx.navigate('home'); });
    }

    renderSetup();

    return {
      cleanup: function () {
        stopTimers();
        if (activeViewer) activeViewer.destroy();
        App.Audio.stopSpeech();
      }
    };
  }

  // ==========================================================================
  // MODO 5: CONECTA PAREJAS (Nombre ↔ Función / Pista)
  // ==========================================================================
  function startMatch(container, ctx) {
    var category = 'all';
    var pendingTimer = null;
    var matchState = null;

    function clearTimer() {
      if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
    }

    function renderSetup() {
      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>🧩 Conecta Parejas</h2>' +
            '<p>Une cada hueso o músculo con su pista o función correcta</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup-card pop-in">' +
          '<div class="setup-section">' +
            '<label class="setup-label">Elige las parejas que quieres practicar (2 rondas de 6):</label>' +
            '<div class="choice-row" id="mt-cat-row">' +
              '<button type="button" class="choice-pill ' + (category === 'hueso' ? 'is-active' : '') + '" data-val="hueso">🦴 Solo Huesos</button>' +
              '<button type="button" class="choice-pill ' + (category === 'musculo' ? 'is-active' : '') + '" data-val="musculo">💪 Solo Músculos</button>' +
              '<button type="button" class="choice-pill ' + (category === 'all' ? 'is-active' : '') + '" data-val="all">🌈 Todo mezclado</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-start-match">🧩 ¡Empezar Parejas!</button>' +
        '</div>';

      container.querySelector('#mt-cat-row').addEventListener('click', function (e) {
        var pill = e.target.closest('.choice-pill');
        if (!pill) return;
        App.Audio.playClick();
        category = pill.getAttribute('data-val');
        container.querySelectorAll('#mt-cat-row .choice-pill').forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
      });

      container.querySelector('#btn-start-match').addEventListener('click', function () {
        App.Audio.playClick();
        launchMatch();
      });
    }

    function launchMatch() {
      clearTimer();
      var pool = App.Data.shuffle(App.Data.getFilteredItems(category));
      matchState = {
        rounds: [pool.slice(0, 6), pool.slice(6, 12)],
        roundIdx: 0,
        matchedIds: [],
        selectedLeft: null,
        selectedRight: null,
        mistakes: 0,
        missedIds: [],
        streak: 0,
        locked: false
      };
      renderRound();
    }

    function renderRound() {
      var items = matchState.rounds[matchState.roundIdx];
      matchState.matchedIds = [];
      matchState.selectedLeft = null;
      matchState.selectedRight = null;
      matchState.locked = false;

      var leftCards = App.Data.shuffle(items);
      var rightCards = App.Data.shuffle(items);

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">Ronda ' + (matchState.roundIdx + 1) + ' / 2</div>' +
            '<div class="hud-pill hud-score" id="mt-matched">✅ 0 / 6</div>' +
            '<div class="hud-pill" id="mt-mistakes">❌ ' + matchState.mistakes + ' fallos</div>' +
          '</div>' +
        '</div>' +
        '<div class="match-instruction">Toca un <strong>nombre</strong> a la izquierda y su <strong>función o pista</strong> a la derecha</div>' +
        '<div class="match-board">' +
          '<div class="match-col" id="mt-left-col">' +
            '<div class="match-col-title">🏷️ Nombre</div>' +
            leftCards.map(function (it) {
              var icon = it.type === 'hueso' ? '🦴' : '💪';
              return (
                '<button type="button" class="match-card match-name-card" data-side="left" data-id="' + it.id + '">' +
                  '<span class="match-icon">' + icon + '</span>' +
                  '<span>' + escapeHtml(it.name) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="match-col" id="mt-right-col">' +
            '<div class="match-col-title">💡 Pista / Función</div>' +
            rightCards.map(function (it) {
              return (
                '<button type="button" class="match-card match-clue-card" data-side="right" data-id="' + it.id + '">' +
                  escapeHtml(it.shortClue) +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';

      container.querySelector('.match-board').addEventListener('click', onCardClick);
    }

    function onCardClick(e) {
      if (matchState.locked) return;
      var card = e.target.closest('.match-card');
      if (!card || card.classList.contains('is-matched')) return;

      var side = card.getAttribute('data-side');
      var id = card.getAttribute('data-id');
      App.Audio.playClick();

      if (side === 'left') {
        container.querySelectorAll('.match-card[data-side="left"]').forEach(function (c) { c.classList.remove('is-selected'); });
        card.classList.add('is-selected');
        matchState.selectedLeft = { id: id, el: card };
      } else {
        container.querySelectorAll('.match-card[data-side="right"]').forEach(function (c) { c.classList.remove('is-selected'); });
        card.classList.add('is-selected');
        matchState.selectedRight = { id: id, el: card };
      }

      if (matchState.selectedLeft && matchState.selectedRight) {
        checkPair();
      }
    }

    function checkPair() {
      matchState.locked = true;
      var L = matchState.selectedLeft;
      var R = matchState.selectedRight;

      if (L.id === R.id) {
        matchState.streak += 1;
        matchState.matchedIds.push(L.id);
        L.el.classList.remove('is-selected');
        R.el.classList.remove('is-selected');
        L.el.classList.add('is-matched');
        R.el.classList.add('is-matched');
        L.el.disabled = true;
        R.el.disabled = true;

        var res = App.Storage.recordAnswer(L.id, true, matchState.streak);
        ctx.onProgressUpdate(res.newlyUnlocked, res.leveledUp, res.newRank);
        App.Audio.playCorrect();

        container.querySelector('#mt-matched').textContent = '✅ ' + matchState.matchedIds.length + ' / 6';
        matchState.selectedLeft = null;
        matchState.selectedRight = null;
        matchState.locked = false;

        if (matchState.matchedIds.length === 6) {
          ctx.confetti(30);
          pendingTimer = setTimeout(function () {
            if (matchState.roundIdx < 1) {
              matchState.roundIdx += 1;
              renderRound();
            } else {
              finishMatch();
            }
          }, 750);
        }
      } else {
        App.Audio.playWrong();
        matchState.streak = 0;
        matchState.mistakes += 1;
        matchState.missedIds.push(L.id);
        App.Storage.recordAnswer(L.id, false, 0);

        L.el.classList.add('is-wrong');
        R.el.classList.add('is-wrong');
        container.querySelector('#mt-mistakes').textContent = '❌ ' + matchState.mistakes + ' fallos';

        pendingTimer = setTimeout(function () {
          L.el.classList.remove('is-wrong', 'is-selected');
          R.el.classList.remove('is-wrong', 'is-selected');
          matchState.selectedLeft = null;
          matchState.selectedRight = null;
          matchState.locked = false;
        }, 620);
      }
    }

    function finishMatch() {
      clearTimer();
      var bonus = matchState.mistakes === 0 ? 45 : 25;
      var complete = App.Storage.recordGameComplete({
        mode: 'match',
        score: 12,
        total: 12,
        mistakes: matchState.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(75);

      var stars = matchState.mistakes === 0 ? 3 : (matchState.mistakes <= 3 ? 2 : 1);
      container.innerHTML = buildEndSummaryHtml({
        score: 12,
        total: 12,
        stars: stars,
        missedIds: matchState.missedIds,
        title: matchState.mistakes === 0 ? '🧩 ¡Mente Maestra, 0 fallos!' : '🧩 ¡Todas las parejas conectadas!',
        subtitle: 'Has emparejado 12 huesos y músculos con sus funciones.',
        metrics: [
          { value: '12/12', label: 'Parejas unidas' },
          { value: String(matchState.mistakes), label: 'Fallos totales' },
          { value: '+' + bonus + ' XP', label: 'Bonus partida' }
        ]
      });

      var replayBtn = container.querySelector('[data-action="replay"]');
      var reviewBtn = container.querySelector('[data-action="review-missed"]');
      var homeBtn = container.querySelector('[data-action="home"]');
      if (replayBtn) replayBtn.addEventListener('click', function () { App.Audio.playClick(); renderSetup(); });
      if (reviewBtn) reviewBtn.addEventListener('click', function () { App.Audio.playClick(); ctx.navigate('review'); });
      if (homeBtn) homeBtn.addEventListener('click', function () { ctx.navigate('home'); });
    }

    renderSetup();

    return {
      cleanup: function () {
        clearTimer();
      }
    };
  }

  App.Modes = {
    atlas: startAtlas,
    detective: startDetective,
    quiz: startQuiz,
    timeattack: startTimeAttack,
    match: startMatch,
    review: function (container, ctx) {
      return startDetective(container, Object.assign({}, ctx, { smartReview: true }));
    }
  };
})(window.AnatomiaApp);
