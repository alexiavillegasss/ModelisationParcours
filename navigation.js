// ========================================================
// NAVIGATION : se repérer et passer d'une planche à l'autre.
// - Repère « Vous êtes ici » (en haut à gauche) : retour à la vue d'ensemble,
//   planche précédente / suivante, nom de la planche affichée.
// - Les flèches ← → du bandeau de chaque planche mènent à la planche voisine.
// - La barre « Planches » suit la planche que l'on regarde quand on se déplace.
// - Un petit mode d'emploi (se déplacer / zoomer) s'affiche à la 1re planche ouverte.
// ========================================================
(function () {
  'use strict';

  // Ordre de la barre « Planches »
  const ORDRE = ['transversal-reperage', 'block-besoin-3', 'block-besoin-1', 'block-besoin-2', 'block-besoin-4'];
  const NOMS = {
    'transversal-reperage': 'Repérer',
    'block-besoin-3': 'Maintien à domicile',
    'block-besoin-1': 'Filière gériatrique',
    'block-besoin-2': "Sortie d'hospitalisation",
    'block-besoin-4': 'Entrée en établissement'
  };
  const CLE_ASTUCE = 'nav-astuce-vue-v1';

  let repere = null, astuceMontree = false;
  const vueEnsemble = () => document.body.classList.contains('mode-synthetic-view');
  const pleinEcran = () => document.body.classList.contains('board-focus-active');
  const voisine = (id, sens) => ORDRE[ORDRE.indexOf(id) + sens] || null;

  function aller(id) {
    if (typeof window.zoomOnBoard !== 'function') return;
    window.zoomOnBoard(id || 'all');
  }

  // La planche la plus visible dans la zone d'affichage
  function plancheVisible() {
    const vp = document.getElementById('poster-viewport');
    if (!vp) return null;
    const v = vp.getBoundingClientRect();
    let mieux = null, aire = 0;
    ORDRE.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, v.right) - Math.max(r.left, v.left));
      const h = Math.max(0, Math.min(r.bottom, v.bottom) - Math.max(r.top, v.top));
      if (w * h > aire) { aire = w * h; mieux = id; }
    });
    // il faut qu'elle occupe une vraie part de l'écran (sinon : schéma entier à 12 %)
    return aire > v.width * v.height * 0.35 ? mieux : null;
  }

  // ---------- Repère « Vous êtes ici » ----------
  function construireRepere() {
    repere = document.createElement('nav');
    repere.id = 'nav-repere';
    repere.setAttribute('aria-label', 'Où suis-je ?');
    repere.innerHTML = `
      <button type="button" class="nr-ensemble" title="Revenir à la vue d'ensemble des moments de vie">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
        Vue d'ensemble
      </button>
      <span class="nr-sep">›</span>
      <button type="button" class="nr-prec" aria-label="Planche précédente">‹</button>
      <span class="nr-ici"><span class="nr-nom"></span><span class="nr-num"></span></span>
      <button type="button" class="nr-suiv" aria-label="Planche suivante">›</button>
      <button type="button" class="nr-entiere" title="Voir toute la planche à l'écran">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
        Toute la planche
      </button>`;
    document.body.appendChild(repere);
    repere.querySelector('.nr-ensemble').onclick = () => aller('all');
    repere.querySelector('.nr-prec').onclick = () => { const p = voisine(repere.dataset.planche, -1); if (p) aller(p); };
    repere.querySelector('.nr-suiv').onclick = () => { const s = voisine(repere.dataset.planche, 1); if (s) aller(s); };
    repere.querySelector('.nr-entiere').onclick = () => window.zoomOnBoard && window.zoomOnBoard('fit');
  }

  function majRepere() {
    if (!repere) return;
    const id = (!vueEnsemble() && !pleinEcran()) ? plancheVisible() : null;
    repere.classList.toggle('visible', !!id);
    if (!id) return;
    const vp = document.getElementById('poster-viewport');
    if (vp) repere.style.top = (vp.getBoundingClientRect().top + 10) + 'px';
    if (repere.dataset.planche !== id) {
      repere.dataset.planche = id;
      repere.querySelector('.nr-nom').textContent = NOMS[id];
      repere.querySelector('.nr-num').textContent = `${ORDRE.indexOf(id) + 1} / ${ORDRE.length}`;
      const p = voisine(id, -1), s = voisine(id, 1);
      const bp = repere.querySelector('.nr-prec'), bs = repere.querySelector('.nr-suiv');
      bp.disabled = !p; bs.disabled = !s;
      bp.title = p ? 'Planche précédente : ' + NOMS[p] : '';
      bs.title = s ? 'Planche suivante : ' + NOMS[s] : '';
      // la barre « Planches » et la légende suivent la planche regardée
      if (typeof window.setPlancheActive === 'function') window.setPlancheActive(id);
    }
    montrerAstuce();
  }

  // ---------- Flèches ← → du bandeau des planches ----------
  function brancherFleches() {
    ORDRE.forEach(id => {
      const toit = document.querySelector('#' + id + ' .roof-arrow-bar');
      if (!toit) return;
      [['.arrow-left', -1], ['.arrow-right', 1]].forEach(([sel, sens]) => {
        const f = toit.querySelector(sel);
        if (!f) return;
        const cible = voisine(id, sens);
        f.classList.add('fleche-nav');
        f.setAttribute('role', 'button');
        f.tabIndex = 0;
        f.title = cible ? (sens < 0 ? '← Planche précédente : ' : 'Planche suivante : ') + NOMS[cible] + (sens > 0 ? ' →' : '')
                        : 'Revenir à la vue d\'ensemble';
        const go = e => { e.stopPropagation(); e.preventDefault(); aller(cible || 'all'); };
        f.addEventListener('click', go);
        f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
      });
    });
  }

  // ---------- Astuce de déplacement (une seule fois) ----------
  function montrerAstuce() {
    if (astuceMontree || document.getElementById('tuto')) return;
    try { if (localStorage.getItem(CLE_ASTUCE) === '1') { astuceMontree = true; return; } } catch (e) { return; }
    astuceMontree = true;
    const a = document.createElement('div');
    a.id = 'nav-astuce';
    a.setAttribute('role', 'status');
    a.innerHTML = `
      <b>Pour vous déplacer</b>
      <span>🖱️ Cliquez-glissez sur le fond pour bouger la planche</span>
      <span>🔍 <kbd>Ctrl</kbd> + molette (ou − / +) pour zoomer</span>
      <span>👆 Cliquez sur une structure pour ouvrir son Mémo DAC</span>
      <button type="button">J'ai compris</button>`;
    document.body.appendChild(a);
    const fermer = () => { try { localStorage.setItem(CLE_ASTUCE, '1'); } catch (e) { /* ignoré */ } a.remove(); };
    a.querySelector('button').onclick = fermer;
    setTimeout(() => a.isConnected && a.classList.add('part'), 14000);
    setTimeout(() => a.isConnected && a.remove(), 14600);
  }

  // ---------- Barre du haut : libellés plus parlants ----------
  function clarifierBarre() {
    // « Vue synthétique » faisait exactement la même chose que « Vue d'ensemble » : on la retire
    const synth = document.getElementById('btn-collapse-all');
    if (synth) synth.style.display = 'none';
    const det = document.getElementById('btn-expand-all');
    if (det) {
      const t = det.querySelector('span');
      if (t) t.textContent = 'Tout le schéma';
      det.title = 'Afficher toutes les planches côte à côte (vue très dézoomée)';
    }
    document.querySelectorAll('.nav-planche-btn[data-target]').forEach(b => {
      const id = b.dataset.target;
      if (NOMS[id]) b.title = 'Ouvrir la planche « ' + NOMS[id] + ' »';
      if (id === 'all') b.title = 'Revenir à la vue d\'ensemble des moments de vie';
    });
  }

  function init() {
    construireRepere();
    brancherFleches();
    clarifierBarre();
    const vp = document.getElementById('poster-viewport');
    let t = null;
    const planifier = () => { clearTimeout(t); t = setTimeout(majRepere, 120); };
    if (vp) vp.addEventListener('scroll', planifier, { passive: true });
    window.addEventListener('resize', planifier);
    new MutationObserver(planifier).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const cv = document.getElementById('poster-canvas');
    if (cv) new MutationObserver(planifier).observe(cv, { attributes: true, attributeFilter: ['style'] });
    setTimeout(majRepere, 800);
  }

  window.navigationPlanches = { ORDRE, NOMS, aller, plancheVisible };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
