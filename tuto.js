// ========================================================
// TUTORIEL : un guide (le monsieur du DAC) explique comment lire une planche.
// - Se lance tout seul à la première visite, puis avec le bouton « ? Tutoriel ».
// - Chaque étape éclaire une zone de l'écran (spot) et affiche une bulle.
// - Pour modifier les textes : tableau ETAPES_PLANCHE ci-dessous.
// ========================================================
(function () {
  'use strict';

  const CLE_VU = 'tuto-vu-v1';
  const PLANCHE_DEMO = 'block-besoin-3'; // planche du tutoriel si aucune autre n'est ouverte

  const NOMS = {
    'block-besoin-3': 'Maintien à domicile',
    'block-besoin-1': 'Filière gériatrique',
    'block-besoin-2': "Sortie d'hospitalisation",
    'block-besoin-4': 'Entrée en établissement'
  };

  // Zones à éclairer dans une planche (les classes changent selon la planche)
  const SEL = {
    toit: '.roof-arrow-bar',
    besoins: '.b5-crit, .b1-crit, .b4-profil-col',
    acteurs: '.b5-ch-pill, .b1-ch-pill, .b4-hdr-pill',
    carte: '.sch-card'
  };

  // Étapes du tutoriel, toutes déroulées sur une planche affichée en entier.
  // {moment} = nom du moment de vie.
  const ETAPES_PLANCHE = [
    { zone: 'toit', titre: 'Bonjour !', texte: 'Je vais vous montrer comment lire le schéma. Il est découpé en <b>planches</b> : une par moment de vie de la personne âgée. Celle-ci correspond au moment de vie <b>« {moment} »</b>.' },
    { zone: 'besoins', titre: 'La porte d’entrée : le besoin', texte: 'Dans la colonne de gauche, on trouve les <b>besoins</b> de la personne. C’est toujours par là que l’on entre : on part du besoin.' },
    { zone: 'acteurs', titre: 'Les acteurs du parcours', texte: 'De gauche à droite, on trouve les <b>acteurs</b> (structures et dispositifs) qui agissent selon les <b>étapes du parcours</b>.' },
    { zone: 'carte', titre: 'Le Mémo DAC', texte: 'Cliquez sur une structure pour ouvrir son <b>Mémo DAC</b> : le détail de ses missions, son public, son contact…', cible: 'Pour <b>tous les professionnels</b>.' },
    { zone: 'carte', titre: 'Les actions', texte: 'Dans le Mémo DAC, le bouton <b>« Actions »</b> montre les actions effectuées ou en cours avec la structure. C’est notre outil de travail : nous le complétons lors de nos rencontres avec les partenaires.', cible: 'Pour <b>l’équipe du DAC</b> (accès protégé).' },
    { zone: '#planches-nav-bar .planches-nav-buttons, #nav-repere', titre: 'Changer de planche', texte: 'Pour passer d’un moment de vie à l’autre : la barre <b>« Planches »</b> en haut, ou les flèches <b>← →</b> du bandeau bleu de la planche. Le repère en haut à gauche indique <b>où vous êtes</b> et ramène à la <b>vue d’ensemble</b>.' },
    { zone: '#nav-repere .nr-entiere', titre: 'Se déplacer dans la planche', texte: '<b>Cliquez-glissez</b> sur le fond pour bouger la planche. <b>Ctrl + molette</b> (ou les boutons − / +) pour zoomer. Le bouton <b>« Toute la planche »</b> la réaffiche sur toute la largeur de l’écran.' },
    { zone: '#btn-float-wizard', titre: 'Et pour aller plus vite', texte: '« <b>Orienter par besoin</b> » vous guide pas à pas vers le bon acteur. Pour revoir ce tutoriel, cliquez sur « <b>? Tutoriel</b> » en haut de l’écran. Bonne visite !' }
  ];

  let etapes = [], i = 0, racine = null;

  const echap = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const attendre = ms => new Promise(r => setTimeout(r, ms));

  function plancheCourante() {
    if (document.body.classList.contains('mode-synthetic-view')) return null;
    // la planche la plus visible à l'écran
    let mieux = null, aire = 0;
    Object.keys(NOMS).forEach(k => {
      const el = document.getElementById(k); if (!el) return;
      const r = el.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      if (w * h > aire) { aire = w * h; mieux = k; }
    });
    return mieux;
  }

  function elementsZone(zone, planche) {
    if (zone.startsWith('#')) return [...document.querySelectorAll(zone)].filter(e => e.getClientRects().length);
    const board = document.getElementById(planche);
    if (!board) return [];
    const els = [...board.querySelectorAll(SEL[zone])].filter(e => e.getClientRects().length && e.offsetWidth);
    if (zone === 'toit') return els.slice(0, 1);
    if (zone === 'carte') {
      // une structure visible à l'écran de préférence
      const vue = els.find(e => { const r = e.getBoundingClientRect(); return r.top > 120 && r.bottom < innerHeight - 140 && r.left > 0 && r.right < innerWidth - 380; });
      return [vue || els[0]].filter(Boolean);
    }
    return els;
  }

  function union(els) {
    const rs = els.map(e => e.getBoundingClientRect());
    return {
      left: Math.min(...rs.map(r => r.left)), top: Math.min(...rs.map(r => r.top)),
      right: Math.max(...rs.map(r => r.right)), bottom: Math.max(...rs.map(r => r.bottom))
    };
  }

  async function montrer() {
    const e = etapes[i];
    if (e.avant) { await e.avant(); }
    const planche = plancheCourante();
    const els = e.zone ? elementsZone(e.zone, planche) : [];
    if (els[0] && !e.zone.startsWith('#')) {
      els[0].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      await attendre(250);
    }
    const spot = racine.querySelector('.tuto-spot');
    if (els.length) {
      const u = union(els), m = 8;
      const l = Math.max(6, u.left - m), t = Math.max(70, u.top - m);
      const r = Math.min(innerWidth - 6, u.right + m), b = Math.min(innerHeight - 6, u.bottom + m);
      Object.assign(spot.style, { display: 'block', left: l + 'px', top: t + 'px', width: Math.max(0, r - l) + 'px', height: Math.max(0, b - t) + 'px' });
      racine.classList.remove('tuto-sans-spot');
    } else {
      spot.style.display = 'none';
      racine.classList.add('tuto-sans-spot');
    }
    const texte = e.texte.replace('{moment}', echap(NOMS[planche] || ''));
    racine.querySelector('.tuto-titre').textContent = e.titre;
    racine.querySelector('.tuto-texte').innerHTML = texte + (e.cible ? `<span class="tuto-cible">${e.cible}</span>` : '');
    racine.querySelector('.tuto-compteur').textContent = `${i + 1} / ${etapes.length}`;
    racine.querySelector('.tuto-prec').disabled = i === 0;
    racine.classList.remove('tuto-charge');
    racine.querySelector('.tuto-suiv').textContent = i === etapes.length - 1 ? 'Terminer' : (e.bouton || 'Suivant →');
  }

  function construire() {
    racine = document.createElement('div');
    racine.id = 'tuto';
    racine.className = 'tuto-charge';
    racine.innerHTML = `
      <div class="tuto-voile"></div>
      <div class="tuto-spot"></div>
      <div class="tuto-guide" role="dialog" aria-modal="true" aria-labelledby="tuto-titre">
        <div class="tuto-bulle">
          <button type="button" class="tuto-fermer" aria-label="Fermer le tutoriel">×</button>
          <div class="tuto-titre" id="tuto-titre"></div>
          <div class="tuto-texte"></div>
          <div class="tuto-pied">
            <span class="tuto-compteur"></span>
            <button type="button" class="tuto-passer">Passer</button>
            <button type="button" class="tuto-prec">← Précédent</button>
            <button type="button" class="tuto-suiv">Suivant →</button>
          </div>
        </div>
        <img class="tuto-perso" src="assets/illustrations/guide.svg" alt="">
      </div>`;
    document.body.appendChild(racine);
    racine.querySelector('.tuto-fermer').onclick = fermer;
    racine.querySelector('.tuto-passer').onclick = fermer;
    racine.querySelector('.tuto-prec').onclick = () => { if (i > 0) { i--; montrer(); } };
    racine.querySelector('.tuto-suiv').onclick = () => { if (i < etapes.length - 1) { i++; montrer(); } else fermer(); };
    document.addEventListener('keydown', clavier);
    window.addEventListener('resize', recadrer);
  }

  const recadrer = () => { if (racine) montrer(); };
  function clavier(ev) {
    if (!racine) return;
    if (ev.key === 'Escape') fermer();
    else if (ev.key === 'ArrowRight') racine.querySelector('.tuto-suiv').click();
    else if (ev.key === 'ArrowLeft') racine.querySelector('.tuto-prec').click();
  }

  function fermer() {
    try { localStorage.setItem(CLE_VU, '1'); localStorage.setItem('nav-astuce-vue-v1', '1'); } catch (e) { /* navigation privée */ }
    document.removeEventListener('keydown', clavier);
    window.removeEventListener('resize', recadrer);
    if (racine) racine.remove();
    racine = null;
  }

  // Affiche la planche en entier, calée à gauche, en laissant la droite au guide
  async function ouvrirPlanche(id) {
    if (!window.zoomOnBoard) return;
    const largeur = Math.max(480, innerWidth - 600);
    window.zoomOnBoard(id, { entiere: true, largeur });
    await attendre(1300);
  }

  function lancer() {
    if (racine) fermer();
    document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
    const astuce = document.getElementById('nav-astuce');
    if (astuce) astuce.remove();
    const actuelle = plancheCourante() && window.getPlancheActive ? window.getPlancheActive() : null;
    const planche = NOMS[actuelle] ? actuelle : PLANCHE_DEMO;
    etapes = ETAPES_PLANCHE.slice();
    etapes[0] = Object.assign({}, etapes[0], { avant: () => ouvrirPlanche(planche) });
    i = 0;
    construire();
    montrer();
  }
  window.lancerTutoriel = lancer;

  function init() {
    // Bouton « ? Tutoriel » dans l'en-tête
    const zone = document.getElementById('btn-export-json');
    if (zone && !document.getElementById('btn-tuto')) {
      const b = document.createElement('button');
      b.id = 'btn-tuto';
      b.type = 'button';
      b.className = 'ctrl-btn';
      b.title = 'Comment lire le schéma ?';
      b.innerHTML = '<span class="tuto-rond">?</span> Tutoriel';
      b.onclick = lancer;
      zone.parentNode.insertBefore(b, zone.nextSibling);
    }
    let vu = false;
    try { vu = localStorage.getItem(CLE_VU) === '1'; } catch (e) { vu = true; }
    if (!vu) setTimeout(lancer, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
