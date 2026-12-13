// ============================================================================
// ANATOMÍA PLAY - Controlador Principal, Menú, Modales, Toasts y Confeti
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  var activeModeHandle = null;
  var currentRoute = 'home';
  var modalTab = 'achievements';
  var confirmResetArmed = false;

  // ==================== MOTOR DE CONFETI LIGERO ====================
  var confettiCanvas = null;
  var confettiCtx = null;
  var particles = [];
  var confettiRaf = null;
  var CONFETTI_COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#fb7185', '#34d399'];

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function launchConfetti(count) {
    if (!confettiCanvas || !confettiCtx) return;
    resizeConfetti();
    var amount = count || 45;
    for (var i = 0; i < amount; i++) {
      particles.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.25 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 11,
        vy: -5 - Math.random() * 8,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.28,
        life: 1
      });
    }
    if (!confettiRaf) {
      stepConfetti();
    }
  }

  function stepConfetti() {
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.011;

      if (p.life <= 0 || p.y > confettiCanvas.height + 24) {
        particles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.min(1, p.life * 1.4);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      confettiCtx.restore();
    }

    if (particles.length > 0) {
      confettiRaf = window.requestAnimationFrame(stepConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // ==================== TOASTS DE LOGROS Y NIVEL ====================
  function showToast(icon, title, subtitle, tone) {
    var stack = document.getElementById('toast-stack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast-item' + (tone ? ' toast-' + tone : '');
    el.innerHTML =
      '<div class="toast-icon">' + icon + '</div>' +
      '<div class="toast-text">' +
        '<div class="toast-title">' + escapeHtml(title) + '</div>' +
        '<div class="toast-sub">' + escapeHtml(subtitle) + '</div>' +
      '</div>';
    stack.appendChild(el);

    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 320);
    }, 3600);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function handleProgressUpdate(newlyUnlocked, leveledUp, newRank) {
    renderTopbarStats();

    if (leveledUp && newRank) {
      App.Audio.playLevelUp();
      launchConfetti(80);
      showToast(newRank.emoji, '¡Subiste al Nivel ' + newRank.level + '!', newRank.title, 'gold');
    }

    if (newlyUnlocked && newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(function (achId) {
        var ach = App.Data.ACHIEVEMENTS.find(function (a) { return a.id === achId; });
        if (ach) {
          showToast(ach.icon, '¡Medalla desbloqueada!', ach.title, 'emerald');
        }
      });
    }
  }

  // ==================== BARRA SUPERIOR ====================
  function renderTopbarStats() {
    var host = document.getElementById('topbar-stats');
    var soundBtn = document.getElementById('btn-toggle-sound');
    if (!host) return;

    var st = App.Storage.getState();
    var rankInfo = App.Data.getRankForXp(st.xp);
    var stats = App.Storage.getMasteryStats();

    host.innerHTML =
      '<div class="top-stat-pill" title="Tu rango actual y experiencia">' +
        '<span class="rank-emoji">' + rankInfo.current.emoji + '</span>' +
        '<div class="rank-mini">' +
          '<span class="rank-label">Nv.' + rankInfo.current.level + ' · ' + st.xp + ' XP</span>' +
          '<div class="mini-xp-track"><div class="mini-xp-fill" style="width:' + rankInfo.progress + '%"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="top-stat-pill hide-sm" title="Huesos y músculos practicados">' +
        '<span>⭐ ' + stats.started + '/' + stats.total + '</span>' +
      '</div>';

    if (soundBtn) {
      soundBtn.textContent = st.soundEnabled ? '🔊' : '🔇';
      soundBtn.classList.toggle('is-muted', !st.soundEnabled);
    }
  }

  // ==================== PANTALLA DE INICIO (HUB) ====================
  function renderHome(container) {
    var st = App.Storage.getState();
    var rankInfo = App.Data.getRankForXp(st.xp);
    var stats = App.Storage.getMasteryStats();
    var greetingName = st.playerName ? st.playerName : 'Exploradora';
    var bonesPct = Math.round((stats.bonesStarted / stats.bonesTotal) * 100);
    var musclesPct = Math.round((stats.musclesStarted / stats.musclesTotal) * 100);

    var reviewBadge = stats.reviewCount > 0
      ? '<span class="mode-badge badge-urgent">' + stats.reviewCount + ' por reforzar</span>'
      : '<span class="mode-badge badge-emerald">¡Al día!</span>';

    container.innerHTML =
      '<section class="hero-card pop-in">' +
        '<div class="hero-left">' +
          '<div class="hero-mascot">' + App.SvgData.getMascotSvg('celebrate') + '</div>' +
          '<div class="hero-copy">' +
            '<div class="hero-rank-chip">' + rankInfo.current.emoji + ' Nivel ' + rankInfo.current.level + ' · ' + escapeHtml(rankInfo.current.title) + '</div>' +
            '<h1 class="hero-title">¡Hola, ' + escapeHtml(greetingName) + '! <button type="button" class="btn-edit-name" id="btn-hero-profile" title="Cambiar nombre">✏️</button></h1>' +
            '<p class="hero-desc">Elige un juego y domina todos los huesos y músculos del cuerpo para sacar un 10 en Naturales.</p>' +
          '</div>' +
        '</div>' +
        '<div class="hero-progress-box">' +
          '<div class="hero-prog-row">' +
            '<span>🦴 Huesos (' + stats.bonesStarted + '/' + stats.bonesTotal + ')</span>' +
            '<strong>' + bonesPct + '%</strong>' +
          '</div>' +
          '<div class="hero-bar-track"><div class="hero-bar-fill fill-bone" style="width:' + bonesPct + '%"></div></div>' +
          '<div class="hero-prog-row">' +
            '<span>💪 Músculos (' + stats.musclesStarted + '/' + stats.musclesTotal + ')</span>' +
            '<strong>' + musclesPct + '%</strong>' +
          '</div>' +
          '<div class="hero-bar-track"><div class="hero-bar-fill fill-muscle" style="width:' + musclesPct + '%"></div></div>' +
          '<div class="hero-xp-foot">' +
            (rankInfo.next
              ? 'Faltan <strong>' + (rankInfo.next.minXp - st.xp) + ' XP</strong> para «' + escapeHtml(rankInfo.next.title) + '»'
              : '👑 ¡Has alcanzado el rango máximo!') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="modes-section exam-section">' +
        '<div class="section-heading">' +
          '<h2>📚 Especial Examen (Págs. 40–43 de tu libro)</h2>' +
          '<span class="section-tip">Esqueleto · Musculatura · Enfermedades · Lesiones · Hábitos</span>' +
        '</div>' +

        '<div class="modes-grid modes-grid-4">' +
          '<button type="button" class="mode-card theme-coral" data-mode="doctor">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🩺</span>' +
              '<span class="mode-badge badge-coral">Pág. 42</span>' +
            '</div>' +
            '<h3>Consulta Médica</h3>' +
            '<p>Diagnostica 8 pacientes con Parkinson, Alzheimer, Meningitis, Ictus, Tetraplejia, Fractura, Esguince y Tendinitis.</p>' +
            '<span class="mode-cta">Abrir consulta →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-amber" data-mode="classifier">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🗂️</span>' +
              '<span class="mode-badge badge-amber">4 mazos</span>' +
            '</div>' +
            '<h3>Clasificador Express</h3>' +
            '<p>Ordena tipos de huesos, tabla de músculos (largos, cortos, anchos, planos), enfermedades y hábitos saludables.</p>' +
            '<span class="mode-cta">Clasificar tarjetas →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-sky" data-mode="theory">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">⚡</span>' +
              '<span class="mode-badge badge-sky">V/F y Huecos</span>' +
            '</div>' +
            '<h3>Teoría Express</h3>' +
            '<p>Repasa todo lo subrayado: 206 huesos, +600 músculos, articulaciones, cartílagos, tendones y empatía.</p>' +
            '<span class="mode-cta">Repasar teoría →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-purple" data-mode="mockexam">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🎓</span>' +
              '<span class="mode-badge badge-purple">' + (st.bestExamGrade ? ('Mejor: ' + String(st.bestExamGrade).replace('.', ',') + '/10') : 'Nota /10') + '</span>' +
            '</div>' +
            '<h3>Simulacro de Examen</h3>' +
            '<p>Examen completo de 12 preguntas con nota sobre 10 + tarjetas de las preguntas de desarrollo del libro (Ej. 1–7).</p>' +
            '<span class="mode-cta">¡A por el 10! →</span>' +
          '</button>' +
        '</div>' +
      '</section>' +

      '<section class="modes-section">' +
        '<div class="section-heading">' +
          '<h2>🦴 Cuerpo Humano: Huesos y Músculos (Págs. 40–41)</h2>' +
          '<span class="section-tip">' + stats.total + ' huesos y músculos · Frente y espalda</span>' +
        '</div>' +

        '<div class="modes-grid">' +
          '<button type="button" class="mode-card theme-sky" data-mode="atlas">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🗺️</span>' +
              '<span class="mode-badge badge-sky">' + st.exploredIds.length + '/' + stats.total + ' vistos</span>' +
            '</div>' +
            '<h3>Atlas Interactivo</h3>' +
            '<p>Explora el cuerpo por delante y por detrás, escucha cómo se pronuncian y descubre trucos para memorizarlos.</p>' +
            '<span class="mode-cta">Explorar cuerpo →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-emerald" data-mode="detective">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🔎</span>' +
              '<span class="mode-badge badge-emerald">¡Señala y gana!</span>' +
            '</div>' +
            '<h3>Detective del Cuerpo</h3>' +
            '<p>Te damos un hueso o músculo y tú lo buscas directamente en el dibujo. Incluye modo Normal y modo Experta.</p>' +
            '<span class="mode-cta">Jugar a Detective →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-purple" data-mode="quiz">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">❓</span>' +
              '<span class="mode-badge badge-purple">Con comodín 50/50</span>' +
            '</div>' +
            '<h3>Quiz del Cuerpo</h3>' +
            '<p>Adivina qué estructura brilla y responde preguntas típicas de examen con 3 vidas o en modo Relax.</p>' +
            '<span class="mode-cta">Hacer Quiz →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-coral" data-mode="timeattack">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">⏱️</span>' +
              '<span class="mode-badge badge-coral">Récord: ' + (st.timeAttackBest || 0) + '</span>' +
            '</div>' +
            '<h3>Contrarreloj 60s</h3>' +
            '<p>¡Modo Turbo! Acierta todos los que puedas antes de que acabe el reloj. Cada 3 seguidos sumas +3 segundos.</p>' +
            '<span class="mode-cta">¡A por el récord! →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-amber" data-mode="match">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🧩</span>' +
              '<span class="mode-badge badge-amber">12 parejas</span>' +
            '</div>' +
            '<h3>Conecta Parejas</h3>' +
            '<p>Relaciona cada hueso o músculo con su pista o función. Perfecto para repasar rápido antes de un examen.</p>' +
            '<span class="mode-cta">Unir parejas →</span>' +
          '</button>' +

          '<button type="button" class="mode-card theme-indigo" data-mode="review">' +
            '<div class="mode-card-top">' +
              '<span class="mode-icon">🎯</span>' +
              reviewBadge +
            '</div>' +
            '<h3>Mis Difíciles</h3>' +
            '<p>Entrenamiento inteligente centrado en los huesos y músculos que más te cuestan o aún no dominas.</p>' +
            '<span class="mode-cta">Repaso inteligente →</span>' +
          '</button>' +
        '</div>' +
      '</section>';

    container.querySelectorAll('.mode-card[data-mode]').forEach(function (card) {
      card.addEventListener('click', function () {
        App.Audio.playClick();
        navigate(card.getAttribute('data-mode'));
      });
    });

    var editBtn = container.querySelector('#btn-hero-profile');
    if (editBtn) {
      editBtn.addEventListener('click', function () {
        App.Audio.playClick();
        openProgressModal('profile');
      });
    }
  }

  // ==================== NAVEGACIÓN ====================
  function navigate(route, extraOpts) {
    if (activeModeHandle && typeof activeModeHandle.cleanup === 'function') {
      activeModeHandle.cleanup();
      activeModeHandle = null;
    }

    currentRoute = route || 'home';
    var root = document.getElementById('app-root');
    if (!root) return;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentRoute === 'home') {
      renderHome(root);
      renderTopbarStats();
      return;
    }

    var modeFn = App.Modes[currentRoute];
    if (typeof modeFn === 'function') {
      activeModeHandle = modeFn(root, Object.assign({
        navigate: navigate,
        confetti: launchConfetti,
        onProgressUpdate: handleProgressUpdate
      }, extraOpts || {}));
    } else {
      renderHome(root);
    }
  }

  // ==================== MODAL DE LOGROS, COLECCIÓN Y PERFIL ====================
  function openProgressModal(tab) {
    modalTab = tab || 'achievements';
    confirmResetArmed = false;
    var modal = document.getElementById('progress-modal');
    if (!modal) return;
    modal.classList.remove('is-hidden');
    renderModalContent();
  }

  function closeProgressModal() {
    var modal = document.getElementById('progress-modal');
    if (modal) modal.classList.add('is-hidden');
    confirmResetArmed = false;
  }

  function renderModalContent() {
    var modal = document.getElementById('progress-modal');
    var body = document.getElementById('modal-body');
    if (!modal || !body) return;

    modal.querySelectorAll('.modal-tab').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-tab') === modalTab);
    });

    var st = App.Storage.getState();

    if (modalTab === 'achievements') {
      var unlockedCount = st.achievements.length;
      body.innerHTML =
        '<div class="modal-summary-line">Has conseguido <strong>' + unlockedCount + ' de ' + App.Data.ACHIEVEMENTS.length + '</strong> medallas</div>' +
        '<div class="achievements-grid">' +
          App.Data.ACHIEVEMENTS.map(function (ach) {
            var got = st.achievements.indexOf(ach.id) !== -1;
            return (
              '<div class="ach-card ' + (got ? 'is-unlocked' : 'is-locked') + '">' +
                '<div class="ach-icon">' + (got ? ach.icon : '🔒') + '</div>' +
                '<div class="ach-info">' +
                  '<div class="ach-title">' + escapeHtml(ach.title) + '</div>' +
                  '<div class="ach-desc">' + escapeHtml(ach.desc) + '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>';
    } else if (modalTab === 'collection') {
      var bones = App.Data.ITEMS.filter(function (i) { return i.type === 'hueso'; });
      var muscles = App.Data.ITEMS.filter(function (i) { return i.type === 'musculo'; });

      function renderGroup(title, list) {
        return (
          '<h3 class="col-group-title">' + title + '</h3>' +
          '<div class="collection-grid">' +
            list.map(function (item) {
              var m = App.Storage.getItemMastery(item.id);
              var starsHtml = '';
              for (var s = 1; s <= 3; s++) {
                starsHtml += '<span class="star-icon ' + (s <= m.stars ? 'is-lit' : '') + '">★</span>';
              }
              return (
                '<div class="col-item ' + (m.stars === 3 ? 'is-mastered' : '') + '">' +
                  '<span class="col-name">' + escapeHtml(item.name) + '</span>' +
                  '<span class="stars-inline">' + starsHtml + '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        );
      }

      body.innerHTML =
        '<div class="modal-summary-line">Consigue 3 estrellas acertando varias veces cada hueso y músculo.</div>' +
        renderGroup('🦴 Huesos (' + bones.length + ')', bones) +
        renderGroup('💪 Músculos (' + muscles.length + ')', muscles);
    } else {
      var rankInfo = App.Data.getRankForXp(st.xp);
      body.innerHTML =
        '<div class="profile-panel">' +
          '<div class="profile-rank-box">' +
            '<span class="profile-big-emoji">' + rankInfo.current.emoji + '</span>' +
            '<div>' +
              '<div class="profile-rank-name">' + escapeHtml(rankInfo.current.title) + '</div>' +
              '<div class="profile-rank-stats">Nivel ' + rankInfo.current.level + ' · ' + st.xp + ' XP · ' + st.gamesPlayed + ' partidas · Mejor racha 🔥 ' + st.bestStreak + '</div>' +
            '</div>' +
          '</div>' +
          '<form class="name-form" id="profile-name-form">' +
            '<label for="input-player-name">Tu nombre (para saludarte en el menú):</label>' +
            '<div class="name-input-row">' +
              '<input type="text" id="input-player-name" maxlength="24" placeholder="Ej: Lucía, Sofía, Marta..." value="' + escapeHtml(st.playerName) + '">' +
              '<button type="submit" class="btn-chunky btn-primary">Guardar</button>' +
            '</div>' +
          '</form>' +
          '<div class="danger-zone">' +
            '<p>¿Quieres empezar de cero? Esto borrará tus estrellas, medallas y XP guardadas.</p>' +
            '<button type="button" class="btn-mini btn-danger" id="btn-reset-progress">' +
              (confirmResetArmed ? '⚠️ Pulsa otra vez para confirmar reinicio' : '🗑️ Reiniciar todo mi progreso') +
            '</button>' +
          '</div>' +
        '</div>';

      var form = body.querySelector('#profile-name-form');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = body.querySelector('#input-player-name');
        App.Storage.setPlayerName(input ? input.value : '');
        App.Audio.playCorrect();
        renderTopbarStats();
        if (currentRoute === 'home') renderHome(document.getElementById('app-root'));
        showToast('✨', '¡Nombre guardado!', 'Hola, ' + (App.Storage.getState().playerName || 'Exploradora'), 'emerald');
      });

      var resetBtn = body.querySelector('#btn-reset-progress');
      resetBtn.addEventListener('click', function () {
        if (!confirmResetArmed) {
          confirmResetArmed = true;
          App.Audio.playClick();
          renderModalContent();
        } else {
          App.Storage.resetAll();
          confirmResetArmed = false;
          App.Audio.playFlip();
          renderTopbarStats();
          closeProgressModal();
          navigate('home');
          showToast('🔄', 'Progreso reiniciado', '¡Lista para una nueva aventura!', 'gold');
        }
      });
    }
  }

  // ==================== INICIALIZACIÓN ====================
  function init() {
    App.Storage.load();

    confettiCanvas = document.getElementById('confetti-canvas');
    if (confettiCanvas) {
      confettiCtx = confettiCanvas.getContext('2d');
      resizeConfetti();
      window.addEventListener('resize', resizeConfetti);
    }

    document.getElementById('btn-brand-home').addEventListener('click', function () {
      App.Audio.playClick();
      navigate('home');
    });

    document.getElementById('btn-open-progress').addEventListener('click', function () {
      App.Audio.playClick();
      openProgressModal('achievements');
    });

    document.getElementById('btn-toggle-sound').addEventListener('click', function () {
      var enabled = App.Storage.toggleSound();
      renderTopbarStats();
      if (enabled) App.Audio.playClick();
    });

    document.getElementById('btn-close-modal').addEventListener('click', function () {
      App.Audio.playClick();
      closeProgressModal();
    });

    document.getElementById('progress-modal').addEventListener('click', function (e) {
      if (e.target.id === 'progress-modal') {
        closeProgressModal();
        return;
      }
      var tabBtn = e.target.closest('.modal-tab');
      if (tabBtn) {
        App.Audio.playClick();
        modalTab = tabBtn.getAttribute('data-tab');
        confirmResetArmed = false;
        renderModalContent();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var modal = document.getElementById('progress-modal');
        if (modal && !modal.classList.contains('is-hidden')) {
          closeProgressModal();
        }
      }
    });

    // Delegación para botones [data-nav="home"] dentro de cualquier modo
    document.getElementById('app-root').addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        App.Audio.playClick();
        navigate(navBtn.getAttribute('data-nav'));
      }
    });

    renderTopbarStats();
    navigate('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.AnatomiaApp);
