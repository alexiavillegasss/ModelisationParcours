// ========================================================
// TUTORIEL : une guide (une professionnelle du DAC) explique comment lire une planche.
// - Se lance depuis l'écran d'accueil ou avec le bouton « ? Tutoriel ».
// - Les étapes siDac (fiche actions communes, priorisation) ne s'affichent qu'en Espace DAC.
// - Chaque étape éclaire une zone de l'écran (spot) et affiche une bulle.
// - La planche s'ouvre en plein écran, puis le guide zoome sur les besoins, les étapes
//   et les thématiques (il en ouvre une pour montrer qu'elles se déplient).
// - Une souris virtuelle se déplace et « clique » pour montrer les gestes à faire.
// - Ordre : accueil (bassin, recherche) → planche (besoins, étapes, légende, thématiques,
//   Mémo DAC, fiche actions communes, flyer/CASSI, fiche articulation) → orienter par besoin
//   → proposer une modification.
// - Pour modifier les textes : tableaux ETAPES_ACCUEIL et ETAPES_PLANCHE ci-dessous.
// ========================================================
(function () {
  'use strict';

  const CLE_VU = 'tuto-vu-v1';
  const PLANCHE_DEMO = 'block-besoin-3'; // planche ouverte si on part de la vue d'ensemble

  const NOMS = {
    'block-besoin-3': 'Maintien à domicile',
    'block-besoin-1': 'Accès à l\'offre de soin de la filière gériatrique',
    'block-besoin-2': "Sortie d'hospitalisation",
    'block-besoin-4': 'Entrée en établissement'
  };

  // Zones à éclairer dans une planche (les classes changent selon la planche)
  const SEL = {
    besoins: '.b5-crit, .b1-crit, .b4-profil-col',
    acteurs: '.b5-ch-pill, .b1-ch-pill, .b4-hdr-pill',
    bandeaux: '.theme-repliable.theme-replie > .b5-section-bar, .theme-repliable.theme-replie > .b1-section-bar',
    carte: '.sch-card',
    cpts: '.sch-card[data-id^="cpts"]'
  };
  const ZOOM_LECTURE = 0.9; // zoom utilisé pour montrer les besoins, les étapes, les structures

  let etapes = [], i = 0, racine = null;
  let planche = PLANCHE_DEMO;      // planche montrée pendant le tutoriel
  let ouvertParTuto = false;       // le tutoriel a ouvert le plein écran : il le referme à la fin
  let themeOuvert = null;          // thématique ouverte pour la démonstration (refermée ensuite)
  let depuisSynthese = false;      // lancé depuis la vue d'ensemble : on y revient à la fin

  const echap = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const $ = id => document.getElementById(id);
  const enPleinEcran = () => document.body.classList.contains('board-focus-active');
  const board = () => $(planche);

  // Planche la plus visible à l'écran (hors vue d'ensemble)
  function plancheVisible() {
    if (enPleinEcran() && window.currentFocusedBoard && NOMS[window.currentFocusedBoard]) return window.currentFocusedBoard;
    if (document.body.classList.contains('mode-synthetic-view')) return null;
    let mieux = null, aire = 0;
    Object.keys(NOMS).forEach(k => {
      const el = $(k); if (!el) return;
      const r = el.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      if (w * h > aire) { aire = w * h; mieux = k; }
    });
    return mieux;
  }

  // ---- Souris virtuelle : montre où l'on clique ----
  let souris = null;
  // Amène la souris au centre de l'élément (sans cliquer)
  async function pointer(el) {
    if (!racine || !el) return;
    souris = racine.querySelector('.tuto-souris');
    const r = el.getBoundingClientRect();
    souris.classList.add('visible');
    souris.style.left = (r.left + Math.min(r.width / 2, 60)) + 'px';
    souris.style.top = (r.top + Math.min(r.height / 2, 18)) + 'px';
    await attendre(850);               // le déplacement
  }
  async function cliquerSur(el) {
    if (!racine || !el) return;
    await pointer(el);
    souris.classList.remove('clic'); void souris.offsetWidth;
    souris.classList.add('clic');      // l'onde du clic
    await attendre(450);
  }
  const cacherSouris = () => { const m = racine && racine.querySelector('.tuto-souris'); if (m) m.classList.remove('visible', 'clic'); };

  // ---- Actions sur la planche en plein écran ----
  // Quitte le plein écran ouvert par le tutoriel et revient à la vue de départ
  async function quitterPleinEcran() {
    if (ouvertParTuto && enPleinEcran() && window.closeBoardFocus) window.closeBoardFocus();
    if (ouvertParTuto && depuisSynthese && window.zoomOnBoard) window.zoomOnBoard('all');
    ouvertParTuto = false;
    await attendre(500);
  }
  async function ouvrirPleinEcran() {
    if (!(enPleinEcran() && window.currentFocusedBoard === planche) && window.openBoardFocus) {
      // on montre le clic : « Ouvrir » sur la vue d'ensemble, ou « Plein écran » sur la planche
      const bouton = document.querySelector(`#synth-map [data-board="${planche}"]`) && document.body.classList.contains('mode-synthetic-view')
        ? document.querySelector(`#synth-map [data-board="${planche}"] .open-btn, #synth-map [data-board="${planche}"]`)
        : document.querySelector(`.btn-roof-focus[data-target="${planche}"]`);
      await cliquerSur(bouton);
      window.openBoardFocus(planche);
      ouvertParTuto = true;
      await attendre(500);
    }
  }
  async function zoomer(echelle) {
    if (window.fitBoardInFocus) window.fitBoardInFocus(echelle); // null = planche entière
    await attendre(250);
  }
  // Fait défiler la fenêtre plein écran pour amener l'élément en haut à gauche
  async function amener(el, marge) {
    const sc = $('bfo-content-scroller');
    if (!el || !sc) return;
    const r = el.getBoundingClientRect(), s = sc.getBoundingClientRect();
    sc.scrollTop += r.top - s.top - (marge == null ? 60 : marge);
    sc.scrollLeft += r.left - s.left - 30;
    await attendre(250);
  }
  const visibles = els => els.filter(e => {
    if (!e.getClientRects().length || !e.offsetWidth) return false;
    const r = e.getBoundingClientRect();
    return r.bottom > 60 && r.top < innerHeight - 10 && r.right > 0 && r.left < innerWidth;
  });
  const tous = cle => board() ? [...board().querySelectorAll(SEL[cle])].filter(e => e.getClientRects().length && e.offsetWidth) : [];
  function refermerTheme() {
    if (themeOuvert && themeOuvert.closest('.theme-repliable') && !themeOuvert.closest('.theme-replie')) themeOuvert.click();
    themeOuvert = null;
  }
  // ---- Démonstration avec une CPTS : carte des CPTS puis Mémo DAC ----
  const fermerFenetres = () => {
    if (window.closeCptsMapModal) window.closeCptsMapModal();
    if (window.fermerFicheArticulation) window.fermerFicheArticulation();
    const f = $('pdf-modal'); if (f) f.classList.remove('open');
  };
  // une CPTS du bassin choisi (seules celles-ci sont cliquables sur la carte)
  function cptsDuBassin() {
    const ids = ['cpts-toulon-littoral', 'cpts-lsto', 'cpts-var-provence-med', 'cpts-vallee-gapeau', 'cpts-var-ouest'];
    return ids.find(id => !window.dansLeBassin || window.dansLeBassin(id)) || ids[0];
  }
  const caseCpts = () => visibles(tous('cpts'))[0] || tous('cpts')[0];
  // le besoin (colonne de gauche) de la ligne où se trouve la case CPTS
  function besoinCpts() {
    const c = caseCpts();
    const ligne = c && c.closest('.b5-row, .b1-row, .rad-row');
    return ligne ? ligne.querySelector('.b5-crit, .b1-crit') : null;
  }
  // (ré)affiche le Mémo DAC de la CPTS (utile aussi quand on revient en arrière)
  async function memoCpts() {
    fermerOrientation();
    const ouverte = $('cpts-simple-modal') && $('cpts-simple-modal').style.display !== 'none' && ($('mf-page') || document.querySelector('#cpts-s-flyer-content .mc-wrap'));
    if (!ouverte && window.openCptsMapModal && window.openCptsFlyer) {
      window.openCptsMapModal(); await attendre(400);
      window.openCptsFlyer(cptsDuBassin()); await attendre(1200);
    }
  }
  const fermerOrientation = () => { if (document.body.classList.contains('ob-is-open') && window.closeWizard) window.closeWizard(); };
  const effacerParcours = () => {
    document.querySelectorAll('.wizard-highlight').forEach(e => e.classList.remove('wizard-highlight'));
    document.querySelectorAll('.wizard-row-highlight').forEach(e => e.classList.remove('wizard-row-highlight'));
    const c = $('poster-canvas'); if (c) c.classList.remove('canvas-focused-mode');
  };
  const dansOrientation = sel => document.querySelector('#pathway-wizard ' + sel);
  const boutonArticulation = () => board() && board().querySelector('.btn-roof-articulation');
  const boutonVisible = id => { const b = $(id); return b && b.offsetWidth ? b : null; };
  function uneStructure() {
    const els = visibles(tous('carte'));
    return els.find(e => { const r = e.getBoundingClientRect(); return r.top > 130 && r.bottom < innerHeight - 150 && r.right < innerWidth - 420; }) || els[0];
  }

  // Étapes de présentation du haut de l'écran (avant d'ouvrir une planche)
  // la légende du plein écran (.bfo-persistent-legend) ou, sinon, celle du haut de page
  const chipsLegende = () => {
    const l = [...document.querySelectorAll('.bfo-persistent-legend .legend-chip')].filter(e => e.offsetWidth);
    return l.length ? l : [...document.querySelectorAll('#top-persistent-legend .legend-chip')].filter(e => e.offsetWidth);
  };
  const ETAPES_ACCUEIL = [
    { titre: 'Choisir son bassin hospitalier', texte: 'Tout en haut, on choisit le <b>bassin hospitalier</b> : Toulon, La Seyne-sur-Mer ou Hyères (Brignoles est à venir). Les structures affichées, les cartes et les fiches articulation s’adaptent au bassin choisi.', cible: 'Les cases en <b>pointillés orange</b> ont été trouvées par recherche et restent à vérifier.',
      avant: async () => { fermerFenetres(); await quitterPleinEcran(); await pointer(document.querySelector('#bassin-choix .bassin-btn.actif') || $('bassin-choix')); },
      zone: () => [$('bassin-choix')].filter(Boolean) },
    { titre: 'Deux façons d’utiliser l’outil', texte: 'Par défaut, l’outil montre <b>qui fait quoi</b> dans le parcours, pour tous les professionnels et les usagers. Le bouton « <b>Espace DAC</b> » affiche en plus les outils de travail de l’équipe : fiches actions communes, priorisation des articulations, exports.', cible: 'Un clic sur le titre en haut à gauche ramène à l’<b>écran d’accueil</b>.',
      avant: async () => { await quitterPleinEcran(); await pointer($('btn-espace-dac')); },
      zone: () => [$('btn-espace-dac')].filter(b => b && b.offsetWidth) },
    { titre: 'Rechercher', texte: 'La <b>barre de recherche</b> trouve un besoin ou une structure dans toutes les planches : tapez par exemple « aidants », « Alzheimer » ou « CLIC ».',
      avant: async () => { await quitterPleinEcran(); await pointer($('schema-search')); },
      zone: () => [$('schema-search') && $('schema-search').closest('.ctrl-search')].filter(Boolean) }
  ];

  // Étapes affichées dans une planche. {moment} = nom du moment de vie.
  // avant() prépare l'écran (plein écran, zoom, défilement) ; zone() renvoie les éléments à éclairer.
  const ETAPES_PLANCHE = [
    { titre: 'Un moment de vie', texte: 'Cette planche correspond au moment de vie <b>« {moment} »</b>. La voici en entier.',
      avant: async () => { refermerTheme(); await ouvrirPleinEcran(); await zoomer(null); $('bfo-content-scroller') && ($('bfo-content-scroller').scrollTop = 0); },
      zone: () => [board()] },
    { titre: 'La porte d’entrée : le besoin', texte: 'Dans la colonne de gauche, on trouve les <b>besoins</b> de la personne. C’est toujours par là que l’on entre : on part du besoin.',
      avant: async () => { await zoomer(ZOOM_LECTURE); await amener(tous('besoins')[0], 120); },
      zone: () => visibles(tous('besoins')) },
    { titre: 'Les étapes du parcours', texte: 'De gauche à droite, on trouve les <b>étapes du parcours</b>, et dans chaque colonne les <b>acteurs</b> (structures et dispositifs) qui agissent à cette étape. C’est grâce à ce choix de visuel que l’on sait <b>qui fait quoi, à quel moment</b>.',
      avant: async () => { await zoomer(ZOOM_LECTURE); await amener(tous('acteurs')[0], 90); },
      zone: () => visibles(tous('acteurs')) },
    { titre: 'La légende des couleurs', texte: 'La <b>couleur</b> d’une case indique le rôle de l’acteur : prévention, information, mise en place des aides et des soins, coordination, filière gériatrique… La légende reste toujours en haut de l’écran.',
      avant: async () => { cacherSouris(); await zoomer(ZOOM_LECTURE); },
      zone: () => chipsLegende() },
    { titre: 'Les thématiques', texte: 'Plus bas, les <b>thématiques</b> (Alzheimer, protection juridique, soins palliatifs…) sont <b>repliées</b> pour alléger la planche. Chaque bandeau indique combien de besoins il contient.',
      siPresent: 'bandeaux',
      avant: async () => { fermerFenetres(); refermerTheme(); await zoomer(0.6); await amener(tous('bandeaux')[0], 140); },
      zone: () => visibles(tous('bandeaux')) },
    { titre: 'Un clic pour ouvrir', texte: 'Il suffit de <b>cliquer sur un bandeau</b> pour ouvrir la thématique : ses besoins et ses acteurs apparaissent. Un nouveau clic la referme.',
      siPresent: 'bandeaux',
      avant: async () => {
        if (!themeOuvert) { themeOuvert = tous('bandeaux')[0] || null; if (themeOuvert) { await cliquerSur(themeOuvert); themeOuvert.click(); await attendre(450); } }
        await zoomer(0.6); await amener(themeOuvert, 120);
      },
      zone: () => { const w = themeOuvert && themeOuvert.closest('.theme-repliable'); return w ? [w] : []; } },
    { titre: 'Un exemple de besoin', texte: 'Prenons un besoin : <b>« {besoinCpts} »</b>. On lit sa ligne de gauche à droite pour trouver les acteurs qui y répondent.',
      siPresent: 'cpts',
      avant: async () => { fermerFenetres(); refermerTheme(); await zoomer(ZOOM_LECTURE); await amener(besoinCpts() || caseCpts(), 200); await pointer(besoinCpts()); },
      zone: () => [besoinCpts()].filter(Boolean) },
    { titre: 'Le Mémo DAC', texte: 'Sur cette ligne, on trouve la <b>CPTS</b>. Un clic sur une structure ouvre son <b>Mémo DAC</b> : je clique dessus.',
      siPresent: 'cpts', bouton: 'Cliquer sur la CPTS',
      avant: async () => { fermerFenetres(); refermerTheme(); await zoomer(ZOOM_LECTURE); await amener(caseCpts(), 200); await pointer(caseCpts()); },
      zone: () => [caseCpts()].filter(Boolean) },
    { titre: 'Une carte du territoire', texte: 'Pour les CPTS, les CLIC et les CRT, une <b>carte</b> s’ouvre : on choisit son territoire. Seuls ceux du <b>bassin hospitalier</b> choisi en haut de l’écran sont cliquables.',
      siPresent: 'cpts', bouton: 'Ouvrir une CPTS',
      avant: async () => { if (window.openCptsMapModal) { await cliquerSur(caseCpts()); window.openCptsMapModal(); await attendre(700); } },
      zone: () => [document.querySelector('#cpts-simple-modal .crt-s-box') || $('cpts-simple-modal')].filter(Boolean) },
    { titre: 'Le Mémo DAC', texte: 'Voici le <b>Mémo DAC</b> de la CPTS : ses missions, son public, son contact, son secteur… En haut, son <b>état de vérification</b> : brouillon, à valider ou validé avec la structure.', cible: 'Pour <b>tous les professionnels</b>.',
      siPresent: 'cpts',
      avant: async () => {
        const id = cptsDuBassin();
        if (window.openCptsMapModal && !$('mf-page')) { window.openCptsMapModal(); await attendre(400); }
        await cliquerSur(document.querySelector(`#cpts-simple-modal .cpts-s-zone[data-cpts="${id}"]:not([class*="-leg"])`));
        if (window.openCptsFlyer) { window.openCptsFlyer(id); await attendre(1200); }
      },
      zone: () => [$('mf-page')].filter(Boolean) },
    { siDac: true, titre: 'Les actions', texte: 'Un clic sur <b>« Actions communes »</b> ouvre la <b>fiche actions communes</b>. C’est notre outil de travail : nous la complétons lors de nos rencontres avec les partenaires.', cible: 'Réservé à <b>l’équipe du DAC</b> : on se connecte avec son prénom et le code d’accès.',
      siPresent: 'cpts',
      avant: async () => {
        await memoCpts();
        const b = $('mf-actions');
        if (b) { await cliquerSur(b); b.click(); await attendre(700); }
      },
      zone: () => [document.querySelector('#cpts-s-flyer-content .mc-wrap')].filter(Boolean) },
    { siDac: true, titre: 'Une fois connecté', texte: 'Avec le code, on accède à la <b>fiche actions communes</b> : les plus et les moins du territoire, les situations de rupture (sans nom de patient) et « <b>Quelles actions communes avec le DAC ?</b> ». On l’enregistre ensuite dans la base. Voici un <b>exemple fictif</b>.', cible: 'Réservé à <b>l’équipe du DAC</b>.',
      siPresent: 'cpts',
      avant: async () => {
        await memoCpts();
        if (!document.querySelector('#cpts-s-flyer-content #mc-form')) {
          const b = $('mf-actions'); if (b) { b.click(); await attendre(600); }
          if ($('mc-login') && window.demoActions) window.demoActions($('cpts-s-flyer-content'));
        }
        await attendre(200);
      },
      zone: () => [document.querySelector('#cpts-s-flyer-content #mc-form')].filter(Boolean) },
    { titre: 'Flyer et fiche CASSI', texte: 'Voici le Mémo DAC de la <b>Consultation mémoire</b> de l’hôpital. En haut : « <b>Flyer structure</b> » ouvre la plaquette de la structure quand elle existe, et « <b>Fiche CASSI</b> » renvoie vers l’annuaire régional de santé.',
      siStructures: true,
      avant: async () => {
        if (!document.querySelector('#pdf-modal.open') && window.openStructureFlyer) { cacherSouris(); fermerFenetres(); window.openStructureFlyer('consult-memoire'); await attendre(1200); }
        await pointer(boutonVisible('pdf-modal-structure-flyer')); await attendre(300); await pointer(boutonVisible('pdf-modal-cassi'));
      },
      zone: () => ['pdf-modal-structure-flyer', 'pdf-modal-cassi'].map(boutonVisible).filter(Boolean) },
    // Planche sans CPTS : on montre une structure quelconque
    { titre: 'Le Mémo DAC', texte: 'Cliquez sur une structure pour ouvrir son <b>Mémo DAC</b> : le détail de ses missions, son public, son contact…', cible: 'Pour <b>tous les professionnels</b>.',
      siAbsent: 'cpts',
      avant: async () => { refermerTheme(); await zoomer(ZOOM_LECTURE); await amener(tous('besoins')[0], 120); },
      zone: () => [uneStructure()].filter(Boolean) },
    { siDac: true, titre: 'Les actions', texte: 'Dans le Mémo DAC, le bouton <b>« Actions de la structure »</b> ouvre la <b>fiche actions communes</b> : les plus, les moins, les situations de rupture et les actions communes avec le DAC. Nous la complétons lors de nos rencontres avec les partenaires.', cible: 'Pour <b>l’équipe du DAC</b> (accès protégé).',
      siAbsent: 'cpts',
      zone: () => [uneStructure()].filter(Boolean) },
    { titre: 'La fiche articulation', texte: 'En haut de la planche, le bouton jaune « <b>Fiche articulation</b> » ouvre un résumé des <b>besoins d’articulation entre la ville et l’hôpital</b> et des propositions des acteurs.',
      siArticulation: true, bouton: 'Ouvrir la fiche',
      avant: async () => { fermerFenetres(); refermerTheme(); await zoomer(ZOOM_LECTURE); await amener(boutonArticulation(), 60); await pointer(boutonArticulation()); },
      zone: () => [boutonArticulation()].filter(Boolean) },
    { titre: 'Une fiche par bassin', texte: 'Voici celle de la planche <b>« Accès à l’offre de soin de la filière gériatrique »</b>. Elle change selon le <b>bassin hospitalier</b> choisi en haut de l’écran. Le bouton « <b>Imprimer</b> » la sort sur une page A4.',
      siArticulation: true,
      avant: async () => {
        // On montre toujours celle de l'accès à l'offre : elle est remplie pour les 3 bassins
        if ($('fiche-articulation').hidden) { await cliquerSur(boutonArticulation()); window.ouvrirFicheArticulation('block-besoin-1'); await attendre(400); }
        cacherSouris();
      },
      zone: () => [document.querySelector('#fiche-articulation .fa-page')].filter(Boolean) },
    { titre: 'Deux volets', texte: 'La fiche a deux onglets : la <b>coordination clinique</b> (autour de la personne et de son parcours) et la <b>coordination territoriale</b> (l’organisation de l’offre sur le territoire). Un clic sur un onglet change de volet.',
      siArticulation: true,
      avant: async () => {
        if ($('fiche-articulation').hidden) { window.ouvrirFicheArticulation('block-besoin-1'); await attendre(400); }
        const autre = document.querySelector('#fiche-articulation .fa-onglet:not(.actif)');
        if (autre) { await cliquerSur(autre); autre.click(); await attendre(300); }
      },
      zone: () => [document.querySelector('#fiche-articulation .fa-onglets')].filter(Boolean) },
    { siDac: true, titre: 'Les actions prioritaires', texte: 'Un clic sur une action la passe en <b>rouge</b> : c’est une <b>action prioritaire</b>, comme l’indique la légende. Un second clic l’enlève. Les priorités restent en rouge à l’impression.', cible: 'Les priorités sont enregistrées <b>sur votre ordinateur</b>.',
      siArticulation: true,
      avant: async () => {
        if ($('fiche-articulation').hidden) { window.ouvrirFicheArticulation('block-besoin-1'); await attendre(400); }
        // démonstration seulement : la couleur est ajoutée à l'écran, rien n'est enregistré
        const a = document.querySelector('#fiche-articulation .fa-action:not(.fa-prio)');
        if (a) { await cliquerSur(a); a.classList.add('fa-prio'); }
      },
      zone: () => [document.querySelector('#fiche-articulation .fa-legende'), document.querySelector('#fiche-articulation .fa-prio')].filter(Boolean) },
    { titre: 'Orienter par besoin', texte: 'Pour trouver le bon interlocuteur, il y a aussi « <b>Orienter par besoin</b> ». On tape un mot (chute, aidant, Alzheimer…) ou on choisit une situation.',
      siOrientation: true,
      avant: async () => {
        fermerFenetres(); refermerTheme(); effacerParcours(); await quitterPleinEcran();
        if (window.openWizard) { await cliquerSur($('btn-float-wizard')); window.openWizard(); await attendre(700); }
      },
      zone: () => [dansOrientation('.ob-home') || dansOrientation('.ob-screen')].filter(Boolean) },
    { titre: 'Le besoin précis', texte: 'Après avoir choisi la situation, on précise le <b>besoin</b> de la personne.',
      siOrientation: true,
      avant: async () => {
        if (!dansOrientation('.ob-home') && window.openWizard) { window.openWizard(); await attendre(600); }
        const tuile = dansOrientation('.ob-tile');
        if (tuile) { await cliquerSur(tuile); tuile.click(); await attendre(600); }
      },
      zone: () => [dansOrientation('.ob-screen')].filter(Boolean) },
    { titre: 'Qui contacter ?', texte: 'L’outil donne les <b>structures à contacter, dans l’ordre du parcours</b>. Un clic sur l’une d’elles ouvre son Mémo DAC.',
      siOrientation: true,
      avant: async () => {
        const besoin = dansOrientation('[data-sb]');
        if (besoin) { await cliquerSur(besoin); besoin.click(); await attendre(600); }
        else if (!dansOrientation('.ob-steps')) { /* déjà affiché ou rien à montrer */ }
      },
      zone: () => [dansOrientation('.ob-steps') || dansOrientation('.ob-screen')].filter(Boolean) },
    { titre: 'Voir sur le schéma', texte: 'Le bouton « <b>Voir sur le schéma</b> » ouvre la planche et met en évidence le besoin et les structures concernées.',
      siOrientation: true,
      avant: async () => {
        const b = dansOrientation('[data-action="schema"]');
        if (b) { await cliquerSur(b); b.click(); await attendre(1600); }
      },
      zone: () => { const l = visibles([...document.querySelectorAll('.wizard-row-highlight')]); return l.length ? l : visibles([...document.querySelectorAll('.wizard-highlight')]); } },
    { titre: 'Proposer une modification', texte: 'Une information manque ou n’est plus à jour ? Le bouton « <b>⚙ Proposer une modification</b> » permet de signaler une correction ou un ajout. L’équipe du DAC la vérifie avant de l’intégrer.',
      avant: async () => { fermerFenetres(); refermerTheme(); fermerOrientation(); effacerParcours(); await quitterPleinEcran(); await pointer($('btn-reglages')); },
      zone: () => [$('btn-reglages')].filter(b => b && b.offsetWidth) },
    { titre: 'À vous de jouer !', texte: 'Pour revoir ce tutoriel, cliquez sur « <b>? Tutoriel</b> » en haut de l’écran. Bonne visite !',
      avant: async () => { cacherSouris(); fermerFenetres(); refermerTheme(); fermerOrientation(); effacerParcours(); await quitterPleinEcran(); },
      zone: () => [$('btn-tuto')].filter(Boolean) }
  ];

  function union(els) {
    const rs = els.map(e => e.getBoundingClientRect());
    return {
      left: Math.min(...rs.map(r => r.left)), top: Math.min(...rs.map(r => r.top)),
      right: Math.max(...rs.map(r => r.right)), bottom: Math.max(...rs.map(r => r.bottom))
    };
  }

  // ---- Halo : toujours en face de ce qu'il montre ----
  // Les cibles de l'étape sont mémorisées, et le halo est recalé à chaque image
  // (zoom, défilement, animation, redimensionnement…).
  let cibles = [];
  function placerHalo() {
    if (!racine) return;
    const spot = racine.querySelector('.tuto-spot');
    const els = cibles.filter(el => el && el.isConnected && el.getClientRects().length);
    if (!els.length) { spot.style.display = 'none'; racine.classList.add('tuto-sans-spot'); return; }
    const u = union(els), m = 8;
    const l = Math.max(4, u.left - m), t = Math.max(4, u.top - m);
    const r = Math.min(innerWidth - 4, u.right + m), b = Math.min(innerHeight - 4, u.bottom + m);
    Object.assign(spot.style, { display: 'block', left: l + 'px', top: t + 'px', width: Math.max(0, r - l) + 'px', height: Math.max(0, b - t) + 'px' });
    racine.classList.remove('tuto-sans-spot');
  }
  function suivre() { if (!racine) return; if (!occupe) placerHalo(); requestAnimationFrame(suivre); }
  // attend que la cible ne bouge plus (jusqu'à 2 s)
  async function stable(zone) {
    if (!zone) return;
    let avant = '';
    for (let k = 0; k < 20; k++) {
      const els = (zone() || []).filter(Boolean);
      const sig = els.length ? JSON.stringify(union(els)) : 'vide';
      if (sig === avant) return;
      avant = sig;
      await attendre(100);
    }
  }

  // Une étape à la fois : les clics sur « Suivant » pendant un geste du guide sont ignorés
  let occupe = false;
  async function montrer() {
    if (occupe) return;
    occupe = true;
    if (racine) racine.classList.add('tuto-attente');
    try { await afficherEtape(); } catch (e) { /* étape suivante quand même */ }
    occupe = false;
    if (racine) racine.classList.remove('tuto-attente');
  }
  async function afficherEtape() {
    if (!racine) return;
    const e = etapes[i];
    racine.classList.add('tuto-attente');
    if (e.avant) await e.avant();
    if (!racine) return;
    racine.classList.remove('tuto-attente');
    await stable(e.zone);              // on attend la fin des zooms et défilements
    cibles = e.zone ? e.zone() : [];
    placerHalo();
    racine.querySelector('.tuto-titre').textContent = e.titre;
    const nomBesoin = (besoinCpts() || {}).textContent || '';
    racine.querySelector('.tuto-texte').innerHTML = e.texte.replace('{moment}', echap(NOMS[planche] || '')).replace('{besoinCpts}', echap(nomBesoin.replace(/\s+/g, ' ').trim())) + (e.cible ? `<span class="tuto-cible">${e.cible}</span>` : '');
    racine.querySelector('.tuto-compteur').textContent = `${i + 1} / ${etapes.length}`;
    racine.querySelector('.tuto-prec').disabled = i === 0;
    racine.querySelector('.tuto-suiv').textContent = i === etapes.length - 1 ? 'Terminer' : (e.bouton || 'Suivant →');
  }

  function construire() {
    racine = document.createElement('div');
    racine.id = 'tuto';
    racine.innerHTML = `
      <div class="tuto-voile"></div>
      <div class="tuto-spot"></div>
      <div class="tuto-souris" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2 L4 20 L9 15.5 L12.5 22.5 L15.5 21 L12 14 L18.5 14 Z" fill="#fff" stroke="#1E2A44" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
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
        <img class="tuto-perso" src="assets/illustrations/guide.svg?v=20261223_1600" alt="">
      </div>`;
    document.body.appendChild(racine);
    racine.querySelector('.tuto-fermer').onclick = fermer;
    racine.querySelector('.tuto-passer').onclick = fermer;
    racine.querySelector('.tuto-prec').onclick = () => { if (!occupe && i > 0) { i--; montrer(); } };
    racine.querySelector('.tuto-suiv').onclick = () => { if (occupe) return; if (i < etapes.length - 1) { i++; montrer(); } else fermer(); };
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
    try { localStorage.setItem(CLE_VU, '1'); } catch (e) { /* navigation privée */ }
    document.removeEventListener('keydown', clavier);
    window.removeEventListener('resize', recadrer);
    if (racine) racine.remove();
    racine = null;
    fermerFenetres();
    refermerTheme();
    fermerOrientation();
    effacerParcours();
    const revenir = depuisSynthese;
    quitterPleinEcran().then(() => { if (revenir && !document.body.classList.contains('mode-synthetic-view') && window.zoomOnBoard) window.zoomOnBoard('all'); });
  }

  function lancer() {
    if (racine) fermer();
    document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
    const vue = plancheVisible();
    depuisSynthese = !vue;
    planche = vue || PLANCHE_DEMO;
    ouvertParTuto = false;
    themeOuvert = null;
    // Les étapes « thématiques » n'existent que sur les planches qui en ont
    const present = cle => !!(board() && board().querySelector(SEL[cle]));
    etapes = ETAPES_PLANCHE.filter(e => (!e.siPresent || present(e.siPresent)) && (!e.siAbsent || !present(e.siAbsent)) && (!e.siArticulation || (window.ouvrirFicheArticulation && boutonArticulation())) && (!e.siOrientation || (window.openWizard && $('btn-float-wizard')))
      && (!e.siDac || document.body.classList.contains('espace-dac'))
      && (!e.siStructures || (window.openStructureFlyer && document.querySelector('.sch-card[data-id="consult-memoire"]'))));
    // Présentation de l'écran (bassin, recherche, légende) avant la planche
    etapes = ETAPES_ACCUEIL.concat(etapes);
    if (!vue) {
      // Depuis la vue d'ensemble : on présente d'abord les 4 moments de vie
      etapes = [{ titre: 'Bonjour !', texte: 'Je vais vous montrer comment utiliser cet outil. Voici les <b>4 moments de vie</b> de la personne âgée : un clic sur l’un d’eux ouvre sa planche. Mais d’abord, le haut de l’écran.', zone: () => [$('synth-map')].filter(Boolean) }].concat(etapes);
    } else {
      etapes = [{ titre: 'Bonjour !', texte: 'Je vais vous montrer comment utiliser cet outil, en commençant par le <b>haut de l’écran</b>, puis la planche <b>« {moment} »</b>.', zone: () => [] }].concat(etapes);
    }
    i = 0;
    construire();
    montrer();
    requestAnimationFrame(suivre);
  }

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
    // Plus de lancement automatique : l'écran d'accueil (accueil.js) propose le tutoriel
    window.lancerTutoriel = lancer;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
