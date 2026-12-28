// ========================================================
// ANNUAIRE « Qui appeler ? » — plaquette à imprimer, par bassin hospitalier
// - Construit à partir de la base Google Sheet (onglets Besoins, Réponses, Acteurs),
//   donc toujours à jour (sauf l'encadré « Près de chez vous » : listes COMMUNES et CPTS_BASSIN).
// - Classement : moment de vie → besoin du référentiel → structures (nom + contact).
// - Chaque structure n'apparaît qu'UNE fois, au premier besoin où elle répond.
// - Le CCAS et la CPTS ne sont pas dans les listes : ils ont leur encadré « Près de chez vous »
//   (un CCAS par commune du bassin, les CPTS du bassin).
// - Une structure apparaît si sa colonne « Bassin(s) hospitalier(s) » contient
//   le bassin choisi, ou « Tous les bassins ».
// - Coordonnées : colonne « Contact / site » de l'onglet Acteurs.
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
    { cle: 'Entrée en établissement', nom: 'Entrée en établissement', sous: "Quand le domicile n'est plus possible", icone: 'assets/illustrations/etablissement.svg', couleur: '#73BED7', compact: true }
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
  const NOMS_PRINCIPAUX = { 'SIAO-115': 'SIAO 115', 'SIAO - 115': 'SIAO 115', 'Département du Var': 'Département du Var (Conseil départemental)' };
  const nomPrincipal = a => {
    const nom = String(a.Nom || '').trim();
    const i = nom.indexOf(' : ');
    if (i === -1) return NOMS_PRINCIPAUX[nom] || null;
    const tete = nom.slice(0, i).trim();
    if (GARDER_DETAIL.indexOf(tete) !== -1) return null;
    return NOMS_PRINCIPAUX[tete] || tete;
  };
  // « Contact / site » : les liens deviennent cliquables (affichés sans https://)
  const contact = t => esc(t).replace(/(https?:\/\/[^\s–,;]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>`);

  // ---------- Construction des données ----------
  // ---------- Contacts de proximité : CCAS et CPTS du bassin ----------
  // Communes par bassin : onglet « Territoires » du Google Sheet. Les communes notées
  // « Bassin de La Seyne ? » y sont rangées ici dans le bassin de La Seyne-sur-Mer.
  const COMMUNES = {
    'Toulon': ['Toulon', 'La Garde', 'La Valette-du-Var', 'Le Pradet', 'Le Revest-les-Eaux', 'La Cadière-d’Azur', 'Le Beausset', 'Le Castellet', 'Signes', 'Riboux', 'Évenos', 'Belgentier', 'La Farlède', 'Solliès-Pont', 'Solliès-Toucas', 'Solliès-Ville'],
    'La Seyne': ['La Seyne-sur-Mer', 'Six-Fours-les-Plages', 'Saint-Mandrier-sur-Mer', 'Ollioules', 'Sanary-sur-Mer', 'Bandol', 'Saint-Cyr-sur-Mer'],
    'Hyères': ['Hyères', 'Carqueiranne', 'La Crau', 'La Londe-les-Maures', 'Bormes-les-Mimosas', 'Le Lavandou', 'Collobrières', 'Pierrefeu-du-Var', 'Cuers']
  };
  // CPTS par bassin : même répartition que les cartes (bassin.js)
  const CPTS_BASSIN = {
    'Toulon': ['cpts-toulon-littoral', 'cpts-vallee-gapeau', 'cpts-var-provence-med', 'cpts-lsto'],
    'La Seyne': ['cpts-lsto', 'cpts-var-ouest'],
    'Hyères': ['cpts-var-provence-med']
  };
  // Ces deux structures « génériques » sont listées une fois, dans l'encadré de proximité
  const estCcas = a => /^ccas$/i.test(String(a.Sigle || '').trim()) || /^centre communal d.action sociale$/i.test(String(a.Nom || '').trim());
  // le DAC lui-même est cité en pied de plaquette (« Une situation complexe ? »)
  const estDacActeur = a => /^dac$/i.test(String(a.Sigle || '').trim()) || /^dispositif d.appui à la coordination/i.test(String(a.Nom || '').trim());
  const estCpts = a => /^cpts$/i.test(String(a.Sigle || '').trim()) || /^communaut[ée] professionnelle territoriale de sant[ée]$/i.test(String(a.Nom || '').trim());

  function htmlProximite(b) {
    const cpts = (typeof CPTS_DATA_OFFICIAL !== 'undefined' ? CPTS_BASSIN[b] || [] : []).map(id => CPTS_DATA_OFFICIAL[id]).filter(Boolean);
    return `
      <section class="an-proximite">
        <h2>Près de chez vous</h2>
        <div class="an-prox-grille">
          <div class="an-prox-bloc">
            <h3>Le CCAS de votre commune</h3>
            <p>Centre communal d’action sociale : prévention, lutte contre l’isolement, aide aux dossiers (APA, aides sociales, caisses de retraite). Dans les petites communes, adressez-vous à la mairie.</p>
            <ul class="an-communes">${(COMMUNES[b] || []).map(c => `<li>CCAS ${esc(/^Le /.test(c) ? 'du ' + c.slice(3) : /^Les /.test(c) ? 'des ' + c.slice(4) : 'de ' + c)}</li>`).join('')}</ul>
          </div>
          <div class="an-prox-bloc">
            <h3>La CPTS de votre secteur</h3>
            <p>Communauté professionnelle territoriale de santé : aide à trouver un médecin traitant ou un professionnel de santé libéral.</p>
            <ul class="an-cpts">${cpts.map(c => `<li><b>${esc(c.name)}</b><span>${esc(c.territoire || '')}</span></li>`).join('')}</ul>
          </div>
        </div>
      </section>`;
  }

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
      if (!a || !dansBassin(a, b) || estCcas(a) || estCpts(a) || estDacActeur(a)) return false;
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
          const principal = nomPrincipal(a);
          const cle = principal ? 'nom:' + principal.toLowerCase() : a.ID;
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
      return Object.assign({}, m, { besoins: liste });
    });
    return { sections, sansContact: sansContact.size };
  }

  // ---------- Affichage ----------
  const htmlLignes = lignes => `<ul>${lignes.map(l => `<li${l.aVerifier ? ' class="an-verif"' : ''}><span class="an-nom">${esc(l.nom)}${l.aVerifier ? ' <em>· à vérifier</em>' : ''}</span><span class="an-contact">${contact(l.contact)}</span></li>`).join('')}</ul>`;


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
        ${htmlProximite(b)}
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
