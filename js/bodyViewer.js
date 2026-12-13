// ============================================================================
// ANATOMÍA PLAY - Visor Interactivo del Cuerpo Humano (SVG reutilizable)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  function createBodyViewer(container, options) {
    var opts = Object.assign({
      layer: 'hueso',
      view: 'front',
      interactive: true,
      showHoverName: false,
      showLabels: false,
      allowLayerToggle: true,
      allowViewToggle: true,
      allowLabelsToggle: false,
      onSelect: null,
      onLayerChange: null,
      onViewChange: null
    }, options || {});

    var state = {
      layer: opts.layer,
      view: opts.view,
      interactive: opts.interactive,
      showHoverName: opts.showHoverName,
      showLabels: opts.showLabels,
      selectedId: null
    };

    var rootEl = document.createElement('div');
    rootEl.className = 'body-viewer';

    var toolbarHtml = '<div class="viewer-toolbar">';
    if (opts.allowLayerToggle) {
      toolbarHtml +=
        '<div class="segmented-control" role="group" aria-label="Elegir capa anatómica">' +
          '<button type="button" class="seg-btn" data-layer="hueso">🦴 Huesos</button>' +
          '<button type="button" class="seg-btn" data-layer="musculo">💪 Músculos</button>' +
        '</div>';
    } else {
      toolbarHtml += '<div class="viewer-layer-badge"></div>';
    }

    toolbarHtml += '<div class="viewer-right-tools">';
    if (opts.allowLabelsToggle) {
      toolbarHtml += '<button type="button" class="tool-chip btn-labels-toggle" aria-pressed="false">🏷️ Etiquetas</button>';
    }
    if (opts.allowViewToggle) {
      toolbarHtml += '<button type="button" class="tool-chip btn-flip-view">🔄 Girar</button>';
    }
    toolbarHtml += '</div></div>';

    rootEl.innerHTML =
      toolbarHtml +
      '<div class="viewer-stage">' +
        '<div class="view-orientation-pill">Vista Frontal</div>' +
        '<div class="viewer-tooltip" aria-hidden="true"></div>' +
        '<div class="viewer-svg-wrap"></div>' +
      '</div>';

    container.innerHTML = '';
    container.appendChild(rootEl);

    var svgWrap = rootEl.querySelector('.viewer-svg-wrap');
    var orientationPill = rootEl.querySelector('.view-orientation-pill');
    var tooltipEl = rootEl.querySelector('.viewer-tooltip');
    var layerBadge = rootEl.querySelector('.viewer-layer-badge');
    var flipBtn = rootEl.querySelector('.btn-flip-view');
    var labelsBtn = rootEl.querySelector('.btn-labels-toggle');

    function syncToolbar() {
      var layerBtns = rootEl.querySelectorAll('.seg-btn[data-layer]');
      layerBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-layer') === state.layer;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (layerBadge) {
        layerBadge.innerHTML = state.layer === 'hueso'
          ? '<span class="pill-tag pill-bone">🦴 Sistema Óseo</span>'
          : '<span class="pill-tag pill-muscle">💪 Sistema Muscular</span>';
      }

      if (orientationPill) {
        orientationPill.textContent = state.view === 'front' ? 'Vista Frontal' : 'Vista Trasera';
        orientationPill.classList.toggle('is-back', state.view === 'back');
      }

      if (flipBtn) {
        flipBtn.innerHTML = state.view === 'front' ? '🔄 Ver espalda' : '🔄 Ver frente';
      }

      if (labelsBtn) {
        labelsBtn.classList.toggle('is-active', state.showLabels);
        labelsBtn.setAttribute('aria-pressed', String(state.showLabels));
      }
    }

    function escapeXml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function renderStaticLabels(svg) {
      var stageEl = rootEl.querySelector('.viewer-stage');
      var overlay = svg.querySelector('.svg-overlay-layer');
      if (!overlay) return;
      var existing = overlay.querySelector('.atlas-labels-group');
      if (existing) existing.remove();

      if (!state.showLabels) {
        svg.setAttribute('viewBox', '0 0 420 720');
        svg.classList.remove('has-labels');
        if (stageEl) stageEl.classList.remove('has-labels');
        return;
      }

      svg.setAttribute('viewBox', '-154 0 728 720');
      svg.classList.add('has-labels');
      if (stageEl) stageEl.classList.add('has-labels');

      var layout = App.SvgData.getLabelLayout(state.layer, state.view);
      var markup = '<g class="atlas-labels-group">';

      function drawColumn(list, side) {
        list.forEach(function (entry) {
          var item = App.Data.getById(entry.id);
          if (!item) return;
          var anchor = item.anchor[state.view] || item.anchor.front || [210, entry.y];
          var ax = anchor[0];
          var ay = anchor[1];
          // Para la columna derecha, si la estructura es simétrica (izquierda), apuntar a su espejo derecho
          if (side === 'right' && ax < 200) {
            ax = 420 - ax;
          }

          var boxW = 152;
          var boxH = 29;
          var boxX = side === 'left' ? -149 : 417;
          var boxY = entry.y - boxH / 2;
          var lineStartX = side === 'left' ? (boxX + boxW) : boxX;
          var elbowX = side === 'left' ? (lineStartX + 12) : (lineStartX - 12);
          var textX = boxX + boxW / 2;
          var labelText = item.name.length > 24 ? item.name.slice(0, 23) + '…' : item.name;
          var isSelected = state.selectedId === item.id;
          var textCls = 'label-pill-text' + (labelText.length >= 20 ? ' is-compact' : '');

          markup +=
            '<g class="atlas-label-item' + (isSelected ? ' is-selected' : '') + '" data-label-id="' + item.id + '">' +
              '<polyline points="' + lineStartX + ',' + entry.y + ' ' + elbowX + ',' + entry.y + ' ' + ax + ',' + ay + '" class="label-leader"/>' +
              '<circle cx="' + ax + '" cy="' + ay + '" r="4" class="label-dot"/>' +
              '<rect x="' + boxX + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="14.5" class="label-pill-bg"/>' +
              '<text x="' + textX + '" y="' + (entry.y + 4.5) + '" text-anchor="middle" class="' + textCls + '">' + escapeXml(labelText) + '</text>' +
            '</g>';
        });
      }

      drawColumn(layout.left, 'left');
      drawColumn(layout.right, 'right');
      markup += '</g>';

      overlay.insertAdjacentHTML('beforeend', markup);
    }

    function renderSvg(animateFlip) {
      svgWrap.innerHTML = App.SvgData.getSvgMarkup(state.layer, state.view);
      var svg = svgWrap.querySelector('svg');
      if (!svg) return;

      svg.classList.toggle('is-interactive', state.interactive);
      svg.classList.toggle('layer-bone', state.layer === 'hueso');
      svg.classList.toggle('layer-muscle', state.layer === 'musculo');

      if (animateFlip) {
        svgWrap.classList.remove('flip-anim');
        void svgWrap.offsetWidth;
        svgWrap.classList.add('flip-anim');
      }

      // Establecer aria-labels accesibles en cada parte (solo cuando no es spoiler)
      var parts = svg.querySelectorAll('.anatomy-part');
      parts.forEach(function (part) {
        var id = part.getAttribute('data-id');
        var item = App.Data.getById(id);
        if (item) {
          part.setAttribute('aria-label', state.showHoverName ? item.name : 'Parte anatómica');
        }
      });

      renderStaticLabels(svg);
      syncToolbar();
    }

    function clearHighlights() {
      var svg = svgWrap.querySelector('svg');
      if (!svg) return;
      state.selectedId = null;
      svg.querySelectorAll('.anatomy-part').forEach(function (el) {
        el.classList.remove('is-selected', 'is-target', 'is-correct', 'is-wrong', 'is-dimmed');
      });
      var overlay = svg.querySelector('.svg-overlay-layer');
      if (overlay) {
        overlay.querySelectorAll('.beacon-group, .reveal-badge-group').forEach(function (n) {
          n.remove();
        });
      }
      svg.querySelectorAll('.atlas-label-item').forEach(function (el) {
        el.classList.remove('is-selected');
      });
    }

    function addBeacon(svg, x, y, tone) {
      var overlay = svg.querySelector('.svg-overlay-layer');
      if (!overlay) return;
      overlay.querySelectorAll('.beacon-group').forEach(function (n) { n.remove(); });
      var cls = 'beacon-group' + (tone ? ' beacon-' + tone : '');
      overlay.insertAdjacentHTML(
        'beforeend',
        '<g class="' + cls + '" pointer-events="none">' +
          '<circle cx="' + x + '" cy="' + y + '" r="10" class="beacon-pulse"/>' +
          '<circle cx="' + x + '" cy="' + y + '" r="6" class="beacon-core"/>' +
        '</g>'
      );
    }

    function highlightPart(itemId, className, showBeacon) {
      var svg = svgWrap.querySelector('svg');
      if (!svg) return;
      var target = svg.querySelector('.anatomy-part[data-id="' + itemId + '"]');
      if (target) {
        target.classList.add(className || 'is-selected');
      }
      if (className === 'is-selected') {
        state.selectedId = itemId;
        svg.querySelectorAll('.atlas-label-item').forEach(function (el) {
          el.classList.toggle('is-selected', el.getAttribute('data-label-id') === itemId);
        });
      }
      if (showBeacon) {
        var item = App.Data.getById(itemId);
        if (item) {
          var anchor = item.anchor[state.view] || item.anchor.front;
          if (anchor) {
            var tone = className === 'is-correct' ? 'correct' : (className === 'is-wrong' ? 'wrong' : 'target');
            addBeacon(svg, anchor[0], anchor[1], tone);
          }
        }
      }
    }

    function revealAnswer(itemId, customText) {
      var svg = svgWrap.querySelector('svg');
      if (!svg) return;
      var item = App.Data.getById(itemId);
      if (!item) return;

      highlightPart(itemId, 'is-correct', true);
      var overlay = svg.querySelector('.svg-overlay-layer');
      if (!overlay) return;
      overlay.querySelectorAll('.reveal-badge-group').forEach(function (n) { n.remove(); });

      var anchor = item.anchor[state.view] || item.anchor.front || [210, 300];
      var text = customText || item.name;
      var approxW = Math.min(240, Math.max(110, text.length * 8.4 + 28));
      var badgeH = 30;
      var bx = Math.max(12, Math.min(408 - approxW, anchor[0] - approxW / 2));
      var by = anchor[1] > 100 ? (anchor[1] - 50) : (anchor[1] + 24);

      overlay.insertAdjacentHTML(
        'beforeend',
        '<g class="reveal-badge-group" pointer-events="none">' +
          '<line x1="' + anchor[0] + '" y1="' + anchor[1] + '" x2="' + (bx + approxW / 2) + '" y2="' + (by + badgeH / 2) + '" class="reveal-line"/>' +
          '<rect x="' + bx + '" y="' + by + '" width="' + approxW + '" height="' + badgeH + '" rx="15" class="reveal-pill"/>' +
          '<text x="' + (bx + approxW / 2) + '" y="' + (by + 19.5) + '" text-anchor="middle" class="reveal-text">' + escapeXml(text) + '</text>' +
        '</g>'
      );
    }

    function showTooltip(text, clientX, clientY) {
      if (!state.showHoverName || !tooltipEl) return;
      var rect = rootEl.querySelector('.viewer-stage').getBoundingClientRect();
      tooltipEl.textContent = text;
      tooltipEl.classList.add('is-visible');
      var x = Math.max(16, Math.min(rect.width - 16, clientX - rect.left));
      var y = Math.max(24, clientY - rect.top - 16);
      tooltipEl.style.left = x + 'px';
      tooltipEl.style.top = y + 'px';
    }

    function hideTooltip() {
      if (tooltipEl) tooltipEl.classList.remove('is-visible');
    }

    // Delegación de eventos en el visor
    function onRootClick(e) {
      var layerBtn = e.target.closest('.seg-btn[data-layer]');
      if (layerBtn) {
        var nextLayer = layerBtn.getAttribute('data-layer');
        if (nextLayer !== state.layer) {
          App.Audio.playFlip();
          state.layer = nextLayer;
          state.selectedId = null;
          renderSvg(true);
          if (opts.onLayerChange) opts.onLayerChange(state.layer);
        }
        return;
      }

      if (e.target.closest('.btn-flip-view')) {
        App.Audio.playFlip();
        state.view = state.view === 'front' ? 'back' : 'front';
        renderSvg(true);
        if (opts.onViewChange) opts.onViewChange(state.view);
        return;
      }

      if (e.target.closest('.btn-labels-toggle')) {
        App.Audio.playClick();
        state.showLabels = !state.showLabels;
        var svg = svgWrap.querySelector('svg');
        if (svg) renderStaticLabels(svg);
        syncToolbar();
        return;
      }

      var labelNode = e.target.closest('.atlas-label-item');
      if (labelNode && state.interactive) {
        var labelId = labelNode.getAttribute('data-label-id');
        if (labelId && opts.onSelect) opts.onSelect(labelId);
        return;
      }

      var partNode = e.target.closest('.anatomy-part');
      if (partNode && state.interactive) {
        var partId = partNode.getAttribute('data-id');
        if (partId && opts.onSelect) opts.onSelect(partId);
      }
    }

    function onRootKeydown(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var partNode = e.target.closest('.anatomy-part');
      if (partNode && state.interactive) {
        e.preventDefault();
        var partId = partNode.getAttribute('data-id');
        if (partId && opts.onSelect) opts.onSelect(partId);
      }
    }

    function onPointerMove(e) {
      if (!state.showHoverName || !state.interactive) {
        hideTooltip();
        return;
      }
      var partNode = e.target.closest('.anatomy-part');
      if (partNode) {
        var id = partNode.getAttribute('data-id');
        var item = App.Data.getById(id);
        if (item) {
          showTooltip(item.name, e.clientX, e.clientY);
          return;
        }
      }
      hideTooltip();
    }

    function onPointerLeave() {
      hideTooltip();
    }

    rootEl.addEventListener('click', onRootClick);
    rootEl.addEventListener('keydown', onRootKeydown);
    svgWrap.addEventListener('mousemove', onPointerMove);
    svgWrap.addEventListener('mouseleave', onPointerLeave);

    renderSvg(false);

    return {
      setState: function (layer, view, animateFlip) {
        var changed = (layer && layer !== state.layer) || (view && view !== state.view);
        if (layer) state.layer = layer;
        if (view) state.view = view;
        if (changed) {
          renderSvg(Boolean(animateFlip));
        } else {
          syncToolbar();
        }
      },
      getLayer: function () { return state.layer; },
      getView: function () { return state.view; },
      setInteractive: function (val) {
        state.interactive = Boolean(val);
        var svg = svgWrap.querySelector('svg');
        if (svg) svg.classList.toggle('is-interactive', state.interactive);
      },
      clearHighlights: clearHighlights,
      highlightPart: highlightPart,
      revealAnswer: revealAnswer,
      destroy: function () {
        rootEl.removeEventListener('click', onRootClick);
        rootEl.removeEventListener('keydown', onRootKeydown);
        svgWrap.removeEventListener('mousemove', onPointerMove);
        svgWrap.removeEventListener('mouseleave', onPointerLeave);
      }
    };
  }

  App.BodyViewer = {
    create: createBodyViewer
  };
})(window.AnatomiaApp);
