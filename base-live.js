// ========================================================
// BASE EN DIRECT — les planches lisent la base Google Sheet validée
// (via le « pont » Apps Script, lecture publique des lignes « Validé »)
//  • libellé : colonne « Libellé sur les planches » (si remplie)
//  • fond gris des dispositifs : colonne « Type » de l'onglet Acteurs
//  • case retirée de la base (archivée, refusée…) : masquée
//  • nouvelle réponse validée (R294 et suivantes) : ajoutée dans la bonne ligne
//  • fiche d'une case (description, public, critères) : window.ficheDeCase(), utilisée
//    par la fenêtre du flyer, la recherche et les exports (seule source des données)
// Si le pont ne répond pas, l'outil garde la dernière version connue,
// ou à défaut le contenu d'origine des planches.
// ========================================================
(function () {
  'use strict';

  const PONT = 'https://script.google.com/macros/s/AKfycbwbqh6QfoWmhpNUB5HbaMK57_D1I8qoJs3t-dRRsxPhfnwyfYRaGLi66ACYicje6N8Gjg/exec';
  const MEMOIRE = 'bdd-parcours-pa';
  const DERNIERE_REPONSE_D_ORIGINE = 293; // R001 à R293 = contenu dessiné à la main dans les planches
  const BLOC_DU_MOMENT = {
    'Maintien à domicile': 'block-besoin-3', 'Filière gériatrique': 'block-besoin-1',
    "Sortie d'hospitalisation": 'block-besoin-2', 'Entrée en établissement': 'block-besoin-4'
  };
  const ONGLET_DU_PREFIXE = { A: 'Acteurs', P: 'Aides et prestations', O: 'Outils' };

  const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  function indexer(base) {
    const idx = {};
    Object.keys(base || {}).forEach(o => (base[o] || []).forEach(l => { if (l.ID) idx[l.ID] = l; }));
    return idx;
  }

  async function charger() {
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const minuterie = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
      const r = await fetch(PONT + '?action=lire', ctrl ? { signal: ctrl.signal } : {});
      if (minuterie) clearTimeout(minuterie);
      const j = await r.json();
      if (!j.ok || !j.base || !(j.base['Acteurs'] || []).length) throw new Error(j.erreur || 'base vide');
      try { localStorage.setItem(MEMOIRE, JSON.stringify({ quand: Date.now(), base: j.base })); } catch (e) { /* sans gravité */ }
      return j.base;
    } catch (e) {
      try { const m = JSON.parse(localStorage.getItem(MEMOIRE) || 'null'); if (m && m.base) return m.base; } catch (x) { /* */ }
      return null;
    }
  }

  // ---- 1. Cases existantes : libellé, type, masquage ----
  function appliquerCases(base, idx) {
    const tailles = { A: (base['Acteurs'] || []).length, P: (base['Aides et prestations'] || []).length, O: (base['Outils'] || []).length };
    document.querySelectorAll('.block-besoin .sch-card').forEach(card => {
      const r = window.reglages && window.reglages.retrouver(card);
      if (!r) return;
      const id = r.id, el = idx[id];
      card.dataset.bddId = id;
      if (!el) {
        // l'élément n'est plus « Validé » dans la base : on le masque (garde-fou : base complète)
        if (tailles[id[0]] >= (id[0] === 'A' ? 50 : 3)) card.classList.add('bdd-masque');
        return;
      }
      card.classList.remove('bdd-masque');
      if (el.Nom) card.title = el.Nom;
      const libelle = String(el['Libellé sur les planches'] || '').trim();
      if (libelle && card.dataset.bddLibelle !== libelle) {
        card.dataset.bddLibelle = libelle;
        card.textContent = libelle;
      }
      if (id[0] === 'A' && el.Type) card.dataset.bddType = el.Type;
    });
  }

  // ---- 2. Nouvelles réponses validées : ajout d'une case dans la ligne du besoin ----
  function ligneDuBesoin(besoin) {
    const bloc = document.getElementById(BLOC_DU_MOMENT[besoin['Moment de vie']]);
    if (!bloc) return null;
    const cible = norm(besoin.Besoin);
    const crits = [...bloc.querySelectorAll('.b5-crit, .b1-crit')];
    const crit = crits.find(c => norm(c.textContent) === cible) || crits.find(c => norm(c.textContent).startsWith(cible));
    return crit ? crit.closest('.b5-row, .b1-row, .rad-row') : null;
  }

  function ajouterApres(voisine, nouvelle, ligne) {
    const parent = voisine.parentElement;
    if (parent && /(^|\s)(b5-col-stack|b1-stack|rad-hopital)(\s|$)/.test(parent.className)) {
      voisine.after(nouvelle);
      return;
    }
    // la case voisine est seule dans sa colonne : on crée une pile pour les deux
    const pile = document.createElement('div');
    pile.className = ligne && ligne.classList.contains('b1-row') ? 'b1-stack' : 'b5-col-stack';
    const col = voisine.style.gridColumn;
    if (col) { pile.style.gridColumn = col; voisine.style.gridColumn = ''; }
    voisine.before(pile);
    pile.append(voisine, nouvelle);
  }

  function ajouterReponses(base, idx) {
    const reponses = base['Réponses'] || [];
    reponses.forEach(rep => {
      const num = parseInt(String(rep.ID).slice(1), 10);
      if (!(num > DERNIERE_REPONSE_D_ORIGINE)) return;
      if (document.querySelector(`[data-bdd-reponse="${rep.ID}"]`)) return;
      const besoin = idx[rep['ID besoin']];
      const idEl = rep['ID acteur, aide ou outil'];
      const el = idx[idEl];
      if (!besoin || !el) return;
      const ligne = ligneDuBesoin(besoin);
      if (!ligne) return;
      // une case de la même ligne, à la même étape, sert de modèle et de point d'ancrage
      const memeEtape = reponses.filter(x => x['ID besoin'] === rep['ID besoin'] && x['Étape du parcours'] === rep['Étape du parcours'] && x.ID !== rep.ID).map(x => x['ID acteur, aide ou outil']);
      const cartes = [...ligne.querySelectorAll('.sch-card')];
      let voisine = cartes.filter(c => memeEtape.indexOf(c.dataset.bddId) !== -1).pop();
      if (!voisine) voisine = cartes[cartes.length - 1];
      if (!voisine) return;
      const nouvelle = voisine.cloneNode(false);
      nouvelle.removeAttribute('id');
      nouvelle.dataset.bddId = idEl;
      nouvelle.dataset.bddReponse = rep.ID;
      nouvelle.classList.add('bdd-ajout');
      nouvelle.textContent = String(el['Libellé sur les planches'] || el.Sigle || el.Nom || idEl).trim();
      nouvelle.title = el.Nom || '';
      if (idEl[0] === 'A' && el.Type) nouvelle.dataset.bddType = el.Type;
      ajouterApres(voisine, nouvelle, ligne);
    });
  }


  // ---- 3. Fiche d'une case, lue dans la base (remplace l'ancien data/structures_data.js) ----
  // Retrouve les éléments de la base reliés à une case : par l'ID déjà posé sur la case,
  // par le libellé (reglages.js) ou par la colonne « Identifiant schéma » de l'onglet Acteurs.
  function elementsDeCase(id, card) {
    const B = window.BDD;
    if (!B) return [];
    if (card && card.dataset && card.dataset.bddId && B.idx[card.dataset.bddId]) return [B.idx[card.dataset.bddId]];
    const trouves = id ? (B.parSchema[id] || []) : [];
    if (trouves.length) return trouves;
    const r = card && window.reglages && window.reglages.retrouver(card);
    return r && B.idx[r.id] ? [B.idx[r.id]] : [];
  }

  function ficheDeCase(id, card) {
    const els = elementsDeCase(id, card);
    if (!els.length) return null;
    const reunir = col => {
      const vus = [];
      els.forEach(e => { const v = String(e[col] || '').trim(); if (v && vus.indexOf(v) === -1) vus.push(v); });
      return vus.join(' / ');
    };
    const seul = els.length === 1 ? els[0] : null;
    return {
      id,
      bddIds: els.map(e => e.ID),
      nom: seul ? String(seul.Nom || '').trim() : '',
      sigle: seul ? String(seul.Sigle || '').trim() : '',
      description: reunir('Description'),
      public_cible: reunir('Public cible'),
      criteres: reunir("Critères d'accès") || reunir('Conditions'),
      contact: reunir('Contact / site')
    };
  }
  window.ficheDeCase = ficheDeCase;

  function indexerSchema(base) {
    const par = {};
    (base['Acteurs'] || []).forEach(l => {
      String(l['Identifiant schéma'] || '').split(',').map(x => x.trim()).filter(Boolean).forEach(i => {
        (par[i] = par[i] || []).push(l);
      });
    });
    return par;
  }

  async function demarrer() {
    const base = await charger();
    if (!base) return;
    const idx = indexer(base);
    window.BDD = { base, idx, parSchema: indexerSchema(base) };
    const appliquer = () => {
      appliquerCases(base, idx);
      ajouterReponses(base, idx);
      if (window.appliquerDispositifs) window.appliquerDispositifs();
    };
    appliquer();
    // les copies faites au chargement (Relais à domicile…) sont reprises ensuite
    setTimeout(appliquer, 1500);
    setTimeout(appliquer, 3500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(demarrer, 300));
  else setTimeout(demarrer, 300);
})();
