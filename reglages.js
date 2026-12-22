// ========================================================
// RÉGLAGES — « Proposer une modification »
// Mode réglages : on clique sur une case des planches pour proposer
// une modification ; la proposition part dans le Google Forms relié
// à la base « BDD PARCOURS PA - DAC VO » (onglet Propositions),
// puis le DAC la valide.
// ========================================================
(function () {
  'use strict';

  // ---- À compléter quand le Google Forms est créé --------------------
  // FORM.url : lien du formulaire se terminant par /viewform
  // FORM.champs : numéros « entry.XXXX » de chaque question (lien prérempli)
  const FORM = {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSf6xTT14bOAETNEujzcdHH-Z2WSmRRfU4JKTYDOw3T468h4rg/viewform',
    champs: {
      nom: 'entry.1531088600', structure: 'entry.316963847', email: 'entry.1772567294',
      type: 'entry.1817455306', objet: 'entry.1680198853', id: 'entry.281856832',
      libelle: 'entry.1482046520', texte: 'entry.341923443'
    }
  };

  // Correspondance « nom affiché sur la planche » → [identifiant de la base, type, nom dans la base]
  const BDD = {
 "Centre communal d'action sociale": [
  "A001",
  "Structure"
 ],
 "Petits Frères des Pauvres": [
  "A002",
  "Structure"
 ],
 "Département du Var : Centre médico-social": [
  "A003",
  "Structure"
 ],
 "CPAM : Mission accompagnement en santé": [
  "A004",
  "Dispositif"
 ],
 "Caisses de retraite": [
  "A005",
  "Structure"
 ],
 "CLIC": [
  "A006",
  "Structure",
  "Centre Local d'Iformation et Coordination"
 ],
 "Caisse de retraite complémentaire": [
  "A007",
  "Structure"
 ],
 "Département du Var : Service instruction APA": [
  "A008",
  "Structure"
 ],
 "Département du Var : Équipe médico-sociale": [
  "A009",
  "Structure"
 ],
 "CLIC niveau 3": [
  "A010",
  "Structure"
 ],
 "Structures d'évaluation": [
  "A011",
  "Structure"
 ],
 "PAP (Plan d'actions personnalisé)": [
  "P001",
  "Aide ou prestation",
  "PAP (Plan d'actions personnalisé)",
  "PAP (Plan d'actions personnalisé)"
 ],
 "APA": [
  "P002",
  "Aide ou prestation",
  "APA (Allocation personnalisée d'autonomie)",
  "APA (Allocation personnalisée d'autonomie)"
 ],
 "Département du Var : Service social APA": [
  "A012",
  "Structure"
 ],
 "Communauté professionnelle territoriale de santé": [
  "A013",
  "Structure"
 ],
 "DAC": [
  "A014",
  "Dispositif",
  "Dispositif d'Appui à la Coordination"
 ],
 "CPAM : Centre d'examen de santé": [
  "A015",
  "Structure"
 ],
 "Institutions et associations, campagnes de dépistages organisées": [
  "A016",
  "Dispositif"
 ],
 "Professionnels 1er recours": [
  "A017",
  "Professionnel"
 ],
 "Centres de soins non programmés dont SOS Médecins": [
  "A018",
  "Structure"
 ],
 "Maison de santé pluriprofessionnelle": [
  "A019",
  "Structure"
 ],
 "Centre de ressources territorial : Ateliers de prévention": [
  "A020",
  "Dispositif"
 ],
 "Service autonomie à domicile - Aide": [
  "A021",
  "Structure"
 ],
 "Centre de ressources territorial : Volet 1": [
  "A022",
  "Dispositif"
 ],
 "Centre de ressources territorial : Volet 2": [
  "A023",
  "Dispositif"
 ],
 "Service autonomie à domicile - Aide et soins": [
  "A024",
  "Structure"
 ],
 "IDEL + prestataires": [
  "A025",
  "Professionnel"
 ],
 "Hospitalisation à domicile": [
  "A026",
  "Structure"
 ],
 "Service autonomie à domicile - Aide et soins : Équipe spécialisée Alzheimer": [
  "A027",
  "Dispositif"
 ],
 "Neurologues libéraux": [
  "A028",
  "Professionnel"
 ],
 "Plateforme de répit : Accueil de jour": [
  "A029",
  "Dispositif"
 ],
 "EHPAD AJ": [
  "A030",
  "Structure"
 ],
 "ARCA Sud : Formations": [
  "A031",
  "Structure"
 ],
 "ARCA Sud : Service documentation régional": [
  "A032",
  "Structure"
 ],
 "ARCA Sud : Information, orientation": [
  "A033",
  "Structure"
 ],
 "ARCA Sud : Évaluation Coordination parcours": [
  "A034",
  "Structure"
 ],
 "ARCA Sud : Actes dérogatoires": [
  "A035",
  "Structure"
 ],
 "Centre de Soins, d'Accompagnement et de Prévention en Addictologie": [
  "A036",
  "Structure"
 ],
 "Centre d'Accueil et d'Accompagnement à la Réduction des risques pour Usagers de Drogues": [
  "A037",
  "Structure"
 ],
 "Mandat de protection future": [
  "P009",
  "Aide ou prestation"
 ],
 "UDAF du Var : Information et soutien aux tuteurs familiaux": [
  "A038",
  "Structure"
 ],
 "Département du Var : Cellule Écoute et Vigilance": [
  "A039",
  "Dispositif"
 ],
 "Tribunal judiciaire : Procureur de la République": [
  "A040",
  "Structure"
 ],
 "Médecins spécialistes habilités à constater l'altération des facultés mentales ou corporelles": [
  "A041",
  "Professionnel"
 ],
 "Juge des tutelles": [
  "A042",
  "Professionnel"
 ],
 "Sauvegarde de justice / Mesure de protection (assistance ou représentation)": [
  "P010",
  "Aide ou prestation"
 ],
 "Association tutélaire": [
  "A043",
  "Structure"
 ],
 "Mandataire judiciaire à la protection des majeurs individuel": [
  "A044",
  "Professionnel"
 ],
 "Compagnons Bâtisseurs : Hotline": [
  "A045",
  "Structure"
 ],
 "Compagnons Bâtisseurs : Guichet unique": [
  "A046",
  "Structure"
 ],
 "Compagnons Bâtisseurs : Comité technique": [
  "A047",
  "Structure"
 ],
 "Associations": [
  "A048",
  "Structure"
 ],
 "Accueils de jour": [
  "A049",
  "Structure"
 ],
 "Bailleurs sociaux": [
  "A050",
  "Structure"
 ],
 "SIAO-115 : Infirmier": [
  "A051",
  "Dispositif"
 ],
 "CPAM : Action sanitaire et sociale": [
  "A052",
  "Dispositif"
 ],
 "Aide alimentaire": [
  "P006",
  "Aide ou prestation"
 ],
 "Accompagnement hors les murs": [
  "A053",
  "Structure"
 ],
 "Équipes Promosoins": [
  "A054",
  "Structure"
 ],
 "Lits Halte Soins Santé": [
  "A055",
  "Structure"
 ],
 "Lits d'Accueil Médicalisé": [
  "A056",
  "Structure"
 ],
 "SIAO - 115": [
  "A057",
  "Dispositif"
 ],
 "SIAO - 115 : Plateforme territoriale d'appui": [
  "A058",
  "Dispositif"
 ],
 "Centre d'hébergement et de réinsertion sociale": [
  "A059",
  "Structure"
 ],
 "Équipe territoriale soins palliatifs": [
  "A060",
  "Dispositif"
 ],
 "HAD dont ERISP": [
  "A061",
  "Structure"
 ],
 "MDPH": [
  "A062",
  "Structure"
 ],
 "Service d'Accompagnement à la Vie Sociale": [
  "A063",
  "Structure"
 ],
 "Établissements et services sociaux et médico-sociaux": [
  "A064",
  "Structure"
 ],
 "Service d'accompagnement médico-social pour adultes handicapés": [
  "A065",
  "Structure"
 ],
 "Communauté 360 Niveau 1": [
  "A066",
  "Dispositif"
 ],
 "Communauté 360 Niveau 2": [
  "A067",
  "Dispositif"
 ],
 "Pôle de Compétences et de Prestations Externalisées": [
  "A068",
  "Dispositif"
 ],
 "MDPH : Cellule cas complexes": [
  "A069",
  "Dispositif"
 ],
 "EHPAD : Hébergement temporaire": [
  "A070",
  "Structure"
 ],
 "Plateforme de répit": [
  "A071",
  "Dispositif"
 ],
 "Consultation de gériatrie": [
  "A072",
  "Structure"
 ],
 "Consultation mémoire": [
  "A073",
  "Structure"
 ],
 "Hôpital de jour (HDJ)": [
  "A074",
  "Structure"
 ],
 "CEPIMM": [
  "A075",
  "Structure"
 ],
 "Court séjour gériatrique": [
  "A076",
  "Structure"
 ],
 "Services de médecine et de chirurgie": [
  "A077",
  "Structure"
 ],
 "Admission directe non programmée (ADNP)": [
  "A078",
  "Dispositif"
 ],
 "Urgences": [
  "A079",
  "Structure"
 ],
 "IGU": [
  "A080",
  "Dispositif",
  "Infirmière Gériatrique des Urgences"
 ],
 "SAS83": [
  "A081",
  "Dispositif"
 ],
 "Médecin régulateur": [
  "A082",
  "Professionnel"
 ],
 "OSNP": [
  "A083",
  "Dispositif"
 ],
 "Hotline gériatrique / Régulateur": [
  "A084",
  "Dispositif"
 ],
 "Équipes mobiles de gériatrie (EMG)": [
  "A085",
  "Dispositif"
 ],
 "SMR Gériatrique / Polyvalent": [
  "A086",
  "Structure"
 ],
 "USLD (Longue durée)": [
  "A087",
  "Structure",
  "Unité de Soins Longue Durée"
 ],
 "URCC": [
  "A088",
  "Structure"
 ],
 "Service social hospitalier": [
  "A089",
  "Structure"
 ],
 "LISP (Lits Dédiés)": [
  "A090",
  "Dispositif"
 ],
 "USP (Unité Spécialisée)": [
  "A091",
  "Structure",
  "Unité de Soins Palliatifs (Unité Spécialisée)"
 ],
 "EMSP (Équipe Mobile)": [
  "A092",
  "Dispositif",
  "Equipe Mobile de Soins Palliatifs (Équipe Mobile)"
 ],
 "Oncogériatrie (UCOG)": [
  "A093",
  "Dispositif"
 ],
 "Handiconsult53 - AVISO": [
  "A094",
  "Dispositif"
 ],
 "Psychogériatrie": [
  "A095",
  "Structure"
 ],
 "EMPSA (Équipe mobile)": [
  "A096",
  "Dispositif"
 ],
 "Cadre de santé ou AS de l'hôpital": [
  "A097",
  "Professionnel"
 ],
 "PRADO": [
  "A098",
  "Dispositif"
 ],
 "Professionnels de santé libéraux": [
  "A099",
  "Professionnel"
 ],
 "AS de l'hôpital": [
  "A100",
  "Professionnel",
  "Assistante Sociale de l'hôpital"
 ],
 "Équipes médico-sociales du Département": [
  "A101",
  "Structure"
 ],
 "Ergothérapeutes libéraux": [
  "A102",
  "Professionnel"
 ],
 "Ma Prime Adapt'": [
  "P005",
  "Aide ou prestation"
 ],
 "Prestataires": [
  "A103",
  "Structure"
 ],
 "Portage de repas": [
  "P007",
  "Aide ou prestation"
 ],
 "Téléassistance": [
  "P008",
  "Aide ou prestation"
 ],
 "Service social de l'hôpital": [
  "A104",
  "Structure"
 ],
 "Conseil départemental : APA en urgence": [
  "P003",
  "Aide ou prestation",
  "APA en urgence"
 ],
 "Caisse de retraite : ARDH": [
  "P004",
  "Aide ou prestation",
  "ARDH (Aide au retour à domicile après hospitalisation)"
 ],
 "Taxis conventionnés": [
  "A105",
  "Structure"
 ],
 "Transporteurs sanitaires": [
  "A106",
  "Structure"
 ],
 "Résidence autonomie": [
  "A107",
  "Structure"
 ],
 "SMR": [
  "A108",
  "Structure"
 ],
 "Résidence services séniors": [
  "A109",
  "Structure"
 ],
 "EHPAD": [
  "A110",
  "Structure"
 ],
 "Famille gouvernante": [
  "A111",
  "Dispositif"
 ],
 "Habitat inclusif": [
  "A112",
  "Dispositif"
 ],
 "Foyer de vie": [
  "A113",
  "Structure"
 ],
 "FAM": [
  "A114",
  "Structure"
 ],
 "MAS": [
  "A115",
  "Structure"
 ],
 "EHPAD : Hébergement permanent (HP)": [
  "A116",
  "Structure",
  "EHPAD : Hébergement permanent"
 ],
 "HP": [
  "A116",
  "Structure",
  "EHPAD : Hébergement permanent"
 ],
 "UVP": [
  "A117",
  "Structure"
 ],
 "UHR": [
  "A118",
  "Structure"
 ],
 "PASA": [
  "A119",
  "Dispositif"
 ],
 "Cerfa n° 16301 (outil)": [
  "O001",
  "Outil",
  "Cerfa n° 16301",
  "Cerfa n° 16301"
 ],
 "CCAS": [
  "A001",
  "Structure"
 ],
 "UTS": [
  "A003",
  "Structure"
 ],
 "UTS (Centre médico-social du Département)": [
  "A003",
  "Structure"
 ],
 "DAC Var Ouest": [
  "A014",
  "Dispositif",
  "Dispositif d'Appui à la Coordination"
 ],
 "USLD": [
  "A087",
  "Structure",
  "Unité de Soins Longue Durée"
 ],
 "SAD Aide": [
  "A021",
  "Structure"
 ],
 "• Sauvegarde de justice • Mesure de protection (assistance ou représentation biens/à la personne)": [
  "P010",
  "Aide ou prestation"
 ],
 "Cerfa n° 16301": [
  "O001",
  "Outil",
  "Cerfa n° 16301",
  "Cerfa n° 16301"
 ],
 "PAP (Plan d'actions personnalisé) Aides de prévention": [
  "P001",
  "Aide ou prestation",
  "PAP (Plan d'actions personnalisé)",
  "PAP (Plan d'actions personnalisé)"
 ],
 "APA Allocation personnalisée d'autonomie": [
  "P002",
  "Aide ou prestation",
  "APA (Allocation personnalisée d'autonomie)",
  "APA (Allocation personnalisée d'autonomie)"
 ]
};

  const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const CLES = Object.keys(BDD).map(k => [norm(k), k]).sort((a, b) => b[0].length - a[0].length);

  function nomCarte(card) {
    if (card.dataset.nomComplet) return card.dataset.nomComplet;
    // texte de la case, avec un espace entre chaque morceau (même si la planche est repliée)
    const morceaux = [];
    const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) morceaux.push(w.currentNode.nodeValue);
    return morceaux.join(' ').replace(/\s+/g, ' ').trim();
  }

  function retrouver(card) {
    // case déjà reliée à la base (libellé modifié ou case ajoutée depuis le tableau de bord)
    if (card.dataset.bddId) {
      const el = window.BDD && window.BDD.idx[card.dataset.bddId];
      const type = card.dataset.bddId[0] === 'P' ? 'Aide ou prestation' : card.dataset.bddId[0] === 'O' ? 'Outil' : ((el && el.Type) || 'Acteur');
      return { cle: nomCarte(card), id: card.dataset.bddId, type, nom: (el && el.Nom) || nomCarte(card) };
    }
    const t = norm(nomCarte(card));
    for (const [n, k] of CLES) {
      if (t === n || t.startsWith(n + ' ')) {
        const el = window.BDD && window.BDD.idx[BDD[k][0]];
        return { cle: k, id: BDD[k][0], type: (el && el.Type) || BDD[k][1], nom: (el && el.Nom) || BDD[k][2] || k };
      }
    }
    return null;
  }

  const echap = s => (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- Interface -------------------------------------------------------
  let actif = false;
  const bouton = document.createElement('button');
  bouton.id = 'btn-reglages';
  bouton.type = 'button';
  bouton.title = 'Proposer une modification de la base';
  bouton.innerHTML = '<span aria-hidden="true">⚙</span> Proposer une modification';

  const bandeau = document.createElement('div');
  bandeau.id = 'reglages-bandeau';
  bandeau.innerHTML = '<span><b>Mode réglages</b> · cliquez sur une case pour proposer une modification</span>' +
    '<button type="button" data-action="ajout">+ Proposer un ajout</button>' +
    '<button type="button" data-action="quitter">Quitter</button>' +
    '<a class="rg-lien-tdb" href="tableau-de-bord.html" title="Réservé au DAC Var Ouest">Tableau de bord DAC</a>';

  const fond = document.createElement('div');
  fond.id = 'reglages-modale';
  fond.hidden = true;

  function basculer(etat) {
    actif = etat === undefined ? !actif : etat;
    document.body.classList.toggle('mode-reglages', actif);
    bouton.classList.toggle('actif', actif);
    bouton.innerHTML = actif ? '<span aria-hidden="true">⚙</span> Quitter les réglages' : '<span aria-hidden="true">⚙</span> Proposer une modification';
  }

  function ouvrir(info) {
    const ajout = !info;
    const titre = ajout ? 'Proposer un ajout' : echap(info.affiche);
    // Bouton « Actions de la structure / du dispositif… » : ouvre le mémo DAC de l'acteur (memo.js)
    const typeActeur = info && info.bdd && String(info.bdd.id)[0] === 'A' ? String(info.bdd.type || '') : '';
    const libelleActions = /dispositif/i.test(typeActeur) ? 'Actions du dispositif' : /unit|p[oô]le/i.test(typeActeur) ? "Actions de l'unité" : /professionnel/i.test(typeActeur) ? 'Actions du professionnel' : 'Actions de la structure';
    const boutonActions = typeActeur && window.openMemo ? `<button type="button" class="rg-btn-actions">${libelleActions}</button>` : '';
    const ligneBase = ajout ? '' : (info.bdd
      ? `<div class="rg-fiche"><span class="rg-badge rg-${norm(info.bdd.type).replace(/ /g, '-')}">${echap(info.bdd.type)}</span><span class="rg-id">${echap(info.bdd.id)}</span>${info.bdd.nom !== info.affiche ? `<span class="rg-nom">${echap(info.bdd.nom)}</span>` : ''}${boutonActions}</div>${filiation(info.bdd.id)}`
      : '<div class="rg-fiche"><span class="rg-badge">Non répertorié</span><span class="rg-nom">Cette case n\'est pas encore dans la base</span></div>');
    const choix = ajout
      ? ['Un acteur (structure, dispositif, professionnel)', 'Une aide ou prestation', 'Un outil', 'Un besoin', 'Une flèche entre deux acteurs']
      : ['Corriger une information', 'Ajouter une précision (contact, communes, conditions…)', 'Ajouter un lien avec un autre acteur', 'Signaler qu\'elle n\'existe plus'];
    fond.innerHTML = `
      <div class="rg-boite" role="dialog" aria-modal="true" aria-labelledby="rg-titre">
        <button type="button" class="rg-fermer" aria-label="Fermer">×</button>
        <div class="rg-surtitre">${ajout ? 'Nouvelle proposition' : 'Proposer une modification'}</div>
        <h2 id="rg-titre">${titre}</h2>
        ${ligneBase}
        ${info && info.contexte ? `<div class="rg-contexte">${echap(info.contexte)}</div>` : ''}
        <form>
          <fieldset><legend>${ajout ? 'Que voulez-vous ajouter ?' : 'Que voulez-vous faire ?'}</legend>
            ${choix.map((c, i) => `<label class="rg-choix"><input type="radio" name="type" value="${echap(c)}" ${i === 0 ? 'checked' : ''}> ${echap(c)}</label>`).join('')}
          </fieldset>
          <label>Votre proposition<textarea name="texte" rows="4" required placeholder="${ajout ? 'Nom, rôle, à quel besoin il répond, à quelle étape, sur quel territoire…' : 'Ce qui est à corriger ou à ajouter…'}"></textarea></label>
          <div class="rg-deux">
            <label>Votre nom<input name="nom" required></label>
            <label>Votre structure<input name="structure" required></label>
          </div>
          <label>Votre e-mail <span class="rg-facultatif">(facultatif, pour vous recontacter)</span><input name="email" type="email"></label>
          <div class="rg-actions">
            <span class="rg-note">Votre proposition sera vérifiée par le DAC Var Ouest avant d'apparaître dans l'outil.</span>
            <button type="submit">Envoyer la proposition</button>
          </div>
        </form>
      </div>`;
    fond.hidden = false;
    fond.querySelector('textarea').focus();
    fond.querySelector('.rg-fermer').onclick = fermer;
    const btnActions = fond.querySelector('.rg-btn-actions');
    if (btnActions) btnActions.onclick = () => {
      const sous = [typeActeur, info.contexte].filter(Boolean).join(' · ');
      fermer();
      window.openMemo(info.bdd.id, { nom: info.bdd.nom || info.affiche, type: typeActeur, sous: sous });
    };
    fond.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      envoyer({
        nom: f.get('nom'), structure: f.get('structure'), email: f.get('email'),
        type: ajout ? 'Ajout' : (/n'existe plus/.test(f.get('type')) ? 'Suppression' : 'Modification'),
        objet: ajout ? OBJET_AJOUT[f.get('type')] : objetDe(info.bdd),
        id: info && info.bdd ? info.bdd.id : '',
        libelle: info ? info.affiche : '',
        texte: (ajout ? '' : f.get('type') + ' — ') + f.get('texte') + (info && info.contexte ? '\n[Vu sur : ' + info.contexte + ']' : '')
      });
    };
  }

  // Réponses attendues par la question « Sur quoi porte la proposition » du formulaire
  const OBJET_AJOUT = {
    'Un acteur (structure, dispositif, professionnel)': 'Acteur', 'Une aide ou prestation': 'Aide ou prestation',
    'Un outil': 'Outil', 'Un besoin': 'Besoin', 'Une flèche entre deux acteurs': 'Articulation'
  };
  const objetDe = bdd => !bdd ? 'Acteur' : (bdd.type === 'Aide ou prestation' || bdd.type === 'Outil' ? bdd.type : 'Acteur');

  // « Rattaché à » : la chaîne dispositif → unité/pôle → structure, lue dans la base
  function filiation(id) {
    const idx = window.BDD && window.BDD.idx;
    if (!idx || !idx[id]) return '';
    const chaine = [];
    let p = idx[id]['Rattaché à (ID)'], garde = 0;
    while (p && idx[p] && garde++ < 5) { chaine.push(idx[p].Nom); p = idx[p]['Rattaché à (ID)']; }
    return chaine.length ? `<div class="rg-filiation">Rattaché à : <b>${chaine.map(echap).join('</b> › <b>')}</b></div>` : '';
  }

  function fermer() { fond.hidden = true; fond.innerHTML = ''; }

  function envoyer(p) {
    const boite = fond.querySelector('.rg-boite');
    if (FORM.url && FORM.champs.texte) {
      const q = Object.keys(FORM.champs).filter(k => FORM.champs[k] && p[k]).map(k => FORM.champs[k] + '=' + encodeURIComponent(p[k])).join('&');
      const lienPrerempli = FORM.url + '?usp=pp_url&' + q;
      // Envoi direct au formulaire Google, sans l'ouvrir : la réponse arrive dans l'onglet « Propositions » du Sheet.
      fetch(FORM.url.replace(/viewform$/, 'formResponse'), {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: q
      }).catch(() => { window.open(lienPrerempli, '_blank', 'noopener'); });
      boite.innerHTML = '<button type="button" class="rg-fermer" aria-label="Fermer">×</button><div class="rg-ok">✓</div><h2>Merci, votre proposition est envoyée</h2>' +
        '<p>Le DAC Var Ouest va la vérifier avant qu\'elle apparaisse dans l\'outil.</p>' +
        '<p class="rg-note">Un problème ? <a href="' + lienPrerempli.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">Ouvrir le formulaire déjà rempli</a> et cliquer sur Envoyer.</p>';
    } else {
      const resume = `Proposition (${p.type}) — ${p.objet}${p.id ? ' ' + p.id : ''} ${p.libelle}\n${p.texte}\n\n${p.nom} · ${p.structure}${p.email ? ' · ' + p.email : ''}`;
      try { navigator.clipboard && navigator.clipboard.writeText(resume); } catch (e) { /* sans gravité */ }
      boite.innerHTML = '<button type="button" class="rg-fermer" aria-label="Fermer">×</button><h2>Formulaire en cours de raccordement</h2><p>L\'envoi automatique sera disponible très bientôt. Votre proposition a été copiée : vous pouvez la coller dans un e-mail au DAC Var Ouest.</p><pre class="rg-resume"></pre>';
      boite.querySelector('.rg-resume').textContent = resume;
    }
    boite.querySelector('.rg-fermer').onclick = fermer;
  }

  function contexteDe(card) {
    const bloc = card.closest('.block-besoin');
    const MOMENTS = { 'block-besoin-1': 'Accès à l\'offre de soin de la filière gériatrique', 'block-besoin-2': "Sortie d'hospitalisation", 'block-besoin-3': 'Maintien à domicile', 'block-besoin-4': 'Entrée en établissement' };
    const titre = bloc && MOMENTS[bloc.id] ? { textContent: MOMENTS[bloc.id] } : null;
    const ligne = card.closest('.b5-row, .b1-row, .b4-branch-row, .b4-lit-row-unified, .rad-row');
    const crit = ligne && ligne.querySelector('.b5-crit, .b1-crit, .b4-crit-tag, .b4-lit-crit-text');
    const morceaux = [];
    if (titre) morceaux.push(titre.textContent.replace(/\s+/g, ' ').trim());
    if (crit && crit.textContent.trim()) morceaux.push(crit.textContent.replace(/\s+/g, ' ').trim());
    return morceaux.join(' › ');
  }

  // Clic sur une case en mode réglages : on intercepte avant les autres actions
  document.addEventListener('click', e => {
    if (!actif || fond.contains(e.target) || bandeau.contains(e.target) || bouton.contains(e.target)) return;
    const card = e.target.closest('.block-besoin .sch-card, .block-besoin [id^="aides-"]');
    if (!card) return;
    e.preventDefault();
    e.stopPropagation();
    const affiche = nomCarte(card);
    ouvrir({ affiche, bdd: retrouver(card), contexte: contexteDe(card) });
  }, true);

  bandeau.addEventListener('click', e => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    if (a.dataset.action === 'ajout') ouvrir(null);
    if (a.dataset.action === 'quitter') basculer(false);
  });
  fond.addEventListener('click', e => { if (e.target === fond) fermer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!fond.hidden) fermer(); else if (actif) basculer(false); } });
  bouton.addEventListener('click', () => basculer());

  function init() {
    document.body.append(bouton, bandeau, fond);
    window.reglages = { basculer, ouvrir, retrouver };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
