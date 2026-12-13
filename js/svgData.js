// ============================================================================
// ANATOMÍA PLAY - Ilustraciones SVG Anatómicas Interactivas (4 vistas)
// Sistema unificado: viewBox="0 0 420 720" (eje central x = 210)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  function mirrorPair(leftSvg) {
    return leftSvg + '<g transform="translate(420,0) scale(-1,1)">' + leftSvg + '</g>';
  }

  function wrapPart(id, innerSvg, extraClass) {
    var cls = 'anatomy-part' + (extraClass ? ' ' + extraClass : '');
    return '<g class="' + cls + '" data-id="' + id + '" role="button" tabindex="0">' + innerSvg + '</g>';
  }

  // Silueta humana simétrica limpia y amigable (proporción ~7 cabezas)
  var BODY_SILHOUETTE_LEFT =
    'M 210 26 ' +
    'C 182 26, 171 45, 171 72 ' +
    'C 167 74, 166 86, 171 91 ' +
    'C 173 108, 186 121, 193 124 ' +
    'L 192 146 ' +
    'C 176 151, 146 155, 126 164 ' +
    'C 113 170, 108 186, 105 206 ' +
    'L 92 276 ' +
    'L 68 380 ' +
    'C 62 392, 54 404, 56 413 ' +
    'C 58 418, 64 416, 67 409 ' +
    'L 65 440 ' +
    'C 65 448, 72 453, 78 454 ' +
    'C 86 454, 94 446, 97 434 ' +
    'L 100 388 ' +
    'L 124 288 ' +
    'L 142 222 ' +
    'C 145 256, 152 292, 152 316 ' +
    'C 148 338, 138 360, 138 392 ' +
    'C 138 432, 144 476, 147 518 ' +
    'C 142 548, 139 580, 146 616 ' +
    'L 150 656 ' +
    'C 142 666, 128 678, 128 688 ' +
    'C 128 696, 142 700, 160 699 ' +
    'C 176 698, 184 692, 184 684 ' +
    'L 179 656 ' +
    'C 186 614, 190 572, 185 524 ' +
    'C 192 484, 199 444, 206 414 ' +
    'L 210 412 Z';

  var SVG_DEFS =
    '<defs>' +
      '<linearGradient id="bodySkin" x1="0%" y1="0%" x2="0%" y2="100%">' +
        '<stop offset="0%" stop-color="#fde8dc"/>' +
        '<stop offset="100%" stop-color="#f7d5c4"/>' +
      '</linearGradient>' +
      '<linearGradient id="bodySkinXray" x1="0%" y1="0%" x2="0%" y2="100%">' +
        '<stop offset="0%" stop-color="#e3f0ff"/>' +
        '<stop offset="55%" stop-color="#eef5ff"/>' +
        '<stop offset="100%" stop-color="#e5efff"/>' +
      '</linearGradient>' +
      '<linearGradient id="boneFill" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#ffffff"/>' +
        '<stop offset="55%" stop-color="#fbf5e6"/>' +
        '<stop offset="100%" stop-color="#efe3ca"/>' +
      '</linearGradient>' +
      '<linearGradient id="boneShade" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#f6ecda"/>' +
        '<stop offset="100%" stop-color="#e3d2b3"/>' +
      '</linearGradient>' +
      '<linearGradient id="muscleMain" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#f47174"/>' +
        '<stop offset="55%" stop-color="#e25259"/>' +
        '<stop offset="100%" stop-color="#c93b44"/>' +
      '</linearGradient>' +
      '<linearGradient id="muscleWarm" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#fb8574"/>' +
        '<stop offset="55%" stop-color="#eb6152"/>' +
        '<stop offset="100%" stop-color="#d2463a"/>' +
      '</linearGradient>' +
      '<linearGradient id="muscleDeep" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#eb667b"/>' +
        '<stop offset="55%" stop-color="#d64560"/>' +
        '<stop offset="100%" stop-color="#b8324d"/>' +
      '</linearGradient>' +
      '<linearGradient id="tendonGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
        '<stop offset="0%" stop-color="#f8efe6"/>' +
        '<stop offset="100%" stop-color="#e9dacb"/>' +
      '</linearGradient>' +
      '<filter id="softShadow" x="-15%" y="-10%" width="130%" height="125%">' +
        '<feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1e293b" flood-opacity="0.10"/>' +
      '</filter>' +
    '</defs>';

  function renderSilhouette(mode) {
    var fill = mode === 'hueso' ? 'url(#bodySkinXray)' : 'url(#bodySkin)';
    var stroke = mode === 'hueso' ? '#bcd4f5' : '#e5b8a4';
    return (
      '<g class="body-silhouette" pointer-events="none" filter="url(#softShadow)">' +
        '<path d="' + BODY_SILHOUETTE_LEFT + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="' + BODY_SILHOUETTE_LEFT + '" transform="translate(420,0) scale(-1,1)" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>' +
        // Cubrir sutura central
        '<rect x="208" y="28" width="4" height="383" fill="' + fill + '"/>' +
      '</g>'
    );
  }

  // ==========================================================================
  // 1. ESQUELETO - VISTA FRONTAL (ANTERIOR)
  // ==========================================================================
  function buildSkeletonFront() {
    var parts = [];

    // 1. Columna vertebral (parte visible: cuello + lumbar) - capa trasera
    var spineFront =
      '<g class="bone-piece">' +
        // Cervicales (cuello)
        '<rect x="201" y="122" width="18" height="7" rx="3"/>' +
        '<rect x="200" y="131" width="20" height="7" rx="3"/>' +
        '<rect x="199" y="140" width="22" height="7" rx="3"/>' +
        '<rect x="198" y="149" width="24" height="7" rx="3"/>' +
        // Lumbares visibles debajo de las costillas
        '<rect x="196" y="268" width="28" height="11" rx="4"/>' +
        '<rect x="195" y="282" width="30" height="11" rx="4"/>' +
        '<rect x="194" y="296" width="32" height="11" rx="4"/>' +
        '<rect x="194" y="310" width="32" height="11" rx="4"/>' +
        '<rect x="195" y="324" width="30" height="11" rx="4"/>' +
        // Hitbox cómodo en zona lumbar y cuello
        '<rect class="hit-area" x="190" y="120" width="40" height="38" rx="8"/>' +
        '<rect class="hit-area" x="188" y="264" width="44" height="76" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('columna', spineFront));

    // 2. Costillas (caja torácica delantera)
    var ribsLeft =
      '<g class="bone-piece">' +
        // 7 pares de costillas verdaderas/falsas + 2 flotantes
        '<path d="M 203 172 C 176 168, 155 174, 154 182 C 154 187, 174 183, 202 182 Z"/>' +
        '<path d="M 202 186 C 172 183, 151 190, 150 198 C 150 204, 172 199, 202 196 Z"/>' +
        '<path d="M 202 200 C 168 198, 148 206, 148 214 C 148 220, 172 215, 202 210 Z"/>' +
        '<path d="M 202 214 C 168 214, 149 222, 150 230 C 151 236, 174 230, 202 224 Z"/>' +
        '<path d="M 202 228 C 172 230, 152 238, 154 246 C 156 252, 177 245, 201 238 Z"/>' +
        '<path d="M 196 244 C 174 247, 157 254, 160 262 C 162 267, 179 259, 196 253 Z"/>' +
        '<path d="M 190 258 C 174 261, 163 268, 166 275 C 169 279, 181 271, 192 266 Z"/>' +
        // Hitbox generoso lateral de costillas (sin invadir esternón)
        '<path class="hit-area" d="M 146 170 L 198 170 L 198 276 L 154 276 Z"/>' +
      '</g>';
    parts.push(wrapPart('costillas', mirrorPair(ribsLeft)));

    // 3. Esternón (centro del pecho)
    var sternum =
      '<g class="bone-piece">' +
        '<path d="M 198 164 L 222 164 L 219 180 L 217 183 L 218 232 C 218 241, 214 249, 210 254 C 206 249, 202 241, 202 232 L 203 183 L 201 180 Z"/>' +
        '<line x1="203" y1="181" x2="217" y2="181" class="bone-detail"/>' +
        '<rect class="hit-area" x="195" y="160" width="30" height="98" rx="8"/>' +
      '</g>';
    parts.push(wrapPart('esternon', sternum));

    // 4. Clavículas (forma de S debajo del cuello)
    var clavicleLeft =
      '<g class="bone-piece">' +
        '<path d="M 203 162 C 186 155, 164 155, 134 166 C 129 168, 129 174, 136 174 C 164 165, 184 165, 201 170 C 206 171, 207 164, 203 162 Z"/>' +
        '<path class="hit-area" d="M 128 169 C 156 158, 182 158, 205 166" fill="none" stroke-width="18"/>' +
      '</g>';
    parts.push(wrapPart('clavicula', mirrorPair(clavicleLeft)));

    // 5. Pelvis (cadera)
    var pelvisFront =
      '<g class="bone-piece">' +
        '<path d="M 210 334 ' +
          'L 192 336 C 176 322, 152 325, 146 346 C 142 362, 149 384, 160 398 ' +
          'C 168 408, 186 408, 196 396 C 201 390, 206 388, 210 388 ' +
          'C 214 388, 219 390, 224 396 C 234 408, 252 408, 260 398 ' +
          'C 271 384, 278 362, 274 346 C 268 325, 244 322, 228 336 Z"/>' +
        // Huecos pélvicos (agujeros obturadores y cavidad central)
        '<ellipse cx="210" cy="364" rx="16" ry="14" class="bone-cavity"/>' +
        '<ellipse cx="180" cy="390" rx="8" ry="10" transform="rotate(-18 180 390)" class="bone-cavity"/>' +
        '<ellipse cx="240" cy="390" rx="8" ry="10" transform="rotate(18 240 390)" class="bone-cavity"/>' +
        // Líneas sutiles del sacro
        '<path d="M 200 340 L 220 340 M 202 348 L 218 348" class="bone-detail"/>' +
      '</g>';
    parts.push(wrapPart('pelvis', pelvisFront));

    // 6. Húmero (brazo superior)
    var humerusLeft =
      '<g class="bone-piece">' +
        '<path d="M 134 170 C 124 167, 117 175, 119 186 L 101 274 C 97 279, 98 287, 104 288 C 110 289, 116 286, 117 280 L 135 190 C 141 184, 142 173, 134 170 Z"/>' +
        '<path class="hit-area" d="M 129 174 L 107 284" fill="none" stroke-width="26"/>' +
      '</g>';
    parts.push(wrapPart('humero', mirrorPair(humerusLeft)));

    // 7. Radio (antebrazo EXTERIOR - lado del pulgar)
    var radiusLeft =
      '<g class="bone-piece">' +
        '<path d="M 101 291 C 96 290, 93 294, 93 299 L 74 377 C 72 383, 76 387, 81 387 C 85 386, 87 382, 87 377 L 102 299 C 103 295, 104 292, 101 291 Z"/>' +
        '<path class="hit-area" d="M 98 294 L 78 383" fill="none" stroke-width="17"/>' +
      '</g>';
    parts.push(wrapPart('radio', mirrorPair(radiusLeft)));

    // 8. Cúbito (antebrazo INTERIOR - lado del meñique)
    var ulnaLeft =
      '<g class="bone-piece">' +
        '<path d="M 113 288 C 107 287, 105 292, 105 298 L 89 379 C 88 384, 91 387, 95 387 C 99 386, 100 382, 100 378 L 116 297 C 117 292, 117 289, 113 288 Z"/>' +
        '<path class="hit-area" d="M 111 292 L 95 383" fill="none" stroke-width="17"/>' +
      '</g>';
    parts.push(wrapPart('cubito', mirrorPair(ulnaLeft)));

    // 9. Huesos de la mano (carpo, metacarpo y falanges)
    var handLeft =
      '<g class="bone-piece">' +
        // Carpo (muñeca)
        '<rect x="74" y="388" width="22" height="12" rx="5"/>' +
        // Pulgar (lado externo - radio)
        '<path d="M 74 395 L 61 407 C 58 410, 62 415, 66 412 L 77 402 Z"/>' +
        // 4 dedos (metacarpos + falanges)
        '<rect x="69" y="401" width="5.5" height="39" rx="2.7" transform="rotate(6 72 401)"/>' +
        '<rect x="76.5" y="401" width="5.5" height="46" rx="2.7" transform="rotate(2 79 401)"/>' +
        '<rect x="84" y="401" width="5.5" height="43" rx="2.7" transform="rotate(-2 86 401)"/>' +
        '<rect x="91" y="400" width="5" height="34" rx="2.5" transform="rotate(-7 93 400)"/>' +
        '<rect class="hit-area" x="57" y="386" width="44" height="65" rx="12"/>' +
      '</g>';
    parts.push(wrapPart('mano_huesos', mirrorPair(handLeft)));

    // 10. Fémur (muslo - hueso más largo)
    var femurLeft =
      '<g class="bone-piece">' +
        '<path d="M 167 377 C 175 377, 179 385, 174 392 L 166 398 L 175 508 ' +
          'C 180 512, 181 522, 174 525 C 169 527, 165 524, 163 522 ' +
          'C 159 525, 152 524, 151 516 C 150 511, 154 508, 156 506 ' +
          'L 148 399 C 145 391, 152 384, 160 385 L 162 380 C 163 378, 165 377, 167 377 Z"/>' +
        '<path class="hit-area" d="M 163 386 L 165 516" fill="none" stroke-width="34"/>' +
      '</g>';
    parts.push(wrapPart('femur', mirrorPair(femurLeft)));

    // 11. Tibia (pierna baja - gruesa e interna)
    var tibiaLeft =
      '<g class="bone-piece">' +
        '<path d="M 157 531 C 157 527, 182 527, 182 533 C 182 538, 179 542, 177 546 L 178 644 ' +
          'C 181 649, 178 656, 172 656 C 166 656, 163 652, 164 645 L 163 546 C 160 541, 157 536, 157 531 Z"/>' +
        '<path class="hit-area" d="M 172 532 L 172 654" fill="none" stroke-width="22"/>' +
      '</g>';
    parts.push(wrapPart('tibia', mirrorPair(tibiaLeft)));

    // 12. Peroné (pierna baja - fino y externo)
    var fibulaLeft =
      '<g class="bone-piece">' +
        '<path d="M 152 539 C 148 539, 146 544, 148 549 L 151 646 C 149 652, 151 656, 155 656 C 159 656, 160 651, 159 646 L 156 548 C 157 543, 155 539, 152 539 Z"/>' +
        '<path class="hit-area" d="M 152 540 L 154 654" fill="none" stroke-width="18"/>' +
      '</g>';
    parts.push(wrapPart('perone', mirrorPair(fibulaLeft)));

    // 13. Rótula (rodilla - encima de la unión fémur/tibia)
    var patellaLeft =
      '<g class="bone-piece">' +
        '<path d="M 166 512 C 174 512, 178 518, 176 526 C 174 532, 170 536, 166 536 C 162 536, 158 532, 156 526 C 154 518, 158 512, 166 512 Z"/>' +
        '<circle class="hit-area" cx="166" cy="524" r="19"/>' +
      '</g>';
    parts.push(wrapPart('rotula', mirrorPair(patellaLeft)));

    // 14. Huesos del pie (tarso, metatarso y falanges)
    var footLeft =
      '<g class="bone-piece">' +
        '<path d="M 154 659 L 176 659 L 179 676 L 146 676 Z"/>' +
        // Dedos del pie
        '<rect x="169" y="676" width="8.5" height="17" rx="4"/>' +
        '<rect x="160" y="677" width="6.5" height="16" rx="3.2"/>' +
        '<rect x="151.5" y="678" width="6" height="14.5" rx="3"/>' +
        '<rect x="143.5" y="679" width="5.5" height="12.5" rx="2.7"/>' +
        '<rect x="136" y="680" width="5" height="10" rx="2.5"/>' +
        '<rect class="hit-area" x="132" y="657" width="52" height="40" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('pie_huesos', mirrorPair(footLeft)));

    // 15. Cráneo (parte superior de la cabeza)
    var skullFront =
      '<g class="bone-piece">' +
        '<path d="M 210 31 C 185 31, 175 48, 176 70 C 176 80, 179 88, 184 94 L 194 98 L 226 98 L 236 94 C 241 88, 244 80, 244 70 C 245 48, 235 31, 210 31 Z"/>' +
        // Órbitas amigables y cavidad nasal
        '<ellipse cx="196" cy="72" rx="9" ry="8" class="skull-feature"/>' +
        '<ellipse cx="224" cy="72" rx="9" ry="8" class="skull-feature"/>' +
        '<path d="M 210 78 L 205 89 L 215 89 Z" class="skull-feature"/>' +
        // Línea dental superior sutil
        '<path d="M 196 95 L 224 95" class="bone-detail"/>' +
        '<path d="M 203 93 L 203 98 M 210 93 L 210 98 M 217 93 L 217 98" class="bone-detail"/>' +
      '</g>';
    parts.push(wrapPart('craneo', skullFront));

    // 16. Mandíbula (hueso móvil inferior de la cabeza)
    var mandibleFront =
      '<g class="bone-piece">' +
        '<path d="M 183 88 L 191 88 L 193 102 L 227 102 L 229 88 L 237 88 L 235 106 C 232 115, 222 120, 210 120 C 198 120, 188 115, 185 106 Z"/>' +
        '<path d="M 196 105 L 224 105" class="bone-detail"/>' +
        '<path d="M 203 102 L 203 107 M 210 102 L 210 107 M 217 102 L 217 107" class="bone-detail"/>' +
        '<rect class="hit-area" x="180" y="96" width="60" height="28" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('mandibula', mandibleFront));

    return (
      '<svg class="anatomy-svg" viewBox="0 0 420 720" xmlns="http://www.w3.org/2000/svg" aria-label="Esqueleto humano vista frontal">' +
        SVG_DEFS +
        renderSilhouette('hueso') +
        parts.join('') +
        '<g class="svg-overlay-layer"></g>' +
      '</svg>'
    );
  }

  // ==========================================================================
  // 2. ESQUELETO - VISTA TRASERA (POSTERIOR)
  // ==========================================================================
  function buildSkeletonBack() {
    var parts = [];

    // 1. Costillas posteriores (debajo de los omóplatos y la columna)
    var ribsBackLeft =
      '<g class="bone-piece">' +
        '<path d="M 200 172 C 174 170, 156 177, 155 185 C 155 190, 174 185, 200 183 Z"/>' +
        '<path d="M 200 186 C 170 185, 152 193, 151 201 C 151 207, 172 201, 200 198 Z"/>' +
        '<path d="M 200 201 C 167 200, 149 209, 149 217 C 149 223, 172 217, 200 213 Z"/>' +
        '<path d="M 200 216 C 168 216, 150 225, 151 233 C 152 239, 174 232, 200 228 Z"/>' +
        '<path d="M 200 231 C 172 232, 153 241, 155 249 C 157 254, 177 247, 200 242 Z"/>' +
        '<path d="M 200 246 C 176 248, 159 256, 161 264 C 163 269, 179 261, 200 256 Z"/>' +
        '<path d="M 200 261 C 180 263, 166 270, 169 277 C 171 281, 184 274, 200 270 Z"/>' +
        '<path class="hit-area" d="M 148 228 L 198 228 L 198 278 L 154 278 Z"/>' +
      '</g>';
    parts.push(wrapPart('costillas', mirrorPair(ribsBackLeft)));

    // 2. Pelvis posterior + sacro
    var pelvisBack =
      '<g class="bone-piece">' +
        '<path d="M 210 332 ' +
          'L 191 334 C 175 322, 152 325, 146 346 C 142 362, 149 384, 160 398 ' +
          'C 168 408, 186 408, 196 396 C 201 390, 206 388, 210 390 ' +
          'C 214 388, 219 390, 224 396 C 234 408, 252 408, 260 398 ' +
          'C 271 384, 278 362, 274 346 C 268 325, 245 322, 229 334 Z"/>' +
        '<path d="M 197 338 L 223 338 L 216 376 L 210 384 L 204 376 Z" class="bone-shade-piece"/>' +
        '<ellipse cx="180" cy="390" rx="8" ry="9" transform="rotate(-18 180 390)" class="bone-cavity"/>' +
        '<ellipse cx="240" cy="390" rx="8" ry="9" transform="rotate(18 240 390)" class="bone-cavity"/>' +
      '</g>';
    parts.push(wrapPart('pelvis', pelvisBack));

    // 3. Omóplatos / Escápulas (triángulos planos en la espalda alta)
    var scapulaLeft =
      '<g class="bone-piece">' +
        '<path d="M 140 173 C 146 167, 178 167, 188 175 C 192 179, 188 214, 178 231 C 173 238, 166 236, 161 226 L 141 186 C 138 180, 138 175, 140 173 Z"/>' +
        // Cresta escapular
        '<path d="M 144 182 L 185 186" class="bone-detail" stroke-width="2.2"/>' +
        '<path class="hit-area" d="M 136 168 L 192 170 L 184 238 L 154 234 Z"/>' +
      '</g>';
    parts.push(wrapPart('omoplato', mirrorPair(scapulaLeft)));

    // 4. Columna vertebral completa (estrella de la vista trasera)
    var vertebrae = [];
    for (var i = 0; i < 18; i++) {
      var vy = 122 + i * 12.2;
      var vw = i < 4 ? 18 : (i < 13 ? 22 : 26);
      var vx = 210 - vw / 2;
      vertebrae.push('<rect x="' + vx + '" y="' + vy.toFixed(1) + '" width="' + vw + '" height="9.2" rx="3.5"/>');
      vertebrae.push('<circle cx="210" cy="' + (vy + 4.6).toFixed(1) + '" r="2.2" class="bone-detail-dot"/>');
    }
    var spineBack =
      '<g class="bone-piece">' +
        vertebrae.join('') +
        '<rect class="hit-area" x="192" y="118" width="36" height="228" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('columna', spineBack));

    // 5. Húmero posterior
    var humerusBack =
      '<g class="bone-piece">' +
        '<path d="M 134 170 C 124 167, 117 175, 119 186 L 101 274 C 97 279, 98 287, 104 288 C 110 289, 116 286, 117 280 L 135 190 C 141 184, 142 173, 134 170 Z"/>' +
        '<path class="hit-area" d="M 129 174 L 107 284" fill="none" stroke-width="26"/>' +
      '</g>';
    parts.push(wrapPart('humero', mirrorPair(humerusBack)));

    // 6. Radio posterior (sigue en lado externo / pulgar)
    var radiusBack =
      '<g class="bone-piece">' +
        '<path d="M 101 291 C 96 290, 93 294, 93 299 L 74 377 C 72 383, 76 387, 81 387 C 85 386, 87 382, 87 377 L 102 299 C 103 295, 104 292, 101 291 Z"/>' +
        '<path class="hit-area" d="M 98 294 L 78 383" fill="none" stroke-width="17"/>' +
      '</g>';
    parts.push(wrapPart('radio', mirrorPair(radiusBack)));

    // 7. Cúbito posterior (con punta prominente del codo / olécranon)
    var ulnaBack =
      '<g class="bone-piece">' +
        '<path d="M 114 284 C 107 283, 103 289, 104 297 L 89 379 C 88 384, 91 387, 95 387 C 99 386, 100 382, 100 378 L 116 296 C 118 290, 118 285, 114 284 Z"/>' +
        '<path class="hit-area" d="M 111 288 L 95 383" fill="none" stroke-width="17"/>' +
      '</g>';
    parts.push(wrapPart('cubito', mirrorPair(ulnaBack)));

    // 8. Huesos de la mano (dorso)
    var handBack =
      '<g class="bone-piece">' +
        '<rect x="74" y="388" width="22" height="12" rx="5"/>' +
        '<path d="M 74 395 L 61 407 C 58 410, 62 415, 66 412 L 77 402 Z"/>' +
        '<rect x="69" y="401" width="5.5" height="39" rx="2.7" transform="rotate(6 72 401)"/>' +
        '<rect x="76.5" y="401" width="5.5" height="46" rx="2.7" transform="rotate(2 79 401)"/>' +
        '<rect x="84" y="401" width="5.5" height="43" rx="2.7" transform="rotate(-2 86 401)"/>' +
        '<rect x="91" y="400" width="5" height="34" rx="2.5" transform="rotate(-7 93 400)"/>' +
        '<rect class="hit-area" x="57" y="386" width="44" height="65" rx="12"/>' +
      '</g>';
    parts.push(wrapPart('mano_huesos', mirrorPair(handBack)));

    // 9. Fémur posterior
    var femurBack =
      '<g class="bone-piece">' +
        '<path d="M 167 377 C 175 377, 179 385, 174 392 L 166 398 L 175 508 ' +
          'C 180 512, 181 522, 174 525 C 169 527, 165 524, 163 522 ' +
          'C 159 525, 152 524, 151 516 C 150 511, 154 508, 156 506 ' +
          'L 148 399 C 145 391, 152 384, 160 385 L 162 380 C 163 378, 165 377, 167 377 Z"/>' +
        '<path class="hit-area" d="M 163 386 L 165 518" fill="none" stroke-width="34"/>' +
      '</g>';
    parts.push(wrapPart('femur', mirrorPair(femurBack)));

    // 10. Tibia posterior
    var tibiaBack =
      '<g class="bone-piece">' +
        '<path d="M 157 531 C 157 527, 182 527, 182 533 C 182 538, 179 542, 177 546 L 178 644 ' +
          'C 181 649, 178 656, 172 656 C 166 656, 163 652, 164 645 L 163 546 C 160 541, 157 536, 157 531 Z"/>' +
        '<path class="hit-area" d="M 172 532 L 172 654" fill="none" stroke-width="22"/>' +
      '</g>';
    parts.push(wrapPart('tibia', mirrorPair(tibiaBack)));

    // 11. Peroné posterior
    var fibulaBack =
      '<g class="bone-piece">' +
        '<path d="M 152 539 C 148 539, 146 544, 148 549 L 151 646 C 149 652, 151 656, 155 656 C 159 656, 160 651, 159 646 L 156 548 C 157 543, 155 539, 152 539 Z"/>' +
        '<path class="hit-area" d="M 152 540 L 154 654" fill="none" stroke-width="18"/>' +
      '</g>';
    parts.push(wrapPart('perone', mirrorPair(fibulaBack)));

    // 12. Huesos del pie (talón/calcáneo y tarso posterior)
    var footBack =
      '<g class="bone-piece">' +
        '<path d="M 152 658 L 177 658 L 179 686 C 179 692, 170 696, 162 696 C 152 696, 143 692, 144 684 Z"/>' +
        '<path d="M 151 676 L 177 676" class="bone-detail"/>' +
        '<rect class="hit-area" x="140" y="656" width="44" height="42" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('pie_huesos', mirrorPair(footBack)));

    // 13. Cráneo posterior
    var skullBack =
      '<g class="bone-piece">' +
        '<path d="M 210 31 C 184 31, 174 48, 175 73 C 175 94, 186 112, 200 116 L 220 116 C 234 112, 245 94, 245 73 C 246 48, 236 31, 210 31 Z"/>' +
        // Suturas craneales suaves
        '<path d="M 210 34 L 210 74 M 210 74 L 185 95 M 210 74 L 235 95" class="bone-detail" stroke-dasharray="3 2"/>' +
      '</g>';
    parts.push(wrapPart('craneo', skullBack));

    return (
      '<svg class="anatomy-svg" viewBox="0 0 420 720" xmlns="http://www.w3.org/2000/svg" aria-label="Esqueleto humano vista trasera">' +
        SVG_DEFS +
        renderSilhouette('hueso') +
        parts.join('') +
        '<g class="svg-overlay-layer"></g>' +
      '</svg>'
    );
  }

  // ==========================================================================
  // 3. MÚSCULOS - VISTA FRONTAL (ANTERIOR)
  // ==========================================================================
  function buildMusclesFront() {
    var parts = [];

    // Detalles base no clicables (cara simpática, tendones rodilla/codo, manos y pies)
    var baseDetails =
      '<g class="anatomy-decor" pointer-events="none">' +
        // Cara amigable
        '<circle cx="196" cy="74" r="3" fill="#8b6254"/>' +
        '<circle cx="224" cy="74" r="3" fill="#8b6254"/>' +
        '<path d="M 207 82 Q 210 86 213 82" fill="none" stroke="#c9937e" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M 202 96 Q 210 102 218 96" fill="none" stroke="#b97b68" stroke-width="2" stroke-linecap="round"/>' +
        // Tendones suaves en rodillas y tobillos
        mirrorPair(
          '<ellipse cx="166" cy="520" rx="13" ry="15" fill="url(#tendonGrad)" stroke="#d9c0b0" stroke-width="1.3"/>' +
          '<ellipse cx="107" cy="285" rx="9" ry="7" fill="url(#tendonGrad)" stroke="#d9c0b0" stroke-width="1"/>' +
          '<rect x="167" y="534" width="11" height="114" rx="5" fill="url(#tendonGrad)" opacity="0.65"/>'
        ) +
      '</g>';

    // 1. Frontal (músculo de la frente)
    var frontalMuscle =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 183 62 C 183 45, 194 37, 208 38 L 208 62 C 198 63, 190 64, 183 62 Z"/>' +
        '<path d="M 237 62 C 237 45, 226 37, 212 38 L 212 62 C 222 63, 230 64, 237 62 Z"/>' +
        '<path d="M 192 43 L 192 59 M 200 41 L 200 59 M 220 41 L 220 59 M 228 43 L 228 59" class="muscle-fiber"/>' +
        '<rect class="hit-area" x="180" y="34" width="60" height="33" rx="10"/>' +
      '</g>';
    parts.push(wrapPart('frontal', frontalMuscle));

    // 2. Masetero (mejilla / mandíbula)
    var masseterLeft =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 178 85 C 184 83, 192 85, 193 93 L 193 108 C 190 113, 182 111, 179 104 Z"/>' +
        '<path d="M 184 87 L 188 107" class="muscle-fiber"/>' +
        '<circle class="hit-area" cx="185" cy="97" r="15"/>' +
      '</g>';
    parts.push(wrapPart('masetero', mirrorPair(masseterLeft)));

    // 3. Esternocleidomastoideo (cuello en V)
    var scmLeft =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 187 112 C 191 112, 196 116, 199 124 L 208 158 C 204 161, 198 160, 195 154 L 185 120 C 184 115, 185 112, 187 112 Z"/>' +
        '<path d="M 191 118 L 202 155" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 190 116 L 202 156" fill="none" stroke-width="18"/>' +
      '</g>';
    parts.push(wrapPart('esternocleidomastoideo', mirrorPair(scmLeft)));

    // 4. Pectorales (pecho)
    var pectoralsLeft =
      '<g class="muscle-piece muscle-main">' +
        '<path d="M 208 172 C 186 168, 158 170, 146 184 C 142 195, 142 214, 150 227 C 162 238, 190 237, 208 230 Z"/>' +
        '<path d="M 204 185 Q 176 187 151 196 M 204 202 Q 176 205 152 208 M 204 218 Q 178 222 156 220" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('pectorales', mirrorPair(pectoralsLeft)));

    // 5. Deltoides (hombro)
    var deltoidLeft =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 149 162 C 130 162, 114 174, 111 193 C 109 206, 114 218, 124 221 C 134 212, 142 197, 149 178 Z"/>' +
        '<path d="M 134 168 L 122 212 M 124 174 L 117 206" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('deltoides', mirrorPair(deltoidLeft)));

    // 6. Abdominales (centro del abdomen + oblicuos suaves)
    var absMuscle =
      '<g class="muscle-piece muscle-warm">' +
        // Oblicuos laterales integrados para un tronco completo
        mirrorPair(
          '<path d="M 150 232 C 154 256, 155 292, 150 326 C 158 338, 170 344, 180 346 L 180 238 Z" opacity="0.88"/>'
        ) +
        // Recto abdominal (tableta simétrica)
        '<rect x="183" y="238" width="24" height="23" rx="7"/>' +
        '<rect x="213" y="238" width="24" height="23" rx="7"/>' +
        '<rect x="184" y="265" width="23" height="23" rx="7"/>' +
        '<rect x="213" y="265" width="23" height="23" rx="7"/>' +
        '<rect x="186" y="292" width="21" height="24" rx="7"/>' +
        '<rect x="213" y="292" width="21" height="24" rx="7"/>' +
        '<path d="M 188 320 L 207 320 L 207 355 C 197 353, 190 340, 188 320 Z"/>' +
        '<path d="M 232 320 L 213 320 L 213 355 C 223 353, 230 340, 232 320 Z"/>' +
        '<rect class="hit-area" x="158" y="236" width="104" height="122" rx="14"/>' +
      '</g>';
    parts.push(wrapPart('abdominales', absMuscle));

    // 7. Bíceps (parte delantera del brazo superior)
    var bicepsLeft =
      '<g class="muscle-piece muscle-main">' +
        '<path d="M 118 214 C 107 224, 100 250, 102 276 C 106 284, 117 284, 122 275 C 130 256, 134 232, 134 214 C 129 218, 122 217, 118 214 Z"/>' +
        '<path d="M 122 222 L 111 273 M 114 226 L 106 269" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 120 218 L 111 278" fill="none" stroke-width="28"/>' +
      '</g>';
    parts.push(wrapPart('biceps', mirrorPair(bicepsLeft)));

    // 8. Músculos del antebrazo (delantero)
    var forearmFrontLeft =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 97 290 C 90 306, 82 342, 77 376 C 81 382, 91 382, 96 376 C 106 346, 117 316, 119 292 C 112 287, 103 287, 97 290 Z"/>' +
        '<path d="M 105 296 L 87 372 M 112 300 L 92 372" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 106 292 L 86 378" fill="none" stroke-width="26"/>' +
      '</g>';
    parts.push(wrapPart('antebrazo', mirrorPair(forearmFrontLeft)));

    // 9. Cuádriceps (muslo delantero - zona externa y central)
    var quadsLeft =
      '<g class="muscle-piece muscle-main">' +
        // Vasto externo
        '<path d="M 150 370 C 139 396, 141 446, 151 498 C 155 504, 161 502, 162 492 C 159 448, 158 404, 162 372 Z"/>' +
        // Recto femoral (central)
        '<path d="M 164 368 C 156 404, 157 458, 166 504 C 175 458, 179 406, 176 369 Z"/>' +
        // Vasto interno inferior
        '<path d="M 178 424 C 178 456, 176 482, 173 502 C 180 504, 187 495, 190 476 C 192 460, 188 438, 178 424 Z"/>' +
        '<path d="M 167 380 L 166 494 M 154 394 L 156 486" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('cuadriceps', mirrorPair(quadsLeft)));

    // 9b. Aductor (cara interna del muslo - diagrama pág. 41)
    var adductorLeft =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 179 374 C 180 394, 181 416, 189 456 C 193 458, 197 446, 200 426 C 204 402, 204 388, 196 382 Z"/>' +
        '<path d="M 186 386 L 192 444" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 192 380 L 191 456" fill="none" stroke-width="22"/>' +
      '</g>';
    parts.push(wrapPart('aductor', mirrorPair(adductorLeft)));

    // 10. Tibial anterior (delante y fuera de la espinilla)
    var tibialLeft =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 150 534 C 142 558, 143 598, 151 644 C 156 648, 163 647, 164 641 C 165 604, 168 564, 164 536 C 159 532, 154 532, 150 534 Z"/>' +
        '<path d="M 156 544 L 157 636" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 156 536 L 156 644" fill="none" stroke-width="24"/>' +
      '</g>';
    parts.push(wrapPart('tibial', mirrorPair(tibialLeft)));

    return (
      '<svg class="anatomy-svg" viewBox="0 0 420 720" xmlns="http://www.w3.org/2000/svg" aria-label="Músculos del cuerpo humano vista frontal">' +
        SVG_DEFS +
        renderSilhouette('musculo') +
        baseDetails +
        parts.join('') +
        '<g class="svg-overlay-layer"></g>' +
      '</svg>'
    );
  }

  // ==========================================================================
  // 4. MÚSCULOS - VISTA TRASERA (POSTERIOR)
  // ==========================================================================
  function buildMusclesBack() {
    var parts = [];

    // Detalles base traseros (pelo/cabeza trasera y tendón de Aquiles)
    var baseDetailsBack =
      '<g class="anatomy-decor" pointer-events="none">' +
        // Contorno sutil de la nuca/cabeza
        '<path d="M 176 74 C 175 45, 188 30, 210 30 C 232 30, 245 45, 244 74 C 243 92, 234 108, 224 114 L 196 114 C 186 108, 177 92, 176 74 Z" fill="#f3c5b2" stroke="#dfb09c" stroke-width="1.5"/>' +
        // Tendón de Aquiles + tendón codo
        mirrorPair(
          '<path d="M 157 606 L 171 606 L 169 672 C 166 675, 162 675, 159 672 Z" fill="url(#tendonGrad)" stroke="#d9c0b0" stroke-width="1.2"/>' +
          '<ellipse cx="107" cy="284" rx="9" ry="8" fill="url(#tendonGrad)" stroke="#d9c0b0" stroke-width="1"/>'
        ) +
      '</g>';

    // 1. Trapecio (espalda alta en forma de diamante / cometa)
    var trapezius =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 210 116 L 195 118 L 190 144 C 175 151, 156 156, 146 164 C 154 182, 174 214, 210 250 C 246 214, 266 182, 274 164 C 264 156, 245 151, 230 144 L 225 118 Z"/>' +
        '<line x1="210" y1="120" x2="210" y2="246" class="muscle-seam"/>' +
        mirrorPair(
          '<path d="M 206 154 Q 178 162 156 168 M 206 182 Q 186 186 168 188 M 206 212 Q 194 210 184 206" class="muscle-fiber"/>'
        ) +
      '</g>';
    parts.push(wrapPart('trapecio', trapezius));

    // 2. Deltoides posterior (hombros por detrás)
    var deltoidBackLeft =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 149 163 C 130 163, 114 175, 111 194 C 109 207, 114 219, 124 222 C 134 213, 143 197, 150 179 Z"/>' +
        '<path d="M 135 170 L 122 213 M 124 176 L 117 207" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('deltoides', mirrorPair(deltoidBackLeft)));

    // 3. Dorsales / Dorsal ancho (espalda media en forma de alas)
    var latsLeft =
      '<g class="muscle-piece muscle-main">' +
        '<path d="M 150 186 C 143 206, 144 242, 151 286 C 154 300, 160 310, 173 314 L 185 280 L 207 254 C 186 232, 168 206, 150 186 Z"/>' +
        '<path d="M 152 216 Q 172 246 196 266 M 153 246 Q 168 268 184 282 M 156 274 Q 166 290 176 300" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('dorsales', mirrorPair(latsLeft)));

    // 3b. Lumbar (zona baja de la espalda - diagrama pág. 41)
    var lumbarMuscle =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 208 262 L 186 284 L 174 322 C 186 328, 198 332, 208 334 Z"/>' +
        '<path d="M 212 262 L 234 284 L 246 322 C 234 328, 222 332, 212 334 Z"/>' +
        '<path d="M 196 280 L 194 324 M 224 280 L 226 324" class="muscle-fiber"/>' +
        '<rect class="hit-area" x="172" y="264" width="76" height="72" rx="14"/>' +
      '</g>';
    parts.push(wrapPart('lumbar', lumbarMuscle));

    // 4. Tríceps (parte trasera del brazo superior)
    var tricepsLeft =
      '<g class="muscle-piece muscle-main">' +
        '<path d="M 118 216 C 107 226, 100 250, 102 276 C 106 283, 117 283, 122 274 C 131 256, 136 232, 136 212 C 129 218, 122 218, 118 216 Z"/>' +
        // Herradura característica del tríceps
        '<path d="M 119 224 L 113 256 M 126 226 L 117 268 M 111 232 L 108 268" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 120 218 L 111 278" fill="none" stroke-width="28"/>' +
      '</g>';
    parts.push(wrapPart('triceps', mirrorPair(tricepsLeft)));

    // 5. Antebrazo posterior
    var forearmBackLeft =
      '<g class="muscle-piece muscle-warm">' +
        '<path d="M 97 290 C 90 306, 82 342, 77 376 C 81 382, 91 382, 96 376 C 106 346, 117 316, 119 292 C 112 287, 103 287, 97 290 Z"/>' +
        '<path d="M 105 296 L 87 372 M 112 300 L 92 372" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 106 292 L 86 378" fill="none" stroke-width="26"/>' +
      '</g>';
    parts.push(wrapPart('antebrazo', mirrorPair(forearmBackLeft)));

    // 6. Glúteos (nalgas)
    var glutesLeft =
      '<g class="muscle-piece muscle-deep">' +
        '<path d="M 208 336 C 194 324, 166 322, 150 338 C 138 352, 138 386, 150 403 C 164 416, 194 414, 208 400 Z"/>' +
        '<path d="M 198 354 Q 174 360 152 368 M 198 376 Q 176 382 156 388" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('gluteos', mirrorPair(glutesLeft)));

    // 7. Isquiotibiales / Bíceps femoral (parte trasera del muslo)
    var hamstringsLeft =
      '<g class="muscle-piece muscle-warm">' +
        // Columna externa (bíceps femoral)
        '<path d="M 149 408 C 141 438, 144 480, 154 514 C 160 516, 166 510, 167 498 L 168 412 Z"/>' +
        // Columna interna (semitendinoso)
        '<path d="M 170 412 L 169 500 C 170 512, 178 516, 184 508 C 193 476, 197 440, 195 410 Z"/>' +
        '<path d="M 157 422 L 159 502 M 181 422 L 178 500" class="muscle-fiber"/>' +
      '</g>';
    parts.push(wrapPart('isquiotibiales', mirrorPair(hamstringsLeft)));

    // 8. Gemelos (gastrocnemio - pantorrilla en forma de corazón)
    var calvesLeft =
      '<g class="muscle-piece muscle-main">' +
        // Cabeza externa
        '<path d="M 152 528 C 141 548, 141 584, 154 612 C 160 614, 165 606, 166 594 L 165 530 C 160 526, 155 526, 152 528 Z"/>' +
        // Cabeza interna
        '<path d="M 167 530 L 167 596 C 168 608, 174 614, 180 606 C 188 580, 188 548, 179 528 C 174 526, 170 527, 167 530 Z"/>' +
        '<path d="M 155 542 L 158 598 M 176 542 L 174 596" class="muscle-fiber"/>' +
        '<path class="hit-area" d="M 165 528 L 165 616" fill="none" stroke-width="44"/>' +
      '</g>';
    parts.push(wrapPart('gemelos', mirrorPair(calvesLeft)));

    return (
      '<svg class="anatomy-svg" viewBox="0 0 420 720" xmlns="http://www.w3.org/2000/svg" aria-label="Músculos del cuerpo humano vista trasera">' +
        SVG_DEFS +
        renderSilhouette('musculo') +
        baseDetailsBack +
        parts.join('') +
        '<g class="svg-overlay-layer"></g>' +
      '</svg>'
    );
  }

  // Mapa de etiquetas ordenadas sin solapamiento para el modo Atlas ("Mostrar etiquetas")
  // Cada vista define qué IDs van a la columna izquierda y derecha con su Y exacta
  var LABEL_LAYOUTS = {
    hueso_front: {
      left: [
        { id: 'craneo', y: 54 },
        { id: 'clavicula', y: 152 },
        { id: 'costillas', y: 214 },
        { id: 'humero', y: 266 },
        { id: 'radio', y: 334 },
        { id: 'mano_huesos', y: 418 },
        { id: 'femur', y: 474 },
        { id: 'perone', y: 584 },
        { id: 'pie_huesos', y: 676 }
      ],
      right: [
        { id: 'mandibula', y: 108 },
        { id: 'esternon', y: 196 },
        { id: 'columna', y: 292 },
        { id: 'cubito', y: 342 },
        { id: 'pelvis', y: 386 },
        { id: 'rotula', y: 524 },
        { id: 'tibia', y: 602 }
      ]
    },
    hueso_back: {
      left: [
        { id: 'craneo', y: 60 },
        { id: 'omoplato', y: 186 },
        { id: 'humero', y: 244 },
        { id: 'radio', y: 332 },
        { id: 'mano_huesos', y: 418 },
        { id: 'femur', y: 474 },
        { id: 'perone', y: 586 },
        { id: 'pie_huesos', y: 676 }
      ],
      right: [
        { id: 'columna', y: 156 },
        { id: 'costillas', y: 246 },
        { id: 'cubito', y: 326 },
        { id: 'pelvis', y: 376 },
        { id: 'tibia', y: 590 }
      ]
    },
    musculo_front: {
      left: [
        { id: 'frontal', y: 52 },
        { id: 'deltoides', y: 168 },
        { id: 'biceps', y: 236 },
        { id: 'antebrazo', y: 328 },
        { id: 'cuadriceps', y: 446 },
        { id: 'tibial', y: 586 }
      ],
      right: [
        { id: 'masetero', y: 98 },
        { id: 'esternocleidomastoideo', y: 142 },
        { id: 'pectorales', y: 206 },
        { id: 'abdominales', y: 294 },
        { id: 'aductor', y: 432 }
      ]
    },
    musculo_back: {
      left: [
        { id: 'deltoides', y: 174 },
        { id: 'triceps', y: 238 },
        { id: 'antebrazo', y: 328 },
        { id: 'isquiotibiales', y: 458 },
        { id: 'gemelos', y: 574 }
      ],
      right: [
        { id: 'trapecio', y: 168 },
        { id: 'dorsales', y: 250 },
        { id: 'lumbar', y: 306 },
        { id: 'gluteos', y: 374 }
      ]
    }
  };

  var CACHE = {};

  function getSvgMarkup(layer, view) {
    var key = layer + '_' + view;
    if (!CACHE[key]) {
      if (layer === 'hueso' && view === 'front') CACHE[key] = buildSkeletonFront();
      else if (layer === 'hueso' && view === 'back') CACHE[key] = buildSkeletonBack();
      else if (layer === 'musculo' && view === 'front') CACHE[key] = buildMusclesFront();
      else CACHE[key] = buildMusclesBack();
    }
    return CACHE[key];
  }

  function getLabelLayout(layer, view) {
    return LABEL_LAYOUTS[layer + '_' + view] || { left: [], right: [] };
  }

  // Mascota simpática SVG ("Lupi", la estrella científica)
  function getMascotSvg(mood) {
    var mouth = 'M 28 38 Q 36 46 44 38';
    var leftEye = '<circle cx="27" cy="29" r="3.4" fill="#1e293b"/><circle cx="28.2" cy="27.8" r="1.1" fill="#fff"/>';
    var rightEye = '<circle cx="45" cy="29" r="3.4" fill="#1e293b"/><circle cx="46.2" cy="27.8" r="1.1" fill="#fff"/>';
    var badge = '#fbbf24';

    if (mood === 'celebrate') {
      mouth = 'M 26 37 Q 36 49 46 37 Z';
      leftEye = '<path d="M 23 30 Q 27 25 31 30" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>';
      rightEye = '<path d="M 41 30 Q 45 25 49 30" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>';
      badge = '#34d399';
    } else if (mood === 'oops') {
      mouth = 'M 31 41 Q 36 37 41 41';
      badge = '#fb923c';
    }

    return (
      '<svg class="mascot-svg" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="36" cy="36" r="32" fill="' + badge + '" opacity="0.22"/>' +
        '<circle cx="36" cy="36" r="25" fill="#fff" stroke="' + badge + '" stroke-width="3.5"/>' +
        '<ellipse cx="22" cy="35" rx="4" ry="2.4" fill="#fda4af" opacity="0.6"/>' +
        '<ellipse cx="50" cy="35" rx="4" ry="2.4" fill="#fda4af" opacity="0.6"/>' +
        leftEye + rightEye +
        '<path d="' + mouth + '" fill="' + (mood === 'celebrate' ? '#f43f5e' : 'none') + '" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        // Pequeño estetoscopio / estrella científica arriba
        '<circle cx="56" cy="18" r="8" fill="' + badge + '"/>' +
        '<path d="M 56 13 L 57.5 16.5 L 61 18 L 57.5 19.5 L 56 23 L 54.5 19.5 L 51 18 L 54.5 16.5 Z" fill="#fff"/>' +
      '</svg>'
    );
  }

  App.SvgData = {
    getSvgMarkup: getSvgMarkup,
    getLabelLayout: getLabelLayout,
    getMascotSvg: getMascotSvg
  };
})(window.AnatomiaApp);
