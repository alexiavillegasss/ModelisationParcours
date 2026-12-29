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
  // Carte de la couverture (à remplacer par la carte du territoire du DAC Var Ouest si besoin)
  const CARTE = 'assets/carte_dac_var_ouest.jpg';

  // Sortie d'hospitalisation : renvoi + structures propres au retour à domicile, ajoutées pour
  // l'annuaire seulement (le référentiel n'est pas modifié). Sources : site de l'HAD Cap Domicile
  // (elsan.care) et annuaire officiel pour-les-personnes-agees.gouv.fr, vérifiés le 29/12/2026.
  const NOTE_SORTIE = 'Pour organiser le retour à domicile, voir aussi « Maintien à domicile » : CCAS, CLIC, Département du Var, CPAM…';
  const AJOUTS_SORTIE = [
    { titre: 'Hospitalisation à domicile (HAD)', lignes: [
      { nom: 'HAD Cap Domicile', detail: 'Antennes de La Seyne-sur-Mer et de La Garde', contact: '04 28 63 00 00 (standard, 24 h/24)', bassins: ['Toulon', 'La Seyne', 'Hyères'] }
    ] },
    { titre: 'Soins infirmiers à domicile (SSIAD)', lignes: [
      { nom: 'SSIAD Santé et Solidarité du Var – La Seyne-sur-Mer', contact: '04 94 97 78 09', bassins: ['La Seyne'] },
      { nom: 'SSIAD Santé et Solidarité du Var – La Garde', detail: 'Avec équipe spécialisée Alzheimer', contact: '04 94 27 52 52', bassins: ['Toulon'] },
      { nom: 'SSIAD Santé et Solidarité du Var – Hyères', detail: 'Avec équipe spécialisée Alzheimer', contact: '04 94 00 09 12', bassins: ['Hyères'] },
      { nom: 'SSIAD DG Santé – Hyères', contact: '04 94 00 32 12', bassins: ['Hyères'] }
    ] },
    { titre: 'Aide à domicile', lignes: [
      { nom: 'Les services d’aide à domicile du Var, par commune', contact: 'https://www.pour-les-personnes-agees.gouv.fr/annuaire-service-aide-accompagnement-domicile/var-83', bassins: ['Toulon', 'La Seyne', 'Hyères'] }
    ] }
  ];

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
      if (m.cle === "Sortie d'hospitalisation") {
        AJOUTS_SORTIE.forEach(x => {
          const lignes = x.lignes.filter(l => l.bassins.indexOf(b) !== -1).map(l => Object.assign({ id: 'ajout:' + l.nom }, l));
          if (lignes.length) liste.push({ titre: x.titre, lignes });
        });
        return Object.assign({}, m, { besoins: liste, note: NOTE_SORTIE });
      }
      return Object.assign({}, m, { besoins: liste });
    });
    return { sections, sansContact: sansContact.size };
  }

  // ---------- Affichage : dépliant A4 paysage recto-verso, 4 volets par face ----------
  // Face 1 : couverture (volet 1) + 3 volets de contenu
  // Face 2 : dos (volet 1, contacts du DAC) + 3 volets de contenu
  // Pli accordéon (zigzag) : la couverture devant, le dos derrière.
  const li = l => `<li${l.aVerifier ? ' class="an-verif"' : ''}><span class="an-nom">${esc(l.nom)}${l.aVerifier ? ' <em>· à vérifier</em>' : ''}${l.detail ? `<small class="an-detail">${esc(l.detail)}</small>` : ''}</span><span class="an-contact">${contact(l.contact)}</span></li>`;
  const enteteMoment = s => `<header class="an-moment-titre" style="--an-c:${s.couleur}"><img src="${s.icone}" alt=""><div><h2>${esc(s.nom)}</h2><p>${esc(s.sous)}</p></div></header>`;

  function htmlCouverture(nomBassin) {
    return `
      <div class="an-couv">
        <img class="an-couv-logo" src="assets/logo_dac_complet.png" alt="DAC Var Ouest">
        <p class="an-sur">Qui fait quoi ? Qui appeler ?</p>
        <h1>Aides et services pour les personnes âgées</h1>
        <p class="an-bassin">Bassin hospitalier de ${esc(nomBassin)}</p>
        <figure class="an-carte"><img src="${CARTE}" alt="Carte du territoire du DAC Var Ouest"><figcaption>Le territoire du DAC Var Ouest · 84 communes, 3 antennes</figcaption></figure>
        <p class="an-couv-mode">Repérez la <b>situation</b> de la personne, puis le <b>besoin</b> : vous trouverez la structure à contacter.</p>
        <ul class="an-legende">${MOMENTS.map(m => `<li style="--an-c:${m.couleur}">${esc(m.nom)}</li>`).join('')}</ul>
      </div>`;
  }
  function htmlDos(date) {
    return `
      <div class="an-dos">
        <img class="an-dos-logo" src="assets/logo_dac_complet.png" alt="DAC Var Ouest">
        <div class="an-dos-texte">
          <h2>Une situation complexe ?</h2>
          <p>Le <b>DAC Var Ouest</b> (Dispositif d’appui à la coordination) accompagne les professionnels, quel que soit l’âge ou la pathologie de la personne.</p>
        </div>
        <div class="an-dos-tel">${esc(TEL_DAC)}<small>dac-varouest.fr</small></div>
      </div>
      <p class="an-dos-pied"><b>Urgence vitale : 15</b> · Annuaire réalisé à partir du référentiel « Parcours des personnes âgées » du DAC Var Ouest · Version ${esc(date)}</p>`;
  }

  // Liste des « morceaux » à répartir dans les volets
  function morceaux(d) {
    const liste = [];
    d.sections.filter(s => s.besoins.length || s.note).forEach(s => {
      s.besoins.forEach((x, i) => {
        const k = s.cle + '|' + i;
        const tete = (i === 0 ? enteteMoment(s) + (s.note ? `<p class="an-note">${s.note}</p>` : '') : '');
        liste.push({ type: 'besoin', k, couleur: s.couleur, moment: s.nom, titre: x.titre, tete, lignes: x.lignes });
      });
    });
    return liste;
  }

  // Remplit les volets un par un ; renvoie false si tout ne tient pas
  function repartir(volets, liste) {
    volets.forEach(v => { v.innerHTML = ''; });
    let n = 0;
    const deborde = () => volets[n].scrollHeight > volets[n].clientHeight + 1;
    let courant = null;
    // en haut d'une nouvelle page, on rappelle le moment de vie en cours
    const suivant = (tete) => {
      n++;
      if (n >= volets.length) return false;
      if (!tete && courant) volets[n].insertAdjacentHTML('beforeend', `<p class="an-suite-moment" style="--an-c:${courant.couleur}">${esc(courant.moment)} (suite)</p>`);
      return true;
    };
    for (const m of liste) {
      const bloc = (titre, suite, lignes) =>
        `<div class="an-besoin" data-k="${esc(m.k)}" style="--an-c:${m.couleur}">${suite ? '' : m.tete}<h3${suite ? ' class="an-suite"' : ''}>${esc(titre)}${suite ? ' (suite)' : ''}</h3><ul>${lignes.map(li).join('')}</ul></div>`;
      courant = m;
      // titre + première ligne ensemble
      volets[n].insertAdjacentHTML('beforeend', bloc(m.titre, false, m.lignes.slice(0, 1)));
      if (deborde()) {
        volets[n].lastElementChild.remove();
        if (!suivant(m.tete)) return false;
        volets[n].insertAdjacentHTML('beforeend', bloc(m.titre, false, m.lignes.slice(0, 1)));
        if (deborde()) return false;
      }
      for (const l of m.lignes.slice(1)) {
        const ul = volets[n].lastElementChild.querySelector('ul');
        ul.insertAdjacentHTML('beforeend', li(l));
        if (deborde()) {
          ul.lastElementChild.remove();
          if (!suivant(false)) return false;
          volets[n].insertAdjacentHTML('beforeend', bloc(m.titre, true, [l]));
          if (deborde()) return false;
        }
      }
    }
    return true;
  }

  // 4 pages A4 dans l'ordre de lecture : 1 couverture, 2 et 3 l'intérieur, 4 le dos.
  // Pour obtenir le dépliant plié (comme celui de La Réunion), on imprime en mode « Livret ».
  function htmlDepliant(b, d) {
    const nomBassin = (BASSINS.find(x => x.id === b) || BASSINS[0]).nom;
    const date = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const feuille = (n, html) => `<div class="an-echelle"><section class="an-face"><div class="an-volet">${html}</div></section><p class="an-num-page no-print">Page ${n}${n === 1 ? ' · couverture' : n === 4 ? ' · dos' : ''}</p></div>`;
    const contenu = n => `<div class="an-contenu" data-ordre="${n}"></div><span class="an-num">${n}</span>`;
    return `
      ${estDac() && d.sansContact ? `<p class="an-alerte no-print">Espace DAC : <b>${d.sansContact} structure${d.sansContact > 1 ? 's' : ''} sans coordonnées</b> dans ce bassin. À compléter dans la base (onglet Acteurs, colonne « Contact / site »).</p>` : ''}
      <div class="an-pages">
        ${feuille(1, htmlCouverture(nomBassin))}
        ${feuille(2, contenu(2))}
        ${feuille(3, contenu(3))}
        ${feuille(4, '<div class="an-contenu" data-ordre="4"></div>' + htmlDos(date))}
      </div>
      <p class="an-pliage no-print">Impression : 4 pages A4 dans l’ordre. Pour le dépliant plié en deux comme celui de La Réunion : enregistrez en PDF, puis imprimez en mode <b>« Livret »</b> (Adobe Acrobat Reader ou options de l’imprimante) sur du <b>A3</b>, recto-verso.</p>`;
  }

  function afficher() {
    fenetre.querySelectorAll('.an-onglet').forEach(o => {
      const actif = o.dataset.bassin === bassin;
      o.classList.toggle('actif', actif);
      o.setAttribute('aria-pressed', String(actif));
    });
    const corps = fenetre.querySelector('.an-corps');
    const d = donnees(bassin);
    if (!d) {
      corps.innerHTML = `<div class="an-vide"><p><b>La base n'est pas encore chargée.</b></p>
        <p>L'annuaire se construit à partir de la base du DAC. Vérifiez la connexion internet, puis rouvrez l'annuaire dans quelques secondes.</p></div>`;
      return;
    }
    corps.innerHTML = htmlDepliant(bassin, d);
    const volets = [...corps.querySelectorAll('.an-contenu')].sort((x, y) => x.dataset.ordre - y.dataset.ordre);
    const liste = morceaux(d);
    // on réduit un peu le texte si tout ne tient pas dans les 6 volets
    let taille = 150;
    corps.style.setProperty('--an-taille', taille + '%');
    while (!repartir(volets, liste) && taille > 90) {
      taille -= 5;
      corps.style.setProperty('--an-taille', taille + '%');
    }
    // place libre en fin de livret : un espace « Mes contacts » à compléter à la main
    const dernier = volets[volets.length - 1];
    dernier.insertAdjacentHTML('beforeend', `<div class="an-notes"><h2>Mes contacts</h2><p>Médecin traitant, infirmier, pharmacie, aide à domicile…</p>${'<div class="an-ligne"></div>'.repeat(14)}</div>`);
    const notes = dernier.lastElementChild;
    while (dernier.scrollHeight > dernier.clientHeight + 1 && notes.querySelector('.an-ligne')) notes.querySelector('.an-ligne').remove();
    if (notes.querySelectorAll('.an-ligne').length < 3) notes.remove();
    mettreALEchelle();
    fenetre.querySelector('.an-defile').scrollTop = 0;
  }

  // À l'écran, les faces (297 mm) sont réduites pour tenir dans la fenêtre
  function mettreALEchelle() {
    if (!fenetre) return;
    const zone = fenetre.querySelector('.an-corps');
    const largeur = zone.clientWidth >= 700 ? zone.clientWidth / 2 - 10 : zone.clientWidth - 4; // 2 pages par ligne
    zone.querySelectorAll('.an-echelle').forEach(e => {
      const face = e.firstElementChild;
      const k = Math.min(1, largeur / face.offsetWidth);
      face.style.transform = `scale(${k})`;
      e.style.width = (face.offsetWidth * k) + 'px';
      e.style.height = (face.offsetHeight * k + 24) + 'px';
    });
  }
  window.addEventListener('resize', mettreALEchelle);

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
