// ========================================================
// SORTIE D'HOSPITALISATION — « Retour à domicile sécurisé »
// Ajoute automatiquement une flèche entre deux structures voisines
// d'une même ligne quand il n'y en a pas déjà une.
// ========================================================
(function () {
  'use strict';

  const COULEUR = '#334155';

  // Colonne de départ d'un élément de ligne (lue dans son style « grid-column: 4 / 5 »)
  function colonne(el) {
    const m = (el.getAttribute('style') || '').match(/grid-column:\s*(\d+)\s*\/\s*(\d+)/);
    return m ? [+m[1], +m[2]] : null;
  }

  // Marque les structures suivies d'une flèche (pour leur laisser de la place à droite)
  function preparer(section) {
    section.querySelectorAll('.rad-avant-fleche').forEach(e => e.classList.remove('rad-avant-fleche'));
    const paires = [];
    section.querySelectorAll(':scope > .rad-row').forEach(ligne => {
      const elems = [...ligne.children]
        .map(e => ({ e, c: colonne(e) }))
        .filter(o => o.c && !o.e.classList.contains('b5-crit'))
        .sort((a, b) => a.c[0] - b.c[0]);
      for (let i = 0; i < elems.length - 1; i++) {
        const a = elems[i], b = elems[i + 1];
        if (a.e.classList.contains('b5-arrow-cell') || b.e.classList.contains('b5-arrow-cell')) continue;
        if (!a.e.querySelector('.sch-card') && !a.e.classList.contains('sch-card')) continue;
        a.e.classList.add('rad-avant-fleche');
        paires.push([a.e, b.e]);
      }
    });
    return paires;
  }

  function dessiner() {
    document.querySelectorAll('#block-besoin-2 .rad-section').forEach(section => {
      const paires = preparer(section);
      const rs = section.getBoundingClientRect();
      if (!rs.width || !section.offsetWidth) return;
      const ech = rs.width / section.offsetWidth;

      // Cartes d'un élément (une carte seule, ou les cartes d'une pile)
      const cartes = el => (el.classList.contains('sch-card') ? [el] : [...el.querySelectorAll('.sch-card')])
        .map(c => c.getBoundingClientRect()).filter(r => r.width)
        .map(r => ({ l: (r.left - rs.left) / ech, r: (r.right - rs.left) / ech, t: (r.top - rs.top) / ech, b: (r.bottom - rs.top) / ech }));

      const traits = [];
      paires.forEach(([de, vers]) => {
        const A = cartes(de), B = cartes(vers);
        if (!A.length || !B.length) return;
        const x1 = Math.max(...A.map(r => r.r)), x2 = Math.min(...B.map(r => r.l));
        if (x2 - x1 < 6) return;
        const cy = r => (r.t + r.b) / 2;
        const bas = rs2 => Math.max(...rs2.map(r => r.b)), haut = rs2 => Math.min(...rs2.map(r => r.t));
        let y;
        if (A.length === 1) y = cy(A[0]);
        else if (B.length === 1) y = cy(B[0]);
        else y = (Math.max(haut(A), haut(B)) + Math.min(bas(A), bas(B))) / 2;
        traits.push(`<path d="M${x1 + 1} ${y} H${x2 - 3}" marker-end="url(#rad-pointe)"/>`);
      });

      let svg = section.querySelector(':scope > svg.rad-fleches');
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'rad-fleches');
        svg.setAttribute('aria-hidden', 'true');
        section.appendChild(svg);
      }
      const W = section.offsetWidth, H = section.offsetHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.width = W + 'px';
      svg.style.height = H + 'px';
      svg.innerHTML = `<defs><marker id="rad-pointe" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${COULEUR}"/></marker></defs>` +
        `<g fill="none" stroke="${COULEUR}" stroke-width="2" stroke-linecap="round">${traits.join('')}</g>`;
    });
  }

  let minuterie = null;
  const planifier = d => { clearTimeout(minuterie); minuterie = setTimeout(dessiner, d || 120); };

  function init() {
    document.querySelectorAll('#block-besoin-2 .rad-section').forEach(preparer);
    planifier(300);
    setTimeout(dessiner, 1200);
    setTimeout(dessiner, 2500);
    window.addEventListener('resize', () => planifier(250));
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => planifier(80));
      document.querySelectorAll('#block-besoin-2 .rad-section').forEach(s => ro.observe(s));
    }
    new MutationObserver(() => planifier(350)).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.dessinerFlechesRad = dessiner;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
