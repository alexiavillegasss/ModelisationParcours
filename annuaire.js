// ========================================================
// ANNUAIRE « Qui appeler ? » — plaquette à imprimer, par bassin hospitalier
// - Construit à partir de la base Google Sheet (onglets Besoins, Réponses, Acteurs),
//   donc toujours à jour : rien n'est écrit à la main ici.
// - Classement : moment de vie → besoin du référentiel → structures (nom + contact).
// - Une structure apparaît si sa colonne « Bassin(s) hospitalier(s) » contient
//   le bassin choisi, ou « Tous les bassins ».
// - Coordonnées : colonne « Contact / site » de l'onglet Acteurs.
// - Statut « À vérifier » : visible seulement en Espace DAC (avec la mention « à vérifier »).
// - Un besoin de « Sortie d'hospitalisation » qui a exactement les mêmes contacts
//   qu'un besoin déjà listé n'est pas répété : un renvoi le remplace.
// - Deux versions (choix dans la barre, mémorisé) :
//   Version 1 = un sous-titre par besoin ;
//   Version 2 = un sous-titre par thématique (colonne « Catégorie / thématique »),
//   les besoins en petit dessous. Quelques thématiques sont renommées ou réunies
//   pour la plaquette (THEMES_V2) ; la base n'est pas modifiée.
// ========================================================
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Les 4 moments de vie, dans l'ordre du parcours (« Filière gériatrique » = nom dans le Google Sheet)
  const MOMENTS = [
    { cle: 'Maintien à domicile', nom: 'Maintien à domicile', sous: 'La personne vit chez elle et a besoin de soutien', icone: 'assets/illustrations/domicile.svg', couleur: '#F8B52F' },
    { cle: 'Filière gériatrique', nom: "Accès à l'offre de soin de la filière gériatrique", sous: "Elle a besoin d'une offre de soins", icone: 'assets/illustrations/filiere.svg', couleur: '#3766AE' },
    { cle: "Sortie d'hospitalisation", nom: "Sortie d'hospitalisation", sous: 'Elle rentre chez elle après une hospitalisation', icone: 'assets/illustrations/ambulance.svg', couleur: '#EA5F45' },
    { cle: 'Entrée en établissement', nom: 'Entrée en établissement', sous: "Quand le domicile n'est plus possible", icone: 'assets/illustrations/etablissement.svg', couleur: '#73BED7' }
  ];
  const BASSINS = [
    { id: 'Toulon', nom: 'Toulon' },
    { id: 'La Seyne', nom: 'La Seyne-sur-Mer' },
    { id: 'Hyères', nom: 'Hyères' }
  ];

  // Version 2 : libellés de thématiques plus lisibles / réunis (affichage seulement)
  const THEMES_V2 = {
    'Filière gériatrique': {
      'Hospitalisation programmée': 'Hospitalisation',
      'Hospitalisation non programmée': 'Hospitalisation',
      'Avis gériatrique ou spécialisé': 'Avis et expertises spécialisés',
      'Oncogériatrie': 'Avis et expertises spécialisés',
      'Handicap': 'Avis et expertises spécialisés',
      'Santé mentale': 'Avis et expertises spécialisés'
    },
    'Entrée en établissement': {
      '60 ans et +': 'Personnes de 60 ans et plus',
      '65 ans et +': 'Personnes âgées en précarité (65 ans et plus)',
      'PHV 50 ans et +': 'Personnes handicapées vieillissantes (50 ans et plus)',
      'Types de lits en EHPAD': 'Les types d’accueil en EHPAD'
    }
  };
  const themeV2 = (moment, theme) => {
    const t = THEMES_V2[moment] || {};
    const cle = Object.keys(t).find(k => theme === k || theme.indexOf(k) === 0);
    return cle ? t[cle] : theme;
  };

  let fenetre = null;
  let bassin = 'Toulon';
  let version = '1';
  try { version = localStorage.getItem('annuaire-version') === '2' ? '2' : '1'; } catch (e) { /* */ }

  const estDac = () => document.body.classList.contains('espace-dac');
  const dansBassin = (acteur, b) => {
    const v = String(acteur['Bassin(s) hospitalier(s)'] || '').toLowerCase();
    return !v || v.indexOf('tous') !== -1 || v.split(/\s*,\s*/).indexOf(b.toLowerCase()) !== -1;
  };
  const nomActeur = a => {
    const nom = String(a.Nom || '').trim(), sigle = String(a.Sigle || '').trim();
    return sigle && nom.toLowerCase().indexOf(sigle.toLowerCase()) === -1 ? `${nom} (${sigle})` : nom || sigle || a.ID;
  };
  // « Contact / site » : les liens deviennent cliquables (affichés sans https://)
  const contact = t => esc(t).replace(/(https?:\/\/[^\s–,;]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>`);

  // ---------- Construction des données ----------
  function donnees(b) {
    const base = window.BDD && window.BDD.base;
    if (!base) return null;
    const acteurs = {};
    (base['Acteurs'] || []).forEach(a => { acteurs[a.ID] = a; });
    const reponses = base['Réponses'] || [];
    const voirAVerifier = estDac();
    const sansContact = new Set();

    const sections = MOMENTS.map(m => {
      const besoins = (base['Besoins'] || []).filter(x => String(x['Moment de vie']).trim() === m.cle);
      const liste = besoins.map(bes => {
        const vus = new Set();
        const lignes = [];
        reponses.filter(r => r['ID besoin'] === bes.ID).forEach(r => {
          const a = acteurs[r['ID acteur, aide ou outil']];
          if (!a || vus.has(a.ID) || !dansBassin(a, b)) return;
          const aVerifier = String(a.Statut || '').trim() === 'À vérifier';
          if (aVerifier && !voirAVerifier) return;
          vus.add(a.ID);
          if (!String(a['Contact / site'] || '').trim()) sansContact.add(a.ID);
          lignes.push({ id: a.ID, nom: nomActeur(a), contact: String(a['Contact / site'] || '').trim(), aVerifier });
        });
        return { titre: String(bes.Besoin || '').trim(), theme: String(bes['Catégorie / thématique'] || '').trim(), lignes };
      }).filter(x => x.lignes.length);
      return Object.assign({}, m, { besoins: liste });
    });

    // Pas de doublon : même besoin, mêmes contacts qu'un moment déjà listé → renvoi
    const dejaVus = {};
    sections.forEach(s => {
      s.renvois = [];
      s.besoins = s.besoins.filter(x => {
        const cle = x.titre.toLowerCase() + '|' + x.lignes.map(l => l.id).sort().join(',');
        if (dejaVus[cle]) { s.renvois.push({ titre: x.titre, vers: dejaVus[cle] }); return false; }
        dejaVus[cle] = s.nom;
        return true;
      });
    });
    return { sections, sansContact: sansContact.size };
  }

  // ---------- Affichage ----------
  const htmlLignes = lignes => `<ul>${lignes.map(l => `<li${l.aVerifier ? ' class="an-verif"' : ''}><span class="an-nom">${esc(l.nom)}${l.aVerifier ? ' <em>· à vérifier</em>' : ''}</span><span class="an-contact">${contact(l.contact)}</span></li>`).join('')}</ul>`;

  // Version 2 : thématique en sous-titre, besoins en petit dessous
  function htmlThemes(s) {
    const groupes = [];
    s.besoins.forEach(x => {
      const nom = themeV2(s.cle, x.theme || x.titre);
      let g = groupes.find(y => y.nom === nom);
      if (!g) { g = { nom, besoins: [] }; groupes.push(g); }
      g.besoins.push(x);
    });
    return groupes.map(g => {
      // peu de structures par besoin : une ligne « besoin → structures »
      const seul = g.besoins.length === 1 && g.besoins[0].titre.toLowerCase() === g.nom.toLowerCase();
      const compact = !seul && g.besoins.every(x => x.lignes.length <= 2 && x.lignes.every(l => !l.contact));
      return `<div class="an-besoin an-theme">
        <h3>${esc(g.nom)}</h3>
        ${compact
          ? `<ul class="an-compact">${g.besoins.map(x => `<li><span class="an-sous">${esc(x.titre)}</span><span class="an-nom">${x.lignes.map(l => esc(l.nom) + (l.aVerifier ? ' <em>· à vérifier</em>' : '')).join(' · ')}</span></li>`).join('')}</ul>`
          : g.besoins.map(x => `${seul ? '' : `<h4>${esc(x.titre)}</h4>`}${htmlLignes(x.lignes)}`).join('')}
      </div>`;
    }).join('');
  }
  function htmlPlaquette(b) {
    const d = donnees(b);
    const nomBassin = (BASSINS.find(x => x.id === b) || BASSINS[0]).nom;
    if (!d) {
      return `<div class="an-vide"><p><b>La base n'est pas encore chargée.</b></p>
        <p>L'annuaire se construit à partir de la base du DAC. Vérifiez la connexion internet, puis rouvrez l'annuaire dans quelques secondes.</p></div>`;
    }
    const date = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const sections = d.sections.filter(s => s.besoins.length || s.renvois.length).map(s => `
      <section class="an-moment" style="--an-c:${s.couleur}">
        <header class="an-moment-titre">
          <img src="${s.icone}" alt="">
          <div><h2>${esc(s.nom)}</h2><p>${esc(s.sous)}</p></div>
        </header>
        ${version === '2' ? htmlThemes(s) : s.besoins.map(x => `
          <div class="an-besoin">
            <h3>${esc(x.titre)}</h3>
            ${htmlLignes(x.lignes)}
          </div>`).join('')}
        ${s.renvois.length ? `<p class="an-renvoi"><b>Mêmes contacts que dans « ${esc(s.renvois[0].vers)} » pour :</b> ${s.renvois.map(r => esc(r.titre)).join(' · ')}.</p>` : ''}
      </section>`).join('');

    return `
      <article class="an-page">
        <header class="an-entete">
          <div>
            <p class="an-sur">Qui fait quoi ? Qui appeler ?</p>
            <h1>Aides et services pour les personnes âgées</h1>
            <p class="an-bassin">Bassin hospitalier de ${esc(nomBassin)}</p>
          </div>
          <img class="an-logo" src="assets/logo_dac_complet.png" alt="DAC Var Ouest">
        </header>
        <p class="an-intro">Les structures sont classées par <b>moment de vie</b> de la personne âgée, puis par <b>besoin</b>, comme dans le référentiel « Parcours des personnes âgées » du DAC Var Ouest.</p>
        ${estDac() && d.sansContact ? `<p class="an-alerte no-print">Espace DAC : <b>${d.sansContact} structure${d.sansContact > 1 ? 's' : ''} sans coordonnées</b> dans ce bassin. À compléter dans la base (onglet Acteurs, colonne « Contact / site »).</p>` : ''}
        <div class="an-colonnes">${sections}</div>
        <footer class="an-pied">
          <span>Plaquette réalisée à partir du référentiel Parcours PA du DAC Var Ouest · Version ${esc(date)}</span>
          <span>Une situation complexe ? Contactez le <b>DAC Var Ouest</b>.</span>
        </footer>
      </article>`;
  }

  function afficher() {
    fenetre.querySelectorAll('.an-onglet').forEach(o => {
      const actif = o.dataset.bassin === bassin;
      o.classList.toggle('actif', actif);
      o.setAttribute('aria-pressed', String(actif));
    });
    fenetre.querySelectorAll('.an-version').forEach(o => {
      const actif = o.dataset.version === version;
      o.classList.toggle('actif', actif);
      o.setAttribute('aria-pressed', String(actif));
    });
    fenetre.querySelector('.an-corps').innerHTML = htmlPlaquette(bassin);
    fenetre.querySelector('.an-defile').scrollTop = 0;
  }

  function construire() {
    fenetre = document.createElement('div');
    fenetre.id = 'annuaire';
    fenetre.hidden = true;
    fenetre.innerHTML = `
      <div class="an-fenetre" role="dialog" aria-modal="true" aria-label="Annuaire">
        <div class="an-barre">
          <span class="an-barre-titre">📒 Annuaire</span>
          <div class="an-versions" role="group" aria-label="Version de l'annuaire">
            <button type="button" class="an-version" data-version="1" title="Un sous-titre par besoin">Annuaire 1 · par besoin</button>
            <button type="button" class="an-version" data-version="2" title="Un sous-titre par thématique, les besoins regroupés dessous">Annuaire 2 · par thématique</button>
          </div>
          <div class="an-onglets" role="group" aria-label="Bassin hospitalier">
            ${BASSINS.map(b => `<button type="button" class="an-onglet" data-bassin="${b.id}">${b.nom}</button>`).join('')}
          </div>
          <button type="button" class="an-btn an-btn-main" data-imprimer>🖨 Imprimer / PDF</button>
          <button type="button" class="an-fermer" aria-label="Fermer">×</button>
        </div>
        <div class="an-defile"><div class="an-corps"></div></div>
      </div>`;
    document.body.appendChild(fenetre);
    fenetre.querySelectorAll('.an-version').forEach(o => { o.onclick = () => {
      version = o.dataset.version;
      try { localStorage.setItem('annuaire-version', version); } catch (e) { /* */ }
      afficher();
    }; });
    fenetre.querySelectorAll('.an-onglet').forEach(o => { o.onclick = () => { bassin = o.dataset.bassin; afficher(); }; });
    fenetre.querySelector('.an-fermer').onclick = fermer;
    fenetre.querySelector('[data-imprimer]').onclick = imprimer;
    fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && fenetre && !fenetre.hidden) fermer(); });
  }

  function ouvrir() {
    if (!fenetre) construire();
    const b = document.body.dataset.bassin;
    if (BASSINS.some(x => x.id === b)) bassin = b;
    fenetre.hidden = false;
    document.body.classList.add('annuaire-ouvert');
    afficher();
    fenetre.querySelector('.an-fermer').focus();
  }
  function fermer() {
    if (!fenetre || fenetre.hidden) return;
    fenetre.hidden = true;
    document.body.classList.remove('annuaire-ouvert');
  }
  function imprimer() {
    document.body.classList.add('an-impression');
    const fin = () => { document.body.classList.remove('an-impression'); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    window.print();
    setTimeout(fin, 1500);
  }
  window.ouvrirAnnuaire = ouvrir;
  window.fermerAnnuaire = fermer;

  function init() {
    const orienter = $('btn-toggle-wizard');
    if (orienter && !$('btn-annuaire')) {
      const b = document.createElement('button');
      b.id = 'btn-annuaire';
      b.type = 'button';
      b.className = 'ctrl-btn';
      b.title = 'Annuaire à imprimer : qui appeler, par moment de vie';
      b.innerHTML = '<span aria-hidden="true">📒</span> Annuaire';
      b.onclick = ouvrir;
      orienter.after(b);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
