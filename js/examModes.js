// ============================================================================
// ANATOMÍA PLAY - Modos Especiales de Examen (Págs. 40–43 del libro)
// 1. Consulta Médica (doctor)
// 2. Clasificador Express (classifier)
// 3. Teoría Express V/F + Huecos (theory)
// 4. Simulacro de Examen con Nota /10 + Flashcards del libro (mockexam)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffleOptionsWithCorrect(options, correctIndex) {
    var tagged = options.map(function (text, idx) {
      return { text: text, isCorrect: idx === correctIndex };
    });
    return App.Data.shuffle(tagged);
  }

  function buildExamSummaryHtml(opts) {
    var stars = opts.stars != null ? opts.stars : (opts.pct >= 90 ? 3 : (opts.pct >= 65 ? 2 : 1));
    var reviewHtml = '';
    if (opts.wrongReviews && opts.wrongReviews.length > 0) {
      reviewHtml =
        '<div class="exam-review-box">' +
          '<h4>📝 Repasa lo que has fallado para clavar el examen:</h4>' +
          opts.wrongReviews.map(function (w) {
            return (
              '<div class="exam-review-item">' +
                '<div class="exam-rev-q">' + escapeHtml(w.question) + '</div>' +
                '<div class="exam-rev-a">✅ <strong>Respuesta correcta:</strong> ' + escapeHtml(w.correct) + '</div>' +
                (w.explain ? '<div class="exam-rev-exp">💡 ' + escapeHtml(w.explain) + '</div>' : '') +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    return (
      '<div class="summary-card pop-in">' +
        '<div class="summary-mascot">' + App.SvgData.getMascotSvg(stars >= 2 ? 'celebrate' : 'happy') + '</div>' +
        (opts.gradeBadge ? '<div class="grade-badge-big">' + escapeHtml(opts.gradeBadge) + '</div>' : '') +
        '<div class="summary-stars">' +
          '<span class="big-star ' + (stars >= 1 ? 'lit' : '') + '">★</span>' +
          '<span class="big-star ' + (stars >= 2 ? 'lit' : '') + '">★</span>' +
          '<span class="big-star ' + (stars >= 3 ? 'lit' : '') + '">★</span>' +
        '</div>' +
        '<h2 class="summary-title">' + escapeHtml(opts.title) + '</h2>' +
        (opts.subtitle ? '<p class="summary-subtitle">' + escapeHtml(opts.subtitle) + '</p>' : '') +
        '<div class="summary-stats-grid">' +
          opts.metrics.map(function (m) {
            return '<div class="summary-stat"><span class="stat-val">' + escapeHtml(m.value) + '</span><span class="stat-lbl">' + escapeHtml(m.label) + '</span></div>';
          }).join('') +
        '</div>' +
        reviewHtml +
        '<div class="summary-actions">' +
          '<button type="button" class="btn-chunky btn-primary" data-action="replay">🔁 Repetir modo</button>' +
          '<button type="button" class="btn-chunky btn-ghost" data-action="home">🏠 Menú principal</button>' +
        '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // MODO EXAMEN 1: CONSULTA MÉDICA (Enfermedades y lesiones · Pág. 42)
  // ==========================================================================
  function startDoctor(container, ctx) {
    var st = null;
    var showCheatSheet = false;

    function renderIntro() {
      var conds = App.ExamData.MEDICAL_CONDITIONS;
      var tableHtml = showCheatSheet
        ? '<div class="cheat-grid">' +
            conds.map(function (c) {
              return (
                '<div class="cheat-item">' +
                  '<div class="cheat-head">' + c.icon + ' <strong>' + escapeHtml(c.name) + '</strong> <span class="pill-tag pill-neutral">' + escapeHtml(c.category) + '</span></div>' +
                  '<p>' + escapeHtml(c.definition) + '</p>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '';

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>🩺 Consulta Médica (Pág. 42)</h2>' +
            '<p>Lee los síntomas de cada paciente y diagnostica enfermedades del sistema nervioso y lesiones</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup-card pop-in">' +
          '<div class="doctor-intro-banner">' +
            '<span class="doc-emoji">👩‍⚕️</span>' +
            '<div>' +
              '<h3>¡8 pacientes te esperan en consulta!</h3>' +
              '<p>Practicarás <strong>Parkinson, Alzheimer, Meningitis, Ictus, Tetraplejia, Fractura, Esguince y Tendinitis</strong> exactamente como vienen en la página 42 de tu libro.</p>' +
            '</div>' +
          '</div>' +
          '<div class="setup-actions-stack">' +
            '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-start-doctor">🩺 ¡Abrir la consulta!</button>' +
            '<button type="button" class="btn-mini" id="btn-toggle-cheat">' +
              (showCheatSheet ? '🙈 Ocultar chuleta de Pág. 42' : '📋 Repasar primero el resumen de Pág. 42') +
            '</button>' +
          '</div>' +
          tableHtml +
        '</div>';

      container.querySelector('#btn-start-doctor').addEventListener('click', function () {
        App.Audio.playClick();
        launchConsultation();
      });
      container.querySelector('#btn-toggle-cheat').addEventListener('click', function () {
        App.Audio.playClick();
        showCheatSheet = !showCheatSheet;
        renderIntro();
      });
    }

    function launchConsultation() {
      var deck = App.Data.shuffle(App.ExamData.MEDICAL_CONDITIONS).map(function (cond) {
        var others = App.Data.shuffle(App.ExamData.MEDICAL_CONDITIONS.filter(function (c) {
          return c.id !== cond.id;
        })).slice(0, 3);
        return {
          cond: cond,
          caseText: App.Data.pickRandom(cond.cases),
          options: App.Data.shuffle(others.concat([cond]))
        };
      });

      st = {
        deck: deck,
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        wrongReviews: [],
        locked: false
      };
      renderCase();
    }

    function renderCase() {
      var item = st.deck[st.index];
      st.locked = false;
      var avatars = ['🧑‍🦱', '👵', '👦', '🏃‍♀️', '👴', '👧', '🎾', '🚴'];
      var avatar = avatars[st.index % avatars.length];

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">Paciente ' + (st.index + 1) + ' / ' + st.deck.length + '</div>' +
            '<div class="hud-pill hud-score" id="doc-hud-score">⭐ ' + st.score + '</div>' +
            '<div class="hud-pill hud-streak" id="doc-hud-streak">🔥 ' + st.streak + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + Math.round((st.index / st.deck.length) * 100) + '%"></div></div>' +
        '<div class="single-focus-wrap">' +
          '<div class="panel-card patient-card pop-in">' +
            '<div class="patient-top">' +
              '<span class="patient-avatar">' + avatar + '</span>' +
              '<div class="patient-meta">' +
                '<span class="pill-tag pill-purple">📋 Historial clínico · Pág. 42</span>' +
                '<button type="button" class="btn-mini btn-hint" id="doc-hint-btn">💡 Ver pista</button>' +
              '</div>' +
            '</div>' +
            '<p class="patient-case-text">«' + escapeHtml(item.caseText) + '»</p>' +
            '<div id="doc-hint-box"></div>' +
            '<div class="quiz-options-grid two-col-options" id="doc-options">' +
              item.options.map(function (opt) {
                return (
                  '<button type="button" class="quiz-option-btn doc-opt-btn" data-id="' + opt.id + '">' +
                    '<span class="doc-opt-icon">' + opt.icon + '</span>' +
                    '<span class="opt-text">' + escapeHtml(opt.name) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="panel-card feedback-card is-hidden" id="doc-feedback">' +
            '<div class="feedback-mascot"></div>' +
            '<div class="feedback-body">' +
              '<div id="doc-fb-badge"></div>' +
              '<p class="feedback-title" id="doc-fb-title"></p>' +
              '<p class="feedback-detail" id="doc-fb-detail"></p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary is-hidden" id="doc-next-btn">Siguiente paciente →</button>' +
        '</div>';

      container.querySelector('#doc-hint-btn').addEventListener('click', function () {
        if (st.locked) return;
        App.Audio.playClick();
        container.querySelector('#doc-hint-box').innerHTML =
          '<div class="hint-banner">💡 Pista: pertenece a <strong>' + escapeHtml(item.cond.system) + '</strong> (' + escapeHtml(item.cond.category) + ').</div>';
      });

      container.querySelectorAll('.doc-opt-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleDiagnosis(btn.getAttribute('data-id'));
        });
      });

      container.querySelector('#doc-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        st.index += 1;
        if (st.index >= st.deck.length) finishDoctor();
        else renderCase();
      });
    }

    function handleDiagnosis(pickedId) {
      if (st.locked) return;
      st.locked = true;
      var item = st.deck[st.index];
      var ok = pickedId === item.cond.id;

      container.querySelectorAll('.doc-opt-btn').forEach(function (btn) {
        var id = btn.getAttribute('data-id');
        btn.disabled = true;
        if (id === item.cond.id) btn.classList.add('is-correct');
        else if (id === pickedId && !ok) btn.classList.add('is-wrong');
      });

      var fb = container.querySelector('#doc-feedback');
      fb.classList.remove('is-hidden', 'tone-success', 'tone-error');

      if (ok) {
        st.score += 1;
        st.streak += 1;
        if (st.streak > st.bestStreak) st.bestStreak = st.streak;
        var clsSc = container.querySelector('#cls-hud-score');
        var clsSt = container.querySelector('#cls-hud-streak');
        if (clsSc) clsSc.textContent = '⭐ ' + st.score;
        if (clsSt) clsSt.textContent = '🔥 ' + st.streak;
        if (st.streak >= 3) {
          App.Audio.playStreak(st.streak);
          ctx.confetti(24);
        } else {
          App.Audio.playCorrect();
        }
        fb.classList.add('tone-success');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('celebrate');
        container.querySelector('#doc-fb-title').textContent = '¡Diagnóstico perfecto: ' + item.cond.name + '!';
      } else {
        App.Audio.playWrong();
        st.streak = 0;
        st.mistakes += 1;
        var clsStFail = container.querySelector('#cls-hud-streak');
        if (clsStFail) clsStFail.textContent = '🔥 0';
        st.wrongReviews.push({
          question: item.caseText,
          correct: item.cond.name + ' (' + item.cond.category + ')',
          explain: item.cond.trick
        });
        fb.classList.add('tone-error');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('oops');
        container.querySelector('#doc-fb-title').textContent = 'El diagnóstico correcto era: ' + item.cond.name;
      }

      container.querySelector('#doc-fb-badge').innerHTML =
        '<span class="pill-tag ' + (item.cond.system === 'Sistema nervioso' ? 'pill-purple' : 'pill-coral') + '">' +
          escapeHtml(item.cond.system + ' · ' + item.cond.category) +
        '</span>';
      container.querySelector('#doc-fb-detail').textContent = '💡 ' + item.cond.trick;

      var docSc = container.querySelector('#doc-hud-score');
      var docSt = container.querySelector('#doc-hud-streak');
      if (docSc) docSc.textContent = '⭐ ' + st.score;
      if (docSt) docSt.textContent = '🔥 ' + st.streak;

      var nextBtn = container.querySelector('#doc-next-btn');
      nextBtn.textContent = st.index >= st.deck.length - 1 ? 'Ver informe final →' : 'Siguiente paciente →';
      nextBtn.classList.remove('is-hidden');
    }

    function finishDoctor() {
      var pct = Math.round((st.score / st.deck.length) * 100);
      var bonus = st.mistakes === 0 ? 45 : 25;
      var complete = App.Storage.recordGameComplete({
        mode: 'doctor',
        score: st.score,
        total: st.deck.length,
        mistakes: st.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(70);

      container.innerHTML = buildExamSummaryHtml({
        pct: pct,
        title: st.mistakes === 0 ? '🩺 ¡Doctora de Guardia de 10!' : '🩺 ¡Consulta completada!',
        subtitle: 'Has repasado todas las enfermedades y lesiones de la página 42.',
        wrongReviews: st.wrongReviews,
        metrics: [
          { value: st.score + '/' + st.deck.length, label: 'Diagnósticos' },
          { value: pct + '%', label: 'Precisión' },
          { value: '🔥 ' + st.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'XP ganada' }
        ]
      });

      container.querySelector('[data-action="replay"]').addEventListener('click', function () { App.Audio.playClick(); renderIntro(); });
      container.querySelector('[data-action="home"]').addEventListener('click', function () { ctx.navigate('home'); });
    }

    renderIntro();
    return { cleanup: function () {} };
  }

  // ==========================================================================
  // MODO EXAMEN 2: CLASIFICADOR EXPRESS (4 Mazos de Págs. 40–43)
  // ==========================================================================
  function startClassifier(container, ctx) {
    var selectedDeckId = App.ExamData.CLASSIFIER_DECKS[0].id;
    var timer = null;
    var st = null;

    function clearT() {
      if (timer) { clearTimeout(timer); timer = null; }
    }

    function renderDeckPicker() {
      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>🗂️ Clasificador Express</h2>' +
            '<p>Coloca cada tarjeta del libro en su caja correcta</p>' +
          '</div>' +
        '</div>' +
        '<div class="deck-grid pop-in">' +
          App.ExamData.CLASSIFIER_DECKS.map(function (d) {
            return (
              '<button type="button" class="deck-card" data-deck-id="' + d.id + '">' +
                '<h3>' + escapeHtml(d.title) + '</h3>' +
                '<p>' + escapeHtml(d.subtitle) + '</p>' +
                '<div class="deck-meta">' +
                  '<span class="pill-tag pill-sky">' + d.cards.length + ' tarjetas</span>' +
                  '<span class="deck-go">Jugar →</span>' +
                '</div>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      container.querySelectorAll('.deck-card').forEach(function (card) {
        card.addEventListener('click', function () {
          App.Audio.playClick();
          selectedDeckId = card.getAttribute('data-deck-id');
          launchDeck(selectedDeckId);
        });
      });
    }

    function launchDeck(deckId) {
      clearT();
      var deck = App.ExamData.CLASSIFIER_DECKS.find(function (d) { return d.id === deckId; }) || App.ExamData.CLASSIFIER_DECKS[0];
      st = {
        deck: deck,
        cards: App.Data.shuffle(deck.cards),
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        wrongReviews: [],
        locked: false
      };
      renderCard();
    }

    function renderCard() {
      var card = st.cards[st.index];
      st.locked = false;

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">' + (st.index + 1) + ' / ' + st.cards.length + '</div>' +
            '<div class="hud-pill hud-score" id="cls-hud-score">⭐ ' + st.score + '</div>' +
            '<div class="hud-pill hud-streak" id="cls-hud-streak">🔥 ' + st.streak + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + Math.round((st.index / st.cards.length) * 100) + '%"></div></div>' +
        '<div class="single-focus-wrap">' +
          '<div class="panel-card sort-stage pop-in">' +
            '<div class="sort-deck-label">' + escapeHtml(st.deck.title) + '</div>' +
            '<div class="sort-card-pill">' + escapeHtml(card.text) + '</div>' +
            '<div class="sort-question">¿En qué caja va esta tarjeta?</div>' +
            '<div class="buckets-grid" id="cls-buckets">' +
              st.deck.buckets.map(function (b) {
                return (
                  '<button type="button" class="bucket-btn bucket-' + b.color + '" data-bucket="' + b.id + '">' +
                    '<span class="bucket-icon">' + b.icon + '</span>' +
                    '<span class="bucket-label">' + escapeHtml(b.label) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="panel-card feedback-card is-hidden" id="cls-feedback">' +
            '<div class="feedback-mascot"></div>' +
            '<div class="feedback-body">' +
              '<p class="feedback-title" id="cls-fb-title"></p>' +
              '<p class="feedback-detail" id="cls-fb-detail"></p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary is-hidden" id="cls-next-btn">Siguiente tarjeta →</button>' +
        '</div>';

      container.querySelectorAll('.bucket-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleBucketPick(btn.getAttribute('data-bucket'));
        });
      });

      container.querySelector('#cls-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        clearT();
        nextCard();
      });
    }

    function handleBucketPick(bucketId) {
      if (st.locked) return;
      st.locked = true;
      var card = st.cards[st.index];
      var ok = bucketId === card.answer;
      var rightBucket = st.deck.buckets.find(function (b) { return b.id === card.answer; });

      container.querySelectorAll('.bucket-btn').forEach(function (btn) {
        var id = btn.getAttribute('data-bucket');
        btn.disabled = true;
        if (id === card.answer) btn.classList.add('is-correct');
        else if (id === bucketId && !ok) btn.classList.add('is-wrong');
      });

      var fb = container.querySelector('#cls-feedback');
      fb.classList.remove('is-hidden', 'tone-success', 'tone-error');

      if (ok) {
        st.score += 1;
        st.streak += 1;
        if (st.streak > st.bestStreak) st.bestStreak = st.streak;
        var clsSc = container.querySelector('#cls-hud-score');
        var clsSt = container.querySelector('#cls-hud-streak');
        if (clsSc) clsSc.textContent = '⭐ ' + st.score;
        if (clsSt) clsSt.textContent = '🔥 ' + st.streak;
        if (st.streak >= 3) {
          App.Audio.playStreak(st.streak);
          ctx.confetti(20);
        } else {
          App.Audio.playCorrect();
        }
        fb.classList.add('tone-success');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('celebrate');
        container.querySelector('#cls-fb-title').textContent = '¡Exacto! Va en «' + rightBucket.label + '»';
        container.querySelector('#cls-fb-detail').textContent = card.explain;
        container.querySelector('#cls-next-btn').classList.remove('is-hidden');
        timer = setTimeout(nextCard, 1300);
      } else {
        App.Audio.playWrong();
        st.streak = 0;
        st.mistakes += 1;
        var clsStFail = container.querySelector('#cls-hud-streak');
        if (clsStFail) clsStFail.textContent = '🔥 0';
        st.wrongReviews.push({
          question: card.text,
          correct: rightBucket ? rightBucket.label : card.answer,
          explain: card.explain
        });
        fb.classList.add('tone-error');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('oops');
        container.querySelector('#cls-fb-title').textContent = 'Va en «' + rightBucket.label + '»';
        container.querySelector('#cls-fb-detail').textContent = card.explain;
        var nextBtn = container.querySelector('#cls-next-btn');
        nextBtn.textContent = st.index >= st.cards.length - 1 ? 'Ver resultados →' : 'Entendido, siguiente →';
        nextBtn.classList.remove('is-hidden');
      }
    }

    function nextCard() {
      st.index += 1;
      if (st.index >= st.cards.length) finishClassifier();
      else renderCard();
    }

    function finishClassifier() {
      clearT();
      var pct = Math.round((st.score / st.cards.length) * 100);
      var bonus = st.mistakes === 0 ? 40 : 20;
      var complete = App.Storage.recordGameComplete({
        mode: 'classifier',
        score: st.score,
        total: st.cards.length,
        mistakes: st.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(65);

      container.innerHTML = buildExamSummaryHtml({
        pct: pct,
        title: st.mistakes === 0 ? '🗂️ ¡Reina del Orden! 100%' : '🗂️ ¡Mazo clasificado!',
        subtitle: st.deck.title,
        wrongReviews: st.wrongReviews,
        metrics: [
          { value: st.score + '/' + st.cards.length, label: 'Aciertos' },
          { value: pct + '%', label: 'Precisión' },
          { value: '🔥 ' + st.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'XP ganada' }
        ]
      });

      container.querySelector('[data-action="replay"]').addEventListener('click', function () { App.Audio.playClick(); renderDeckPicker(); });
      container.querySelector('[data-action="home"]').addEventListener('click', function () { ctx.navigate('home'); });
    }

    renderDeckPicker();
    return { cleanup: function () { clearT(); } };
  }

  // ==========================================================================
  // MODO EXAMEN 3: TEORÍA EXPRESS (Verdadero / Falso + Completa el Hueco)
  // ==========================================================================
  function startTheory(container, ctx) {
    var st = null;

    function launchRound() {
      var tf = App.Data.shuffle(App.ExamData.THEORY_QUESTIONS.filter(function (q) { return q.kind === 'tf'; })).slice(0, 5);
      var cl = App.Data.shuffle(App.ExamData.THEORY_QUESTIONS.filter(function (q) { return q.kind === 'cloze'; })).slice(0, 5);
      var deck = App.Data.shuffle(tf.concat(cl));

      st = {
        deck: deck,
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        mistakes: 0,
        wrongReviews: [],
        locked: false
      };
      renderQuestion();
    }

    function renderQuestion() {
      var q = st.deck[st.index];
      st.locked = false;

      var answersHtml = '';
      if (q.kind === 'tf') {
        answersHtml =
          '<div class="tf-grid">' +
            '<button type="button" class="tf-btn tf-true" data-tf="true">✅ VERDADERO</button>' +
            '<button type="button" class="tf-btn tf-false" data-tf="false">❌ FALSO</button>' +
          '</div>';
      } else {
        var opts = shuffleOptionsWithCorrect(q.options, q.correctIndex);
        var letters = ['A', 'B', 'C', 'D'];
        answersHtml =
          '<div class="quiz-options-grid">' +
            opts.map(function (o, i) {
              return (
                '<button type="button" class="quiz-option-btn theory-opt" data-ok="' + (o.isCorrect ? '1' : '0') + '">' +
                  '<span class="opt-key">' + letters[i] + '</span>' +
                  '<span class="opt-text">' + escapeHtml(o.text) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>';
      }

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">' + (st.index + 1) + ' / ' + st.deck.length + '</div>' +
            '<div class="hud-pill hud-score" id="th-hud-score">⭐ ' + st.score + '</div>' +
            '<div class="hud-pill hud-streak" id="th-hud-streak">🔥 ' + st.streak + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + Math.round((st.index / st.deck.length) * 100) + '%"></div></div>' +
        '<div class="single-focus-wrap">' +
          '<div class="panel-card theory-card pop-in">' +
            '<div class="quiz-badges-row">' +
              '<span class="pill-tag ' + (q.kind === 'tf' ? 'pill-amber' : 'pill-sky') + '">' +
                (q.kind === 'tf' ? '⚡ Verdadero o Falso' : '✍️ Completa la frase') +
              '</span>' +
              '<span class="pill-tag pill-neutral">' + escapeHtml(q.topic) + '</span>' +
            '</div>' +
            '<h2 class="theory-statement">' + escapeHtml(q.kind === 'tf' ? q.statement : q.sentence) + '</h2>' +
            answersHtml +
          '</div>' +
          '<div class="panel-card feedback-card is-hidden" id="th-feedback">' +
            '<div class="feedback-mascot"></div>' +
            '<div class="feedback-body">' +
              '<p class="feedback-title" id="th-fb-title"></p>' +
              '<p class="feedback-detail" id="th-fb-detail"></p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-chunky btn-primary is-hidden" id="th-next-btn">Siguiente pregunta →</button>' +
        '</div>';

      if (q.kind === 'tf') {
        container.querySelectorAll('.tf-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var picked = btn.getAttribute('data-tf') === 'true';
            handleAnswer(picked === q.isTrue, btn, q.isTrue ? 'Verdadero' : 'Falso');
          });
        });
      } else {
        container.querySelectorAll('.theory-opt').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var isOk = btn.getAttribute('data-ok') === '1';
            handleAnswer(isOk, btn, q.options[q.correctIndex]);
          });
        });
      }

      container.querySelector('#th-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        st.index += 1;
        if (st.index >= st.deck.length) finishTheory();
        else renderQuestion();
      });
    }

    function handleAnswer(isCorrect, clickedBtn, correctLabel) {
      if (st.locked) return;
      st.locked = true;
      var q = st.deck[st.index];

      if (q.kind === 'tf') {
        container.querySelectorAll('.tf-btn').forEach(function (b) {
          b.disabled = true;
          var val = b.getAttribute('data-tf') === 'true';
          if (val === q.isTrue) b.classList.add('is-correct');
          else if (b === clickedBtn && !isCorrect) b.classList.add('is-wrong');
        });
      } else {
        container.querySelectorAll('.theory-opt').forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute('data-ok') === '1') b.classList.add('is-correct');
          else if (b === clickedBtn && !isCorrect) b.classList.add('is-wrong');
        });
      }

      var fb = container.querySelector('#th-feedback');
      fb.classList.remove('is-hidden', 'tone-success', 'tone-error');

      if (isCorrect) {
        st.score += 1;
        st.streak += 1;
        if (st.streak > st.bestStreak) st.bestStreak = st.streak;
        if (st.streak >= 3) {
          App.Audio.playStreak(st.streak);
          ctx.confetti(22);
        } else {
          App.Audio.playCorrect();
        }
        fb.classList.add('tone-success');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('celebrate');
        container.querySelector('#th-fb-title').textContent = App.Data.pickRandom(App.Data.PRAISE_CORRECT);
      } else {
        App.Audio.playWrong();
        st.streak = 0;
        st.mistakes += 1;
        var clsStFail = container.querySelector('#cls-hud-streak');
        if (clsStFail) clsStFail.textContent = '🔥 0';
        st.wrongReviews.push({
          question: q.kind === 'tf' ? q.statement : q.sentence,
          correct: correctLabel,
          explain: q.explain
        });
        fb.classList.add('tone-error');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('oops');
        container.querySelector('#th-fb-title').textContent = 'Respuesta correcta: ' + correctLabel;
      }

      var thSc = container.querySelector('#th-hud-score');
      var thSt = container.querySelector('#th-hud-streak');
      if (thSc) thSc.textContent = '⭐ ' + st.score;
      if (thSt) thSt.textContent = '🔥 ' + st.streak;

      container.querySelector('#th-fb-detail').textContent = q.explain;
      var nextBtn = container.querySelector('#th-next-btn');
      nextBtn.textContent = st.index >= st.deck.length - 1 ? 'Ver resultados →' : 'Siguiente pregunta →';
      nextBtn.classList.remove('is-hidden');
    }

    function finishTheory() {
      var pct = Math.round((st.score / st.deck.length) * 100);
      var bonus = st.score >= 8 ? 35 : 20;
      var complete = App.Storage.recordGameComplete({
        mode: 'theory',
        score: st.score,
        total: st.deck.length,
        mistakes: st.mistakes,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(65);

      container.innerHTML = buildExamSummaryHtml({
        pct: pct,
        title: st.score >= 8 ? '⚡ ¡Teoría dominada!' : '⚡ ¡Gran repaso de teoría!',
        subtitle: 'Has repasado lo subrayado de las páginas 40 a 43.',
        wrongReviews: st.wrongReviews,
        metrics: [
          { value: st.score + '/' + st.deck.length, label: 'Aciertos' },
          { value: pct + '%', label: 'Precisión' },
          { value: '🔥 ' + st.bestStreak, label: 'Mejor racha' },
          { value: '+' + bonus + ' XP', label: 'XP ganada' }
        ]
      });

      container.querySelector('[data-action="replay"]').addEventListener('click', function () { App.Audio.playClick(); launchRound(); });
      container.querySelector('[data-action="home"]').addEventListener('click', function () { ctx.navigate('home'); });
    }

    launchRound();
    return { cleanup: function () {} };
  }

  // ==========================================================================
  // MODO EXAMEN 4: SIMULACRO DE EXAMEN (Nota /10) + FLASHCARDS DEL LIBRO
  // ==========================================================================
  function startMockExam(container, ctx) {
    var activeViewer = null;
    var exam = null;
    var flashIdx = 0;
    var flashRevealed = false;
    var flashKnown = {};

    function destroyViewer() {
      if (activeViewer) {
        activeViewer.destroy();
        activeViewer = null;
      }
    }

    function renderHub() {
      destroyViewer();
      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Menú</button>' +
          '<div class="mode-title-group">' +
            '<h2>🎓 Simulacro de Examen (Págs. 40–43)</h2>' +
            '<p>Ponte a prueba con un examen completo con nota sobre 10 o repasa las preguntas del libro</p>' +
          '</div>' +
        '</div>' +
        '<div class="exam-choice-grid pop-in">' +
          '<div class="panel-card exam-option-card">' +
            '<div class="exam-opt-emoji">📝</div>' +
            '<h3>Simulacro Completo (12 preguntas)</h3>' +
            '<p>Combina <strong>4 preguntas visuales del cuerpo humano</strong> + <strong>8 preguntas de teoría, enfermedades, lesiones y hábitos saludables</strong>. Al terminar recibirás tu <strong>nota sobre 10</strong> y revisión de fallos.</p>' +
            '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-launch-mock">🚀 ¡Empezar Simulacro!</button>' +
          '</div>' +
          '<div class="panel-card exam-option-card">' +
            '<div class="exam-opt-emoji">📖</div>' +
            '<h3>Preguntas del Libro (Ejercicios 1–7)</h3>' +
            '<p>Tarjetas interactivas con las <strong>preguntas exactas de los cuadros verdes</strong> de las páginas 41, 42 y 43. Dilo en voz alta y comprueba la respuesta modelo de 10.</p>' +
            '<button type="button" class="btn-chunky btn-amber btn-lg" id="btn-launch-flash">📖 Repasar ejercicios del libro</button>' +
          '</div>' +
        '</div>';

      container.querySelector('#btn-launch-mock').addEventListener('click', function () {
        App.Audio.playClick();
        launchMockExam();
      });
      container.querySelector('#btn-launch-flash').addEventListener('click', function () {
        App.Audio.playClick();
        flashIdx = 0;
        flashRevealed = false;
        renderFlashcard();
      });
    }

    function buildVisualExamQuestions() {
      var bones = App.Data.shuffle(App.Data.getFilteredItems('hueso')).slice(0, 2);
      var muscles = App.Data.shuffle(App.Data.getFilteredItems('musculo')).slice(0, 2);
      return bones.concat(muscles).map(function (item) {
        var others = App.Data.shuffle(App.Data.ITEMS.filter(function (i) {
          return i.type === item.type && i.id !== item.id;
        })).slice(0, 3);
        var opts = App.Data.shuffle(others.concat([item]));
        return {
          kind: 'visual',
          topic: item.type === 'hueso' ? 'Anatomía · Esqueleto (Pág. 40)' : 'Anatomía · Musculatura (Pág. 41)',
          target: item,
          prompt: item.type === 'hueso'
            ? '¿Qué hueso está señalado en el dibujo?'
            : '¿Qué músculo está señalado en el dibujo?',
          options: opts.map(function (o) { return { text: o.name, isCorrect: o.id === item.id }; }),
          correctText: item.name,
          explain: item.trick
        };
      });
    }

    function launchMockExam() {
      var visuals = buildVisualExamQuestions();
      var mc = App.Data.shuffle(App.ExamData.EXAM_MC_BANK).slice(0, 8).map(function (q) {
        return {
          kind: 'mc',
          topic: q.topic,
          prompt: q.prompt,
          options: shuffleOptionsWithCorrect(q.options, q.correctIndex),
          correctText: q.options[q.correctIndex],
          explain: q.explain
        };
      });

      exam = {
        questions: App.Data.shuffle(visuals.concat(mc)),
        index: 0,
        score: 0,
        mistakes: 0,
        wrongReviews: [],
        locked: false
      };
      renderExamQuestion();
    }

    function renderExamQuestion() {
      destroyViewer();
      var q = exam.questions[exam.index];
      exam.locked = false;
      var letters = ['A', 'B', 'C', 'D'];

      var optionsMarkup =
        '<div class="quiz-options-grid">' +
          q.options.map(function (o, idx) {
            return (
              '<button type="button" class="quiz-option-btn mock-opt" data-ok="' + (o.isCorrect ? '1' : '0') + '">' +
                '<span class="opt-key">' + letters[idx] + '</span>' +
                '<span class="opt-text">' + escapeHtml(o.text) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      var bodyHtml = q.kind === 'visual'
        ? '<div class="two-col-layout game-layout">' +
            '<div class="panel-card body-panel" id="mock-body-host"></div>' +
            '<div class="game-side">' +
              '<div class="panel-card quiz-question-card">' +
                '<div class="quiz-badges-row"><span class="pill-tag pill-amber">' + escapeHtml(q.topic) + '</span></div>' +
                '<h2 class="quiz-prompt-text">' + escapeHtml(q.prompt) + '</h2>' +
                optionsMarkup +
              '</div>' +
              '<div class="panel-card feedback-card is-hidden" id="mock-feedback">' +
                '<div class="feedback-mascot"></div>' +
                '<div class="feedback-body">' +
                  '<p class="feedback-title" id="mock-fb-title"></p>' +
                  '<p class="feedback-detail" id="mock-fb-detail"></p>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn-chunky btn-primary is-hidden" id="mock-next-btn">Siguiente pregunta →</button>' +
            '</div>' +
          '</div>'
        : '<div class="single-focus-wrap">' +
            '<div class="panel-card quiz-question-card pop-in">' +
              '<div class="quiz-badges-row"><span class="pill-tag pill-purple">' + escapeHtml(q.topic) + '</span></div>' +
              '<h2 class="quiz-prompt-text">' + escapeHtml(q.prompt) + '</h2>' +
              optionsMarkup +
            '</div>' +
            '<div class="panel-card feedback-card is-hidden" id="mock-feedback">' +
              '<div class="feedback-mascot"></div>' +
              '<div class="feedback-body">' +
                '<p class="feedback-title" id="mock-fb-title"></p>' +
                '<p class="feedback-detail" id="mock-fb-detail"></p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn-chunky btn-primary is-hidden" id="mock-next-btn">Siguiente pregunta →</button>' +
          '</div>';

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" data-nav="home">← Salir</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">Examen · ' + (exam.index + 1) + ' / ' + exam.questions.length + '</div>' +
            '<div class="hud-pill hud-score" id="mock-hud-score">⭐ ' + exam.score + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + Math.round((exam.index / exam.questions.length) * 100) + '%"></div></div>' +
        bodyHtml;

      if (q.kind === 'visual') {
        activeViewer = App.BodyViewer.create(container.querySelector('#mock-body-host'), {
          layer: q.target.type,
          view: q.target.preferredView,
          interactive: false,
          showHoverName: false,
          showLabels: false,
          allowLayerToggle: false,
          allowViewToggle: false,
          allowLabelsToggle: false
        });
        activeViewer.highlightPart(q.target.id, 'is-target', true);
      }

      container.querySelectorAll('.mock-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleExamPick(btn);
        });
      });

      container.querySelector('#mock-next-btn').addEventListener('click', function () {
        App.Audio.playClick();
        exam.index += 1;
        if (exam.index >= exam.questions.length) finishMockExam();
        else renderExamQuestion();
      });
    }

    function handleExamPick(clickedBtn) {
      if (exam.locked) return;
      exam.locked = true;
      var q = exam.questions[exam.index];
      var ok = clickedBtn.getAttribute('data-ok') === '1';

      container.querySelectorAll('.mock-opt').forEach(function (btn) {
        btn.disabled = true;
        if (btn.getAttribute('data-ok') === '1') btn.classList.add('is-correct');
        else if (btn === clickedBtn && !ok) btn.classList.add('is-wrong');
      });

      if (q.kind === 'visual' && activeViewer) {
        activeViewer.clearHighlights();
        activeViewer.revealAnswer(q.target.id, q.target.name);
        App.Storage.recordAnswer(q.target.id, ok, ok ? 1 : 0);
      }

      var fb = container.querySelector('#mock-feedback');
      fb.classList.remove('is-hidden', 'tone-success', 'tone-error');

      if (ok) {
        exam.score += 1;
        App.Audio.playCorrect();
        fb.classList.add('tone-success');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('celebrate');
        container.querySelector('#mock-fb-title').textContent = '¡Correcto!';
      } else {
        App.Audio.playWrong();
        exam.mistakes += 1;
        exam.wrongReviews.push({
          question: q.prompt,
          correct: q.correctText,
          explain: q.explain
        });
        fb.classList.add('tone-error');
        fb.querySelector('.feedback-mascot').innerHTML = App.SvgData.getMascotSvg('oops');
        container.querySelector('#mock-fb-title').textContent = 'Correcta: ' + q.correctText;
      }

      var mockSc = container.querySelector('#mock-hud-score');
      if (mockSc) mockSc.textContent = '⭐ ' + exam.score;

      container.querySelector('#mock-fb-detail').textContent = '💡 ' + q.explain;
      var nextBtn = container.querySelector('#mock-next-btn');
      nextBtn.textContent = exam.index >= exam.questions.length - 1 ? '🎓 Ver mi nota final →' : 'Siguiente pregunta →';
      nextBtn.classList.remove('is-hidden');
    }

    function finishMockExam() {
      destroyViewer();
      var rawGrade = (exam.score / exam.questions.length) * 10;
      var gradeStr = rawGrade.toFixed(1).replace('.', ',');
      var pct = Math.round((exam.score / exam.questions.length) * 100);
      var label = rawGrade >= 9 ? '¡SOBRESALIENTE!' : (rawGrade >= 7 ? '¡NOTABLE!' : (rawGrade >= 5 ? '¡BIEN! Vas por buen camino' : '¡A repasar un poco más!'));
      var bonus = rawGrade >= 9 ? 50 : 25;

      var complete = App.Storage.recordGameComplete({
        mode: 'mockexam',
        score: exam.score,
        total: exam.questions.length,
        mistakes: exam.mistakes,
        grade: rawGrade,
        bonusXp: bonus
      });
      ctx.onProgressUpdate(complete.newlyUnlocked, complete.leveledUp, complete.newRank);
      App.Audio.playVictory();
      ctx.confetti(rawGrade >= 9 ? 95 : 55);

      container.innerHTML = buildExamSummaryHtml({
        pct: pct,
        stars: rawGrade >= 9 ? 3 : (rawGrade >= 6.5 ? 2 : 1),
        gradeBadge: 'Nota: ' + gradeStr + ' / 10',
        title: label,
        subtitle: rawGrade >= 9
          ? '¡Estás súper preparada para clavar tu examen de Naturales!'
          : 'Revisa los fallos de abajo y vuelve a intentarlo hasta sacar Sobresaliente.',
        wrongReviews: exam.wrongReviews,
        metrics: [
          { value: gradeStr + '/10', label: 'Nota final' },
          { value: exam.score + '/' + exam.questions.length, label: 'Aciertos' },
          { value: '+' + bonus + ' XP', label: 'XP ganada' }
        ]
      });

      container.querySelector('[data-action="replay"]').addEventListener('click', function () { App.Audio.playClick(); renderHub(); });
      container.querySelector('[data-action="home"]').addEventListener('click', function () { ctx.navigate('home'); });
    }

    function renderFlashcard() {
      var cards = App.ExamData.OPEN_EXAM_CARDS;
      var card = cards[flashIdx];
      var knownCount = Object.keys(flashKnown).filter(function (k) { return flashKnown[k]; }).length;

      container.innerHTML =
        '<div class="mode-header">' +
          '<button type="button" class="btn-back" id="btn-flash-back">← Volver</button>' +
          '<div class="hud-strip">' +
            '<div class="hud-pill">Ejercicio ' + (flashIdx + 1) + ' / ' + cards.length + '</div>' +
            '<div class="hud-pill hud-score">✅ ' + knownCount + ' sabidas</div>' +
          '</div>' +
        '</div>' +
        '<div class="single-focus-wrap">' +
          '<div class="panel-card flashcard-box pop-in">' +
            '<span class="pill-tag pill-emerald">' + escapeHtml(card.page) + '</span>' +
            '<h2 class="flash-q">' + escapeHtml(card.question) + '</h2>' +
            '<p class="flash-tip">Intenta responderlo en voz alta antes de destapar la solución.</p>' +
            (flashRevealed
              ? '<div class="flash-answer-box">' +
                  '<div class="flash-ans-label">🌟 Respuesta modelo de 10:</div>' +
                  '<p>' + escapeHtml(card.answer) + '</p>' +
                '</div>' +
                '<div class="flash-rate-row">' +
                  '<button type="button" class="btn-chunky btn-primary" id="btn-flash-know">✅ ¡Me la sé!</button>' +
                  '<button type="button" class="btn-chunky btn-amber" id="btn-flash-again">🔁 Repasar luego</button>' +
                '</div>'
              : '<button type="button" class="btn-chunky btn-primary btn-lg" id="btn-flash-reveal">👀 Ver respuesta modelo</button>') +
            '<div class="info-nav-row">' +
              '<button type="button" class="btn-mini" id="btn-flash-prev">← Anterior</button>' +
              '<span class="info-counter">' + (flashIdx + 1) + ' / ' + cards.length + '</span>' +
              '<button type="button" class="btn-mini" id="btn-flash-next">Siguiente →</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelector('#btn-flash-back').addEventListener('click', function () { App.Audio.playClick(); renderHub(); });
      var revBtn = container.querySelector('#btn-flash-reveal');
      if (revBtn) {
        revBtn.addEventListener('click', function () {
          App.Audio.playFlip();
          flashRevealed = true;
          renderFlashcard();
        });
      }
      var knowBtn = container.querySelector('#btn-flash-know');
      if (knowBtn) {
        knowBtn.addEventListener('click', function () {
          App.Audio.playCorrect();
          flashKnown[flashIdx] = true;
          flashIdx = (flashIdx + 1) % cards.length;
          flashRevealed = false;
          renderFlashcard();
        });
      }
      var againBtn = container.querySelector('#btn-flash-again');
      if (againBtn) {
        againBtn.addEventListener('click', function () {
          App.Audio.playClick();
          flashKnown[flashIdx] = false;
          flashIdx = (flashIdx + 1) % cards.length;
          flashRevealed = false;
          renderFlashcard();
        });
      }
      container.querySelector('#btn-flash-prev').addEventListener('click', function () {
        App.Audio.playClick();
        flashIdx = flashIdx <= 0 ? cards.length - 1 : flashIdx - 1;
        flashRevealed = false;
        renderFlashcard();
      });
      container.querySelector('#btn-flash-next').addEventListener('click', function () {
        App.Audio.playClick();
        flashIdx = (flashIdx + 1) % cards.length;
        flashRevealed = false;
        renderFlashcard();
      });
    }

    renderHub();
    return { cleanup: function () { destroyViewer(); } };
  }

  // Registrar los 4 nuevos modos en App.Modes
  App.Modes = App.Modes || {};
  App.Modes.doctor = startDoctor;
  App.Modes.classifier = startClassifier;
  App.Modes.theory = startTheory;
  App.Modes.mockexam = startMockExam;
})(window.AnatomiaApp);
