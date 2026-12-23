// ========================================================
// FICHES ARTICULATION (ville / hôpital)
// Bouton « Fiche articulation » en haut des planches, à côté de « Plein écran ».
// Pour modifier une fiche : changer les textes dans FICHES ci-dessous.
//   - une fiche = une planche + un bassin hospitalier + un volet (onglet) :
//     clé 'Bassin|clinique' (coordination clinique) ou 'Bassin|territoriale' (coordination territoriale)
//   - colonnes > rubriques (titre + points)
//   - un point écrit P('…') s'affiche en bleu clair, H('…') en couleur hôpital, V('…') en couleur ville,
//     comme sur les supports d'origine ; une rubrique peut aussi avoir une couleur (cls)
// Un onglet sans fiche affiche « à compléter ».
// ========================================================
(function () {
  'use strict';

  const P = texte => ({ texte, cls: 'fa-clair' });
  const PG = (texte, sous) => ({ texte, sous, cls: 'fa-clair fa-gras' });  // bleu clair, en gras
  const G = texte => ({ texte, cls: 'fa-gras' });                          // bleu foncé, en gras
  const H = (texte, sous) => ({ texte, sous, cls: 'fa-hopital fa-gras' }); // proposition de l'hôpital
  const V = (texte, sous) => ({ texte, sous, cls: 'fa-ville fa-gras' });   // proposition de la ville

  const NOMS = {
    'block-besoin-3': "Maintien à domicile",
    'block-besoin-1': "Accès à l'offre de soin de la filière gériatrique"
  };

  const FICHES = {
    'block-besoin-1': {
      'Toulon|territoriale': {
        titre: "Les besoins d'articulation ville/hôpital et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de Toulon",
        objectif: "Pour une coordination territoriale pour un écosystème cohérent et réactif qui réduise les disparités territoriales",
        colonnes: [
          { titre: "Offre", rubriques: [
            { titre: "Mieux connaître l'offre hospitalière", points: [
              "Les critères d'admission",
              "Le territoire d'intervention",
              "Les modalités de sollicitations",
              "Le fonctionnement des dispositifs",
              "Les disponibilités des structures et des professionnels en temps réel"
            ] },
            { titre: "Améliorer l'accès à l'offre", points: [
              P("Disposer d'une EMG extra-hospitalière"),
              P("Augmenter les capacités en SMR « gériatriques », URCC, CMP, HDJ"),
              P("Renforcer la hotline"),
              P("Harmoniser les critères d'orientation"),
              P("Réduire les inégalités territoriales d'accès aux expertises gériatriques"),
              P("Augmenter les capacités pour les bilans initiaux"),
              P("Disposer d'une assistante sociale pour l'EMPSA"),
              P("Pouvoir compter sur des soins infirmiers plus facilement : IDEL, SSIAD")
            ] }
          ] },
          { titre: "Améliorer l'organisation du cadre d'intervention", rubriques: [
            { titre: "Anticiper les demandes de mesures de protection juridique", points: [] },
            { titre: "Éviter le recours aux urgences", points: [
              P("Améliorer l'efficience du recours aux urgences"),
              P("Proposer des filières gérontologiques (orthogériatrie, géronto-psy, neuro, cardiologie)"),
              P("Traiter la question de l'accès à la transfusion sanguine"),
              P("Proposer TLC assistée avec SAS et CPTS")
            ] },
            { titre: "Mieux articuler les services hospitaliers avec :", points: [
              P("Les médecins traitants"),
              P("Les services sociaux du conseil départemental (APA/UTS/CEV)"),
              P("Les délégués mandataires judiciaires"),
              P("L'HAD")
            ] }
          ] },
          { titre: "Déployer les outils du numérique", rubriques: [
            { points: [
              "Déployer des outils numériques interopérables",
              "Favoriser l'accès au Dossier Médical Partagé (DMP)",
              "Favoriser l'utilisation d'AZUREZO",
              "Utiliser la messagerie sécurisée de santé",
              "Développer la télésanté",
              "Proposer un annuaire de ressources : CASSI",
              "Proposer des tableaux de bord territoriaux",
              "Standardisation des parcours : formulaires d'adressage communs"
            ] }
          ] }
        ]
      },
      'Toulon|clinique': {
        titre: "Les besoins d'articulation et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de Toulon",
        objectif: "Pour une coordination clinique centrée sur les besoins de la personne âgée et la continuité de son parcours",
        colonnes: [
          { titre: "Garantir la continuité", rubriques: [
            { titre: "Améliorer la collaboration entre les acteurs", points: [
              "Avoir un référent unique et un numéro de téléphone dédié pour les services hospitaliers et les acteurs de la ville",
              "Organiser des réunions cliniques"
            ] },
            { titre: "Améliorer le repérage de la fragilité et de la perte d'autonomie à domicile", points: [
              P("Anticiper la perte d'autonomie et les troubles cognitifs (MT)"),
              { texte: "Projet SDIS (relevage)", cls: 'fa-ville' }
            ] },
            { titre: "Pouvoir compter sur un partage d'information sécurisé et actualisé", points: [] }
          ] },
          { titre: "Éviter les ruptures à l'hôpital", rubriques: [
            { titre: "Aux urgences", points: [
              P("Optimiser les liens avec les partenaires/adresseurs (éviter intermédiaire Régulation)"),
              P("Réévaluer la situation sociale plus rapidement suite au signalement des urgences"),
              { texte: "Optimiser la prise en charge aux urgences avec", sous: ["DLU à jour", "Présence directives anticipées dans les dossiers", "GIR à jour"], cls: 'fa-clair' },
              { texte: "Joindre plus facilement les IGU", cls: 'fa-ville' }
            ] },
            { titre: "Prévenir les hospitalisations évitables", points: [
              P("Utiliser davantage le court séjour gériatrique"),
              P("Avoir accès aux avis spécialisés plus facilement pour les MT")
            ] },
            { titre: "Anticiper les sorties d'hospitalisation", points: [
              P("Pouvoir joindre le MT plus facilement"),
              P("Pouvoir compter sur un suivi structuré de la ville"),
              P("Pouvoir disposer des aides nécessaires au retour à domicile"),
              P("Sortie patient dialysé difficile")
            ] }
          ] },
          { titre: "Améliorer l'utilisation des outils du numérique", rubriques: [
            { points: [
              G("Dossier partagé commun"),
              G("Développer la TLC assistée"),
              G("Tableau de bord de suivi des ruptures")
            ] }
          ] }
        ]
      },
      'Hyères|territoriale': {
        titre: "Les besoins et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de Hyères",
        objectif: "Une coordination territoriale pour un écosystème cohérent et réactif qui réduise les disparités territoriales",
        colonnes: [
          { titre: "Améliorer l'accès à l'offre", rubriques: [
            { titre: "Mieux connaître l'offre hospitalière", points: [
              { texte: "Les critères d'admission", cls: 'fa-ville' },
              { texte: "Le territoire d'intervention", cls: 'fa-ville' },
              { texte: "Les modalités de sollicitations", cls: 'fa-ville' },
              { texte: "Le fonctionnement des dispositifs", cls: 'fa-ville' },
              { texte: "Les disponibilités des structures et des professionnels en temps réel", cls: 'fa-ville' }
            ] },
            { titre: "Améliorer le niveau de l'offre hospitalière", points: [
              P("Disposer d'une EMG extra-hospitalière"),
              P("Disposer d'un CRT"),
              P("Augmenter les capacités en SMR « gériatriques », URCC"),
              P("Harmoniser les critères d'orientation"),
              P("Réduire les inégalités territoriales d'accès aux expertises gériatriques"),
              P("Pouvoir compter sur des soins infirmiers plus facilement : IDEL, SSIAD")
            ] },
            { titre: "Pallier l'absence de transport sanitaire qui rend difficile l'accès aux dispositifs proposés par René Sabran et le COS Beau Séjour", points: [
              P("Proposer la mise en place de transport à la demande sur la commune de Collobrières (à l'instar de Bormes-les-Mimosas et Le Lavandou)")
            ] }
          ] },
          { titre: "Améliorer l'organisation du cadre d'intervention des services hospitaliers", rubriques: [
            { titre: "Anticiper les demandes de mesures de protection juridique", points: [] },
            { titre: "Éviter le recours aux urgences", points: [
              PG("Améliorer l'efficience du recours aux urgences"),
              PG("Proposer des filières gérontologiques (orthogériatrie, géronto-psy, neuro, cardiologie)")
            ] },
            { titre: "Mieux articuler les services hospitaliers pour les entrées/sorties avec :", points: [
              "Les médecins traitants",
              "Les services sociaux du conseil départemental dont le service APA",
              "Les délégués mandataires judiciaires",
              "Les deux services d'HAD (mieux connaître les attentes de chacun)"
            ] }
          ] },
          { titre: "Déployer les outils du numérique", rubriques: [
            { points: [
              "Déployer des outils numériques interopérables",
              "Favoriser l'accès au Dossier Médical Partagé (DMP)",
              "Favoriser l'utilisation d'AZUREZO",
              "Utiliser la messagerie sécurisée de santé",
              "Développer la télésanté",
              "Proposer un annuaire de ressources",
              "Proposer des tableaux de bord territoriaux",
              "Standardisation des parcours : formulaires d'adressage communs"
            ] }
          ] }
        ]
      },
      'Hyères|clinique': {
        titre: "Les besoins et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de Hyères",
        objectif: "Pour une coordination clinique centrée sur les besoins de la personne âgée et la continuité de son parcours",
        colonnes: [
          { titre: "Garantir la continuité", rubriques: [
            { titre: "Améliorer la collaboration entre les acteurs", points: [
              "Avoir un référent unique et un numéro de téléphone dédié pour les services hospitaliers et les acteurs de la ville",
              "Organiser des réunions cliniques"
            ] },
            { titre: "Améliorer le repérage de la fragilité et de la perte d'autonomie à domicile", cls: 'fa-clair', points: [
              P("Projet SDIS pour les patients chuteurs"),
              P("Améliorer le suivi à domicile après l'hospitalisation")
            ] },
            { titre: "Pouvoir compter sur un partage d'information sécurisé et actualisé", points: [] }
          ] },
          { titre: "Éviter les ruptures", rubriques: [
            { titre: "Aux urgences", points: [
              H("Optimiser la prise en charge aux urgences avec", ["DLU à jour", "Présence directives anticipées dans les dossiers", "GIR à jour"]),
              V("Pouvoir joindre les IGU plus facilement")
            ] },
            { titre: "Anticiper les sorties d'hospitalisation", points: [
              P("Pouvoir joindre le MT plus facilement"),
              P("Pouvoir compter sur un suivi structuré de la ville"),
              P("Pouvoir disposer des aides nécessaires au retour à domicile")
            ] }
          ] },
          { titre: "Améliorer l'utilisation des outils du numérique", rubriques: [
            { titre: "Besoin d'un outil commun notamment pour les personnes isolées", points: [] },
            { titre: "Améliorer la connaissance des outils de communication existants : messagerie sécurisée, mail sécurisé, coordination", cls: 'fa-hopital', points: [] },
            { titre: "Faire en sorte que le cercle de soins ait accès aux mêmes informations", cls: 'fa-ville', points: [] }
          ] }
        ]
      },
      'La Seyne|territoriale': {
        titre: "Les besoins et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de La Seyne-sur-Mer",
        objectif: "Pour une coordination territoriale/organisationnelle pour un écosystème cohérent et réactif qui réduise les disparités territoriales",
        colonnes: [
          { titre: "Améliorer l'accès à l'offre", rubriques: [
            { titre: "Mieux connaître l'offre hospitalière", points: [
              V("Les critères d'admission"),
              V("Le territoire d'intervention"),
              V("Les modalités de sollicitations"),
              V("Le fonctionnement des dispositifs"),
              V("Les disponibilités des structures et des professionnels en temps réel")
            ] },
            { titre: "Améliorer le niveau de l'offre", cls: 'fa-clair', points: [
              P("Renforcer la hotline et créer une EMG extra-hospitalière, si besoin mutualisant les gériatres du CHITS"),
              P("Pouvoir compter sur des soins infirmiers plus facilement : IDEL, SSIAD"),
              P("Créer une HDJ gériatrique"),
              P("Redimensionner les locaux du service des urgences")
            ] }
          ] },
          { titre: "Améliorer l'organisation du cadre d'intervention des services hospitaliers", rubriques: [
            { titre: "Anticiper les demandes de mesures de protection juridique", points: [] },
            { titre: "Éviter le recours aux urgences", points: [
              P("Améliorer l'efficience du recours aux urgences"),
              P("Proposer des filières gérontologiques (orthogériatrie, géronto-psy, neuro, cardiologie)")
            ] },
            { titre: "Mieux articuler les services hospitaliers avec :", points: [
              P("Les médecins traitants"),
              P("Les services sociaux du conseil départemental dont le service APA"),
              P("Les délégués mandataires judiciaires"),
              P("L'HAD")
            ] }
          ] },
          { titre: "Déployer les outils du numérique", rubriques: [
            { points: [
              "Déployer des outils numériques interopérables",
              "Favoriser l'accès au Dossier Médical Partagé (DMP)",
              "Favoriser l'utilisation d'AZUREZO",
              "Utiliser la messagerie sécurisée de santé",
              "Développer la télésanté",
              "Proposer un annuaire de ressources",
              "Proposer des tableaux de bord territoriaux",
              "Standardisation des parcours : formulaires d'adressage communs"
            ] }
          ] }
        ]
      },
      'La Seyne|clinique': {
        titre: "Les besoins et les propositions des acteurs de la filière gériatrique (<span class=\"fa-hopital\">hôpital</span>/<span class=\"fa-ville\">ville</span>) du bassin hospitalier de La Seyne-sur-Mer",
        objectif: "Pour une coordination clinique centrée sur les besoins de la personne âgée et la continuité de son parcours",
        colonnes: [
          { titre: "Garantir la continuité", rubriques: [
            { titre: "Améliorer la collaboration entre les acteurs", points: [
              "Avoir un référent unique et un numéro de téléphone dédié pour les services hospitaliers et les acteurs de la ville",
              { texte: "Pouvoir solliciter l'EMPSA en direct", cls: 'fa-ville' },
              P("Avoir courrier « feedback » pour s'assurer de la continuité de la PEC après hospitalisation en CSG"),
              P("Proposer des réunions de concertation sur le territoire")
            ] },
            { titre: "Améliorer le repérage de la fragilité et de la perte d'autonomie à domicile", points: [
              P("Pouvoir solliciter l'UMG via les MT/IDEL, services sociaux")
            ] },
            { titre: "Pouvoir compter sur un partage d'information sécurisé et actualisé", points: [
              P("Accès aux données sociales pour les médecins de l'hôpital")
            ] }
          ] },
          { titre: "Éviter les ruptures à l'hôpital", rubriques: [
            { titre: "Aux urgences", points: [
              PG("Pouvoir disposer d'un document d'adressage pour optimiser la prise en charge aux urgences avec", ["Traitement en cours", "DLU à jour", "Présence directives anticipées dans les dossiers", "Coordonnées personne ayant sollicité les urgences"]),
              PG("Proposer un PERSONA « infection urinaire » : IPA libérale pourrait récupérer les résultats ECBU après sortie des urgences"),
              V("Accès aux IGU")
            ] },
            { titre: "Prévenir les hospitalisations évitables", points: [
              P("Utiliser davantage le court séjour gériatrique, montrer son efficacité aux MT")
            ] },
            { titre: "Anticiper les sorties d'hospitalisation", points: [
              P("Organiser conjointement les sorties"),
              P("Pouvoir compter sur un suivi structuré de la ville (ex. : TLC assistée à domicile)"),
              P("Pouvoir disposer des aides nécessaires au retour à domicile")
            ] }
          ] },
          { titre: "Améliorer l'utilisation des outils du numérique", rubriques: [
            { points: [
              G("Dossier partagé commun"),
              PG("Accès au DMP pour les PH du CHITS"),
              PG("Accès au volet social du DMP pour les professionnels de santé"),
              V("Développer la TLC assistée"),
              G("Tableau de bord de suivi des ruptures")
            ] }
          ] }
        ]
      }
    },
    // Fiche à écrire : reprendre la même forme que ci-dessus ('Toulon|clinique': { titre, objectif, colonnes })
    'block-besoin-3': {}
  };

  // Les deux onglets de chaque fiche
  const VOLETS = [
    { id: 'clinique', nom: 'Coordination clinique' },
    { id: 'territoriale', nom: 'Coordination territoriale' }
  ];
  const nomVolet = v => (VOLETS.find(x => x.id === v) || VOLETS[0]).nom;
  const fiche = (planche, bassin, volet) => (FICHES[planche] || {})[bassin + '|' + volet];

  let fenetre = null;
  let retourFocus = null;
  let courant = { planche: '', bassin: '', nom: '', volet: 'clinique' };

  function htmlFiche(f) {
    // chaque action peut être cliquée pour la marquer « prioritaire » (en rouge)
    const action = (texte, cls) => {
      const cle = cleAction(texte);
      return `class="fa-action ${cls || ''}${prioritaires.has(cle) ? ' fa-prio' : ''}" data-cle="${esc(cle)}" tabindex="0" role="button" aria-pressed="${prioritaires.has(cle)}"`;
    };
    const point = p => typeof p === 'string'
      ? `<li ${action(p)}>${p}</li>`
      : `<li ${action(p.texte, p.cls)}>${p.texte}${p.sous ? `<ul>${p.sous.map(x => `<li class="${p.cls}">${x}</li>`).join('')}</ul>` : ''}</li>`;
    return `
      <h2 class="fa-titre" id="fa-titre">${f.titre}</h2>
      <p class="fa-objectif">${f.objectif}</p>
      <div class="fa-legende">
        <span class="fa-legende-item"><i class="fa-pastille"></i>Action prioritaire</span>
        <span class="fa-legende-aide">Cliquez sur une action pour la marquer (ou la démarquer) comme prioritaire.</span>
      </div>
      <div class="fa-colonnes">
        ${f.colonnes.map(c => `
          <section class="fa-colonne">
            <h3>${c.titre}</h3>
            ${c.rubriques.map(r => `
              <div class="fa-rubrique">
                ${r.titre ? (r.points.length ? `<h4 class="${r.cls || ''}">${r.titre}</h4>` : `<h4 ${action(r.titre, r.cls)}>${r.titre}</h4>`) : ''}
                ${r.points.length ? `<ul>${r.points.map(point).join('')}</ul>` : ''}
              </div>`).join('')}
          </section>`).join('')}
      </div>`;
  }

  function htmlVide(planche, bassin, volet) {
    // autres bassins qui ont déjà une fiche pour ce volet
    const autres = Object.keys(FICHES[planche] || {}).filter(k => k.endsWith('|' + volet)).map(k => k.split('|')[0]);
    return `
      <h2 class="fa-titre" id="fa-titre">Les besoins d'articulation ville/hôpital — ${nomVolet(volet).toLowerCase()}</h2>
      <div class="fa-vide">
        <p><b>Fiche à compléter</b></p>
        <p>Le volet « ${nomVolet(volet)} » n'est pas encore renseigné pour le bassin hospitalier de ${bassin}.</p>
        ${autres.map(b => `<button type="button" class="fa-btn" data-voir="${b}">Voir la fiche du bassin de ${b}</button>`).join('')}
      </div>`;
  }

  // ---- Actions prioritaires : enregistrées dans ce navigateur ----
  const CLE_STOCKAGE = 'fiche-articulation-prioritaires';
  let prioritaires = new Set();
  try { prioritaires = new Set(JSON.parse(localStorage.getItem(CLE_STOCKAGE) || '[]')); } catch (e) {}
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cleAction = texte => [courant.planche, courant.bassin, courant.volet, String(texte).replace(/<[^>]*>/g, '')].join('|');
  function basculer(el) {
    // la priorisation est un outil de travail : seulement en Espace DAC
    if (window.espaceDac && !window.espaceDac()) return;
    const cle = el.dataset.cle;
    if (prioritaires.has(cle)) prioritaires.delete(cle); else prioritaires.add(cle);
    const oui = prioritaires.has(cle);
    el.classList.toggle('fa-prio', oui);
    el.setAttribute('aria-pressed', oui);
    try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify([...prioritaires])); } catch (e) {}
  }

  function afficher(planche, idBassin, nomBassin, volet) {
    courant = { planche, bassin: idBassin, nom: nomBassin, volet };
    const f = fiche(planche, idBassin, volet);
    fenetre.querySelector('.fa-planche').textContent = NOMS[planche] || '';
    fenetre.querySelector('.fa-bassin').textContent = 'Bassin hospitalier de ' + nomBassin;
    fenetre.querySelectorAll('.fa-onglet').forEach(o => {
      const actif = o.dataset.volet === volet;
      o.classList.toggle('actif', actif);
      o.setAttribute('aria-selected', actif ? 'true' : 'false');
      o.classList.toggle('vide', !fiche(planche, idBassin, o.dataset.volet));
    });
    fenetre.querySelector('.fa-corps').innerHTML = f ? htmlFiche(f) : htmlVide(planche, nomBassin, volet);
    fenetre.querySelector('[data-imprimer]').hidden = !f;
    fenetre.querySelectorAll('[data-voir]').forEach(b => {
      b.onclick = () => { afficher(planche, b.dataset.voir, b.dataset.voir, volet); fenetre.querySelector('.fa-fermer').focus(); };
    });
    fenetre.querySelector('.fa-page').scrollTop = 0;
  }

  function ouvrir(planche, volet) {
    retourFocus = document.activeElement;
    const id = document.body.dataset.bassin || 'Toulon';
    // par défaut : le premier onglet déjà rempli pour ce bassin
    const v = volet || (VOLETS.find(x => fiche(planche, id, x.id)) || VOLETS[0]).id;
    afficher(planche, id, window.bassinNom ? window.bassinNom() : id, v);
    fenetre.hidden = false;
    if (!tutoEnCours()) fenetre.querySelector('.fa-fermer').focus();
  }

  // Pendant le tutoriel, c'est lui qui garde le clavier
  const tutoEnCours = () => !!document.getElementById('tuto');

  function fermer() {
    if (fenetre.hidden) return;
    fenetre.hidden = true;
    if (!tutoEnCours() && retourFocus && retourFocus.focus) retourFocus.focus({ preventScroll: true });
  }

  function imprimer() {
    const page = document.createElement('style');
    page.textContent = '@page { size: A4 landscape; margin: 10mm; }';
    document.head.appendChild(page);
    document.body.classList.add('fa-impression');
    const fin = () => { document.body.classList.remove('fa-impression'); page.remove(); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    window.print();
  }

  function init() {
    fenetre = document.createElement('div');
    fenetre.id = 'fiche-articulation';
    fenetre.hidden = true;
    fenetre.innerHTML = `
      <div class="fa-page" role="dialog" aria-modal="true" aria-labelledby="fa-titre">
        <div class="fa-haut">
          <div>
            <div class="fa-sur">Fiche articulation</div>
            <div class="fa-sous"><b class="fa-planche"></b> · <span class="fa-bassin"></span></div>
          </div>
          <div class="fa-actions">
            <button type="button" class="fa-btn" data-imprimer>Imprimer</button>
            <button type="button" class="fa-btn fa-fermer">Fermer</button>
          </div>
          <img class="fa-logo" src="assets/logo_dac_complet.png" alt="DAC Var Ouest">
        </div>
        <div class="fa-onglets" role="tablist" aria-label="Volets de la fiche">
          ${VOLETS.map(v => `<button type="button" class="fa-onglet" role="tab" data-volet="${v.id}">${v.nom}</button>`).join('')}
        </div>
        <div class="fa-corps" role="tabpanel"></div>
      </div>`;
    document.body.appendChild(fenetre);

    fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
    fenetre.querySelector('.fa-fermer').onclick = fermer;
    fenetre.querySelector('[data-imprimer]').onclick = imprimer;
    const corps = fenetre.querySelector('.fa-corps');
    corps.addEventListener('click', e => {
      const el = e.target.closest('.fa-action');
      if (el && corps.contains(el)) basculer(el);
    });
    corps.addEventListener('keydown', e => {
      const el = e.target.closest('.fa-action');
      if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); basculer(el); }
    });
    fenetre.querySelectorAll('.fa-onglet').forEach(o => {
      o.onclick = () => afficher(courant.planche, courant.bassin, courant.nom, o.dataset.volet);
    });
    // Échap ferme la fiche sans quitter le plein écran de la planche ; Tab reste dans la fiche
    document.addEventListener('keydown', e => {
      if (fenetre.hidden || tutoEnCours()) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fermer(); }
      if (e.key === 'Tab') {
        const b = [...fenetre.querySelectorAll('button, .fa-action')].filter(x => !x.hidden);
        const i = b.indexOf(document.activeElement);
        e.preventDefault();
        b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    }, true);

    // Utilisé par le tutoriel (tuto.js)
    window.ouvrirFicheArticulation = ouvrir;
    window.fermerFicheArticulation = fermer;

    document.querySelectorAll('.btn-roof-articulation').forEach(b => {
      b.addEventListener('click', e => { e.stopPropagation(); ouvrir(b.dataset.articulation); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
