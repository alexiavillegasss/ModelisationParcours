// ========================================================
// CARTE DES CLIC (comme la carte des CPTS)
// - window.openClicMapModal() : ouvre la carte ; chaque zone colorée et chaque
//   ligne de la légende est cliquable.
// - Un clic ouvre le Mémo DAC de ce CLIC (memo.js, window.ficheMemo), avec son
//   état de vérification et le bouton « Actions de la structure ».
// - Les zones (CLIC_ZONES) ont été tracées automatiquement à partir des couleurs
//   de l'image assets/cartes/carte_clic_var.png (1123 × 794 px).
//   Si la carte change, il faut retracer les zones.
// ========================================================
(function () {
  'use strict';

  // Les CLIC de la carte. id = identifiant de la ligne dans l'onglet « Mémos CPTS » du Google Sheet.
  const CLIC = [
    { id: 'clic-provence-verte', nom: 'CLIC – Agglomération Provence Verte', type: 'CLIC', couleur: '#CECB6F', legende: 84 },
    { id: 'clic-hadage', nom: 'CLIC HADAGE', type: 'CLIC', couleur: '#5D9F80', legende: 113 },
    { id: 'clic-coudon', nom: 'CLIC Coudon', type: 'CLIC', couleur: '#76B309', legende: 142 },
    // Absent de la légende de l'image : pas de ligne de légende cliquable (legende: null)
    { id: 'clic-vallee-gapeau', nom: 'CLIC Vallée du Gapeau', type: 'CLIC', couleur: '#2596BE', legende: null },
    { id: 'ccas-toulon', nom: 'CLIC – CCAS de Toulon', type: 'CLIC', couleur: '#F6DF32', legende: 171, secteur: 'Toulon' },
    { id: 'ccas-la-seyne', nom: 'CLIC – CCAS de La Seyne-sur-Mer', type: 'CLIC', couleur: '#FBD33F', legende: 200, secteur: 'La Seyne-sur-Mer' }
  ];

  const CLIC_ZONES = {
 "clic-vallee-gapeau": ["M376,505 L369,514 L359,517 L359,519 L348,526 L346,530 L350,537 L357,539 L359,545 L368,554 L374,557 L378,567 L381,569 L384,582 L388,585 L390,590 L398,591 L399,594 L404,596 L412,595 L417,590 L421,589 L428,567 L427,556 L416,556 L411,554 L407,549 L406,543 L404,542 L405,536 L397,528 L399,518 L394,516 L392,508Z"],
 "clic-provence-verte": [
  "M502,247 L456,244 L439,230 L435,234 L431,249 L421,263 L424,273 L423,281 L414,280 L402,285 L397,285 L390,281 L386,284 L364,283 L358,287 L355,287 L355,291 L350,294 L348,301 L344,305 L337,309 L329,308 L322,314 L305,315 L298,310 L296,305 L296,282 L293,275 L291,262 L289,257 L286,255 L277,261 L262,266 L260,274 L238,274 L225,265 L220,265 L215,270 L214,302 L206,308 L203,319 L207,319 L225,331 L244,360 L261,371 L262,376 L247,386 L243,386 L237,390 L236,409 L244,442 L239,443 L228,439 L216,425 L206,440 L207,449 L204,450 L203,454 L205,460 L210,465 L217,462 L243,464 L253,460 L269,449 L273,449 L281,444 L288,444 L296,462 L300,455 L305,452 L309,452 L319,457 L328,456 L333,462 L340,462 L343,465 L343,471 L340,475 L340,488 L343,494 L341,540 L346,538 L343,527 L354,517 L356,517 L357,514 L370,508 L375,502 L382,504 L393,504 L396,506 L398,513 L404,511 L404,508 L394,501 L394,497 L400,492 L405,482 L408,479 L413,479 L419,483 L422,483 L423,480 L428,478 L438,468 L441,461 L441,447 L439,443 L441,416 L445,414 L450,407 L457,404 L456,399 L448,394 L450,377 L449,366 L451,364 L450,359 L456,344 L462,341 L462,338 L466,333 L485,324 L492,323 L481,316 L479,299 L485,298 L490,294 L498,294 L503,296 L506,293 L498,282 L498,276 L503,266Z"
 ],
 "clic-hadage": [
  "M645,501 L645,525 L665,525 L666,522 L670,522 L666,521 L667,515 L684,516 L696,514 L701,515 L701,522 L697,525 L684,525 L683,522 L673,523 L673,525 L701,525 L701,501Z",
  "M690,551 L688,549 L682,549 L680,555 L649,567 L630,567 L626,560 L621,556 L621,552 L628,542 L627,532 L623,532 L620,525 L620,513 L624,501 L620,483 L605,483 L600,486 L591,484 L586,477 L585,467 L577,477 L557,477 L553,475 L544,486 L538,486 L527,493 L509,493 L508,501 L482,501 L460,493 L441,502 L435,507 L436,525 L438,526 L438,531 L434,537 L434,550 L432,551 L432,556 L430,557 L431,569 L427,580 L427,587 L421,594 L417,594 L413,598 L401,599 L403,620 L409,625 L409,629 L405,632 L407,649 L401,659 L407,658 L421,649 L430,651 L441,649 L452,660 L455,670 L455,681 L447,690 L434,690 L431,693 L435,697 L441,693 L458,692 L467,697 L472,695 L466,688 L464,681 L464,665 L467,649 L480,630 L495,619 L517,620 L518,614 L529,612 L535,617 L536,620 L550,622 L558,634 L576,636 L579,634 L575,617 L575,599 L577,596 L602,583 L610,581 L618,581 L624,585 L641,585 L662,580 L666,576 L670,576 L671,573 L675,573 L680,570 L686,571 L685,564 L694,560 L691,557Z"
 ],
 "clic-coudon": [
  "M352,543 L351,551 L347,558 L334,572 L335,581 L344,586 L363,586 L368,593 L372,593 L374,595 L381,620 L380,633 L393,638 L394,651 L400,652 L403,648 L404,642 L403,635 L399,631 L399,627 L404,626 L399,619 L398,598 L396,596 L392,596 L382,588 L382,584 L378,580 L377,572 L373,570 L373,565 L369,558 L366,557Z"
 ],
 "ccas-toulon": [
  "M337,585 L333,592 L325,596 L325,620 L328,633 L336,635 L340,629 L347,629 L352,634 L352,644 L375,641 L378,623 L373,600 L358,589 L343,589Z"
 ],
 "ccas-la-seyne": [
  "M308,628 L310,639 L312,641 L311,656 L308,666 L309,685 L313,685 L322,664 L329,661 L329,657 L335,648 L335,644 L323,641 L323,630Z"
 ]
};

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SOUS_CARTE = 'Cliquez sur une zone de couleur, une ligne de la légende ou un bouton ci-dessous pour ouvrir le Mémo DAC du CLIC';

  function construire() {
    if ($('clic-modal')) return;
    const zones = CLIC.map(c => (CLIC_ZONES[c.id] || []).map(d =>
      `<path class="clic-zone" data-clic="${c.id}" d="${d}"><title>${esc(c.nom)}</title></path>`).join('')).join('');
    const legende = CLIC.filter(c => c.legende != null).map(c =>
      `<rect class="clic-zone clic-leg" data-clic="${c.id}" x="728" y="${c.legende}" width="258" height="29" rx="4"><title>${esc(c.nom)}</title></rect>`).join('');
    document.body.insertAdjacentHTML('beforeend', `
      <div id="clic-modal" class="crt-s-overlay" style="display:none">
        <div class="crt-s-box">
          <div class="crt-s-header">
            <div class="crt-s-title-group"><h3 id="clic-titre">Carte des CLIC du Var</h3><span id="clic-sous">${SOUS_CARTE}</span></div>
            <div class="crt-s-header-btns">
              <button type="button" id="clic-retour" class="crt-s-back-btn" style="display:none">&larr; Revenir à la carte</button>
              <button type="button" id="clic-fermer" class="crt-s-close-btn" title="Fermer">&times;</button>
            </div>
          </div>
          <div id="clic-vue-carte" class="crt-s-view active">
            <div class="clic-carte">
              <img src="assets/cartes/carte_clic_var.png" alt="Carte des CLIC du Var et de leur territoire">
              <svg viewBox="0 0 1123 794" preserveAspectRatio="xMidYMid meet" aria-label="Zones cliquables des CLIC">${zones}${legende}</svg>
            </div>
            <div class="clic-boutons">${CLIC.map(c => `<button type="button" class="clic-btn" data-clic="${c.id}"><i style="background:${c.couleur}"></i>${esc(c.nom)}</button>`).join('')}</div>
          </div>
          <div id="clic-vue-memo" class="crt-s-view" style="overflow-y:auto"><div id="clic-memo"></div></div>
        </div>
      </div>`);
    const modal = $('clic-modal');
    modal.addEventListener('click', e => {
      if (e.target === modal) fermer();
      const z = e.target.closest('[data-clic]');
      if (z) ouvrirMemo(z.dataset.clic);
    });
    // survol : on éclaire toutes les zones du même CLIC
    modal.addEventListener('mouseover', e => {
      const z = e.target.closest('.clic-zone');
      modal.querySelectorAll('.clic-zone.survol').forEach(x => x.classList.remove('survol'));
      if (z) modal.querySelectorAll(`.clic-zone[data-clic="${z.dataset.clic}"]`).forEach(x => x.classList.add('survol'));
    });
    $('clic-fermer').onclick = fermer;
    $('clic-retour').onclick = carte;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.style.display !== 'none') fermer(); });
  }

  function carte() {
    $('clic-vue-carte').classList.add('active');
    $('clic-vue-memo').classList.remove('active');
    $('clic-retour').style.display = 'none';
    $('clic-titre').textContent = 'Carte des CLIC du Var';
    $('clic-sous').textContent = SOUS_CARTE;
  }

  function ouvrirMemo(id) {
    const c = CLIC.find(x => x.id === id);
    if (!c || !window.ficheMemo) return;
    $('clic-vue-carte').classList.remove('active');
    $('clic-vue-memo').classList.add('active');
    $('clic-retour').style.display = 'inline-flex';
    const titre = mode => {
      $('clic-titre').textContent = (mode === 'actions' ? 'Actions — ' : 'Mémo DAC — ') + c.nom;
      $('clic-sous').textContent = "Centre local d'information et de coordination gérontologique";
    };
    titre('fiche');
    window.ficheMemo($('clic-memo'), {
      id: c.id, nom: c.nom, type: c.type, actions: true, titre: titre,
      struct: { categorie: "Centre local d'information et de coordination gérontologique", secteur: c.secteur || '' }
    });
  }

  function ouvrir(id) {
    construire();
    $('clic-modal').style.display = 'flex';
    if (id && CLIC.some(c => c.id === id)) ouvrirMemo(id); else carte();
  }
  function fermer() { const m = $('clic-modal'); if (m) m.style.display = 'none'; }

  window.openClicMapModal = ouvrir;
  window.closeClicMapModal = fermer;
})();
