// ========================================================
// ANNUAIRE « Qui appeler ? » — plaquette à imprimer, par bassin hospitalier
// - Construit à partir de la base Google Sheet (onglets Besoins, Réponses, Acteurs),
//   donc toujours à jour (sauf les listes COMMUNES et CPTS_BASSIN, pour les CCAS et les CPTS).
// - Classement : moment de vie → besoin du référentiel → structures (nom + contact).
// - Chaque structure n'apparaît qu'UNE fois, au premier besoin où elle répond.
// - Le CCAS et la CPTS sont remplacés, au premier besoin où ils apparaissent, par la liste
//   des CCAS des communes du bassin et des CPTS du bassin (listes COMMUNES et CPTS_BASSIN).
// - Une structure apparaît si sa colonne « Bassin(s) hospitalier(s) » contient
//   le bassin choisi, ou « Tous les bassins ».
// - Coordonnées : colonne « Contact / site » de l'onglet Acteurs.
// - Seules les structures qu'on peut appeler : colonne « Dans l'annuaire » (Oui / Non) de l'onglet Acteurs.
// - Le CLIC est remplacé par la liste des CLIC du bassin (clic_module.js), avec leur téléphone.
// - Statut « À vérifier » : visible seulement en Espace DAC (avec la mention « à vérifier »).
// - « Entrée en établissement » : une ligne par besoin, « besoin → structure(s) ».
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
    { cle: 'Entrée en établissement', nom: 'Entrée en établissement', sous: "Quand le domicile n'est plus possible", icone: 'assets/illustrations/etablissement.svg', couleur: '#73BED7',
      // Pas de liste d'établissements : renvoi vers la page EHPAD du site du DAC Var Ouest
      renvoi: { titre: 'Trouver un EHPAD sur le territoire', nom: 'La liste des EHPAD du territoire, par commune, avec leur fiche ViaTrajectoire', url: 'https://dac-varouest.fr/index.php/ressources/minformer/ehpad/', chemin: 'dac-varouest.fr › Ressources › M’informer › EHPAD' } }
  ];
  const BASSINS = [
    { id: 'Toulon', nom: 'Toulon' },
    { id: 'La Seyne', nom: 'La Seyne-sur-Mer' },
    { id: 'Hyères', nom: 'Hyères' }
  ];

  let fenetre = null;
  let bassin = 'Toulon';

  const estDac = () => document.body.classList.contains('espace-dac');
  const dansBassin = (acteur, b) => {
    const v = String(acteur['Bassin(s) hospitalier(s)'] || '').toLowerCase();
    return !v || v.indexOf('tous') !== -1 || v.split(/\s*,\s*/).indexOf(b.toLowerCase()) !== -1;
  };
  const nomActeur = a => {
    const nom = String(a.Nom || '').trim(), sigle = String(a.Sigle || '').trim();
    return sigle && nom.toLowerCase().indexOf(sigle.toLowerCase()) === -1 ? `${nom} (${sigle})` : nom || sigle || a.ID;
  };
  // Une structure découpée en services (« ARCA Sud : Formations », « ARCA Sud : Information… »)
  // n'apparaît qu'une fois, sous son nom principal (« ARCA Sud »).
  // Exception : les offres réellement différentes pour la personne restent détaillées.
  const GARDER_DETAIL = ['EHPAD', 'Plateforme de répit', 'Service autonomie à domicile - Aide et soins'];
  const NOMS_PRINCIPAUX = { 'SIAO-115': 'SIAO 115', 'SIAO - 115': 'SIAO 115', 'Département du Var': 'Département du Var (Conseil départemental)',
    'Communauté 360 Niveau 1': 'Communauté 360', 'Communauté 360 Niveau 2': 'Communauté 360' };
  const nomPrincipal = a => {
    const nom = String(a.Nom || '').trim();
    const i = nom.indexOf(' : ');
    if (i === -1) return NOMS_PRINCIPAUX[nom] || null;
    const tete = nom.slice(0, i).trim();
    if (GARDER_DETAIL.indexOf(tete) !== -1) return null;
    return NOMS_PRINCIPAUX[tete] || tete;
  };
  // « Contact / site » : les liens deviennent cliquables (affichés sans https://)
  const contact = t => {
    // « 04 94 14 50 00 (standard CHITS) » : la précision entre parenthèses passe en petit dessous
    const m = String(t || '').match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    const lien = x => esc(x).replace(/(https?:\/\/[^\s–,;]+)/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</a>`); // on affiche seulement le site
    return m && m[1].indexOf('(') === -1 ? `${lien(m[1])}<small class="an-detail">${esc(m[2])}</small>` : lien(t);
  };

  // ---------- CCAS et CPTS du bassin ----------
  // Communes par bassin : onglet « Territoires » du Google Sheet. Les communes notées
  // « Bassin de La Seyne ? » y sont rangées ici dans le bassin de La Seyne-sur-Mer.
  const COMMUNES = {
    'Toulon': ['Toulon', 'La Garde', 'La Valette-du-Var', 'Le Pradet', 'Le Revest-les-Eaux', 'La Cadière-d’Azur', 'Le Beausset', 'Le Castellet', 'Signes', 'Riboux', 'Évenos', 'Belgentier', 'La Farlède', 'Solliès-Pont', 'Solliès-Toucas', 'Solliès-Ville'],
    'La Seyne': ['La Seyne-sur-Mer', 'Six-Fours-les-Plages', 'Saint-Mandrier-sur-Mer', 'Ollioules', 'Sanary-sur-Mer', 'Bandol', 'Saint-Cyr-sur-Mer'],
    'Hyères': ['Hyères', 'Carqueiranne', 'La Crau', 'La Londe-les-Maures', 'Bormes-les-Mimosas', 'Le Lavandou', 'Collobrières', 'Pierrefeu-du-Var', 'Cuers']
  };
  // Téléphones des CCAS : annuaire officiel pour-les-personnes-agees.gouv.fr (CCAS du Var,
  // source Ma Boussole Aidants, vérifié le 29/12/2026). Riboux : pas de CCAS référencé.
  const TEL_CCAS = {
    'Toulon': '04 94 24 65 11', 'La Garde': '04 94 21 81 32', 'La Valette-du-Var': '04 94 61 90 90', 'Le Pradet': '04 94 08 08 58',
    'Le Revest-les-Eaux': '04 94 98 19 90', 'La Cadière-d’Azur': '04 94 90 10 02', 'Le Beausset': '04 94 98 55 75', 'Le Castellet': '04 94 98 57 90',
    'Signes': '04 94 25 30 80', 'Évenos': '04 94 98 50 86', 'Belgentier': '04 94 33 13 00', 'La Farlède': '04 94 27 85 84',
    'Solliès-Pont': '04 94 13 88 90', 'Solliès-Toucas': '04 94 28 90 47', 'Solliès-Ville': '04 94 13 80 30',
    'La Seyne-sur-Mer': '04 94 96 97 18', 'Six-Fours-les-Plages': '04 94 34 94 50', 'Saint-Mandrier-sur-Mer': '04 94 11 24 56',
    'Ollioules': '04 94 30 41 25', 'Sanary-sur-Mer': '04 94 88 50 70', 'Bandol': '04 94 29 18 60', 'Saint-Cyr-sur-Mer': '04 94 32 01 79',
    'Hyères': '04 94 00 78 85', 'Carqueiranne': '04 94 12 34 30', 'La Crau': '04 94 01 56 80', 'La Londe-les-Maures': '04 94 01 55 39',
    'Bormes-les-Mimosas': '04 94 05 34 50', 'Le Lavandou': '04 94 14 41 45', 'Collobrières': '04 94 13 83 83',
    'Pierrefeu-du-Var': '04 94 13 53 28', 'Cuers': '04 94 13 50 70'
  };
  // Téléphones des CLIC sans numéro dans clic_module.js (annuaire CNSA / livret du CLIC)
  const TEL_CLIC = { 'clic-vallee-gapeau': '04 94 33 10 62', 'ccas-la-seyne': '04 94 06 97 04' };
  const TEL_DAC = '04 94 35 32 01';

  // CPTS par bassin : même répartition que les cartes (bassin.js)
  const CPTS_BASSIN = {
    'Toulon': ['cpts-toulon-littoral', 'cpts-vallee-gapeau', 'cpts-var-provence-med', 'cpts-lsto'],
    'La Seyne': ['cpts-lsto', 'cpts-var-ouest'],
    'Hyères': ['cpts-var-provence-med']
  };
  // Ces deux structures « génériques » sont remplacées par la liste de celles du bassin
  const estCcas = a => /^ccas$/i.test(String(a.Sigle || '').trim()) || /^centre communal d.action sociale$/i.test(String(a.Nom || '').trim());
  // le DAC lui-même est cité en pied de plaquette (« Une situation complexe ? »)
  const estDacActeur = a => /^dac$/i.test(String(a.Sigle || '').trim()) || /^dispositif d.appui à la coordination/i.test(String(a.Nom || '').trim());
  const estClic = a => /^clic$/i.test(String(a.Sigle || '').trim()) || /^centre local d.i.?n?formation et (de )?coordination/i.test(String(a.Nom || '').trim());
  const clicsDuBassin = b => (window.CLIC_LISTE || []).filter(c => String(c.bassin || '').indexOf(b) === 0);
  const estCpts = a => /^cpts$/i.test(String(a.Sigle || '').trim()) || /^communaut[ée] professionnelle territoriale de sant[ée]$/i.test(String(a.Nom || '').trim());

  // ---------- Construction des données ----------
  // Chaque structure n'apparaît qu'UNE fois : au premier besoin où elle répond
  // (dans l'ordre des moments de vie).
  function donnees(b) {
    const base = window.BDD && window.BDD.base;
    if (!base) return null;
    const acteurs = {};
    (base['Acteurs'] || []).forEach(a => { acteurs[a.ID] = a; });
    const reponses = base['Réponses'] || [];
    const tousBesoins = base['Besoins'] || [];
    const voirAVerifier = estDac();
    const sansContact = new Set();
    const garder = a => {
      if (!a || !dansBassin(a, b) || estDacActeur(a)) return false;
      // Seulement les structures qu'on appelle : colonne « Dans l'annuaire » = Oui
      // (si la colonne est vide : on écarte les professionnels, ex. « Juge des tutelles »)
      const choix = String(a["Dans l'annuaire"] || '').trim().toLowerCase();
      if (choix === 'non' || (!choix && a.Type === 'Professionnel')) return false;
      return String(a.Statut || '').trim() !== 'À vérifier' || voirAVerifier;
    };

    const places = new Set();
    const sections = MOMENTS.map(m => {
      const besoins = tousBesoins.filter(x => String(x['Moment de vie']).trim() === m.cle);
      const liste = besoins.map(bes => {
        const lignes = [];
        reponses.filter(r => r['ID besoin'] === bes.ID).forEach(r => {
          const a = acteurs[r['ID acteur, aide ou outil']];
          if (!garder(a)) return;
          // CCAS et CPTS : à leur première apparition, la liste de ceux du bassin
          if (estClic(a) && clicsDuBassin(b).length) {
            if (places.has('liste:clic')) return;
            places.add('liste:clic');
            clicsDuBassin(b).forEach(c => lignes.push({ id: 'liste:clic' + c.id, nom: c.nom, detail: c.secteur || '', contact: (c.infos && c.infos.tel) || TEL_CLIC[c.id] || '' }));
            return;
          }
          if (estCcas(a) || estCpts(a)) {
            const cle = estCcas(a) ? 'liste:ccas' : 'liste:cpts';
            if (places.has(cle)) return;
            places.add(cle);
            if (estCcas(a)) (COMMUNES[b] || []).forEach(c => lignes.push({ id: cle + c, nom: 'CCAS ' + (/^Le /.test(c) ? 'du ' + c.slice(3) : /^Les /.test(c) ? 'des ' + c.slice(4) : /^[AEIOUYÉÈÊÂÎÔH]/i.test(c) ? 'd’' + c : 'de ' + c), contact: TEL_CCAS[c] || '' }));
            else (typeof CPTS_DATA_OFFICIAL !== 'undefined' ? CPTS_BASSIN[b] || [] : []).map(id => CPTS_DATA_OFFICIAL[id]).filter(Boolean)
              .forEach(c => lignes.push({ id: cle + c.name, nom: c.name, detail: c.territoire, contact: '' }));
            return;
          }
          const principal = nomPrincipal(a);
          const cle = 'nom:' + (principal || nomActeur(a)).toLowerCase(); // une seule ligne par nom affiché
          if (places.has(cle)) return;
          places.add(cle);
          // contact : celui du service, ou à défaut celui d'un autre service de la même structure
          let tel = String(a['Contact / site'] || '').trim();
          if (!tel && principal) {
            const frere = Object.values(acteurs).find(x => nomPrincipal(x) === principal && String(x['Contact / site'] || '').trim());
            if (frere) tel = String(frere['Contact / site']).trim();
          }
          if (!tel) sansContact.add(cle);
          lignes.push({ id: cle, nom: principal || nomActeur(a), contact: tel,
            aVerifier: String(a.Statut || '').trim() === 'À vérifier' });
        });
        return { titre: String(bes.Besoin || '').trim(), lignes };
      }).filter(x => x.lignes.length);
      if (m.renvoi) return Object.assign({}, m, { besoins: [{ titre: m.renvoi.titre, lignes: [{ id: 'renvoi', nom: m.renvoi.nom, detail: m.renvoi.chemin, contact: m.renvoi.url }] }] });
      return Object.assign({}, m, { besoins: liste });
    });
    return { sections, sansContact: sansContact.size };
  }

  // ---------- Affichage ----------
  const htmlLignes = lignes => `<ul>${lignes.map(l => `<li${l.aVerifier ? ' class="an-verif"' : ''}><span class="an-nom">${esc(l.nom)}${l.aVerifier ? ' <em>· à vérifier</em>' : ''}${l.detail ? `<small class="an-detail">${esc(l.detail)}</small>` : ''}</span><span class="an-contact">${contact(l.contact)}</span></li>`).join('')}</ul>`;


  function htmlPlaquette(b) {
    const d = donnees(b);
    const nomBassin = (BASSINS.find(x => x.id === b) || BASSINS[0]).nom;
    if (!d) {
      return `<div class="an-vide"><p><b>La base n'est pas encore chargée.</b></p>
        <p>L'annuaire se construit à partir de la base du DAC. Vérifiez la connexion internet, puis rouvrez l'annuaire dans quelques secondes.</p></div>`;
    }
    const date = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const sections = d.sections.filter(s => s.besoins.length).map(s => `
      <section class="an-moment" style="--an-c:${s.couleur}">
        <header class="an-moment-titre">
          <img src="${s.icone}" alt="">
          <div><h2>${esc(s.nom)}</h2><p>${esc(s.sous)}</p></div>
        </header>
        ${s.compact
          ? `<ul class="an-compact">${s.besoins.map(x => `<li><span class="an-sous">${esc(x.titre)}</span><span class="an-nom">${x.lignes.map(l => esc(l.nom) + (l.contact ? ` <b>${contact(l.contact)}</b>` : '') + (l.aVerifier ? ' <em>· à vérifier</em>' : '')).join(' · ')}</span></li>`).join('')}</ul>`
          : s.besoins.map(x => `
          <div class="an-besoin">
            <h3>${esc(x.titre)}</h3>
            ${htmlLignes(x.lignes)}
          </div>`).join('')}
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
        <p class="an-intro">Repérez la <b>situation</b> de la personne âgée, puis le <b>besoin</b> : vous trouverez la structure à contacter.</p>
        ${estDac() && d.sansContact ? `<p class="an-alerte no-print">Espace DAC : <b>${d.sansContact} structure${d.sansContact > 1 ? 's' : ''} sans coordonnées</b> dans ce bassin. À compléter dans la base (onglet Acteurs, colonne « Contact / site »).</p>` : ''}
        <div class="an-colonnes">${sections}</div>
        <footer class="an-pied">
          <span>Plaquette réalisée à partir du référentiel Parcours PA du DAC Var Ouest · Version ${esc(date)}</span>
          <span>Une situation complexe ? Contactez le <b>DAC Var Ouest</b> : <b>${TEL_DAC}</b></span>
        </footer>
      </article>`;
  }

  function afficher() {
    fenetre.querySelectorAll('.an-onglet').forEach(o => {
      const actif = o.dataset.bassin === bassin;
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
          <div class="an-onglets" role="group" aria-label="Bassin hospitalier">
            ${BASSINS.map(b => `<button type="button" class="an-onglet" data-bassin="${b.id}">${b.nom}</button>`).join('')}
          </div>
          <button type="button" class="an-btn an-btn-main" data-imprimer>🖨 Imprimer / PDF</button>
          <button type="button" class="an-fermer" aria-label="Fermer">×</button>
        </div>
        <div class="an-defile"><div class="an-corps"></div></div>
      </div>`;
    document.body.appendChild(fenetre);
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
