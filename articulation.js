// ========================================================
// FICHES ARTICULATION (ville / hôpital)
// Bouton « Fiche articulation » en haut des planches, à côté de « Plein écran ».
// Pour modifier une fiche : changer les textes dans FICHES ci-dessous.
//   - une fiche = une planche + un bassin hospitalier
//   - colonnes > rubriques (titre + points)
//   - un point écrit P('…') s'affiche en bleu clair, comme sur le support d'origine
// Un bassin sans fiche affiche « à compléter ».
// ========================================================
(function () {
  'use strict';

  const P = texte => ({ texte, clair: true });

  const NOMS = {
    'block-besoin-3': "Maintien à domicile",
    'block-besoin-1': "Accès à l'offre de soin de la filière gériatrique"
  };

  const FICHES = {
    'block-besoin-1': {
      'Toulon': {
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
      }
    },
    // Même contenu que ci-dessus pour l'instant ; les deux fiches se modifient séparément
    'block-besoin-3': {
      'Toulon': {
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
      }
    }
  };

  let fenetre = null;
  let retourFocus = null;

  function htmlFiche(f) {
    const point = p => typeof p === 'string' ? `<li>${p}</li>` : `<li class="fa-clair">${p.texte}</li>`;
    return `
      <h2 class="fa-titre" id="fa-titre">${f.titre}</h2>
      <p class="fa-objectif">${f.objectif}</p>
      <div class="fa-colonnes">
        ${f.colonnes.map(c => `
          <section class="fa-colonne">
            <h3>${c.titre}</h3>
            ${c.rubriques.map(r => `
              <div class="fa-rubrique">
                ${r.titre ? `<h4>${r.titre}</h4>` : ''}
                ${r.points.length ? `<ul>${r.points.map(point).join('')}</ul>` : ''}
              </div>`).join('')}
          </section>`).join('')}
      </div>`;
  }

  function htmlVide(planche, bassin) {
    const autres = Object.keys(FICHES[planche] || {});
    return `
      <h2 class="fa-titre" id="fa-titre">Les besoins d'articulation ville/hôpital</h2>
      <div class="fa-vide">
        <p><b>Fiche à compléter</b></p>
        <p>Le contenu de cette fiche n'est pas encore renseigné pour le bassin hospitalier de ${bassin}.</p>
        ${autres.map(b => `<button type="button" class="fa-btn" data-voir="${b}">Voir la fiche du bassin de ${b}</button>`).join('')}
      </div>`;
  }

  function afficher(planche, idBassin, nomBassin) {
    const f = (FICHES[planche] || {})[idBassin];
    fenetre.querySelector('.fa-planche').textContent = NOMS[planche] || '';
    fenetre.querySelector('.fa-bassin').textContent = 'Bassin hospitalier de ' + nomBassin;
    fenetre.querySelector('.fa-corps').innerHTML = f ? htmlFiche(f) : htmlVide(planche, nomBassin);
    fenetre.querySelector('[data-imprimer]').hidden = !f;
    fenetre.querySelectorAll('[data-voir]').forEach(b => {
      b.onclick = () => { afficher(planche, b.dataset.voir, b.dataset.voir); fenetre.querySelector('.fa-fermer').focus(); };
    });
    fenetre.querySelector('.fa-page').scrollTop = 0;
  }

  function ouvrir(planche) {
    retourFocus = document.activeElement;
    const id = document.body.dataset.bassin || 'Toulon';
    afficher(planche, id, window.bassinNom ? window.bassinNom() : id);
    fenetre.hidden = false;
    fenetre.querySelector('.fa-fermer').focus();
  }

  function fermer() {
    fenetre.hidden = true;
    if (retourFocus && retourFocus.focus) retourFocus.focus({ preventScroll: true });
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
        <div class="fa-corps"></div>
      </div>`;
    document.body.appendChild(fenetre);

    fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
    fenetre.querySelector('.fa-fermer').onclick = fermer;
    fenetre.querySelector('[data-imprimer]').onclick = imprimer;
    // Échap ferme la fiche sans quitter le plein écran de la planche ; Tab reste dans la fiche
    document.addEventListener('keydown', e => {
      if (fenetre.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fermer(); }
      if (e.key === 'Tab') {
        const b = [...fenetre.querySelectorAll('button')].filter(x => !x.hidden);
        const i = b.indexOf(document.activeElement);
        e.preventDefault();
        b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    }, true);

    document.querySelectorAll('.btn-roof-articulation').forEach(b => {
      b.addEventListener('click', e => { e.stopPropagation(); ouvrir(b.dataset.articulation); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
