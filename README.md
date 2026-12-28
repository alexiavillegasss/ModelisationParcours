# Modélisation du parcours Personnes Âgées — DAC Var Ouest

Application web interactive qui présente le parcours des personnes âgées sur 4 **moments de vie** (Maintien à domicile, Accès à l'offre de soin de la filière gériatrique, Sortie d'hospitalisation, Entrée en établissement), pour les bassins hospitaliers de **Toulon**, **La Seyne-sur-Mer** et **Hyères** (Brignoles à venir).

## Ouvrir l'application

Double-cliquez sur `index.html` (ou sur `Lancer_Application.bat`). Aucune installation n'est nécessaire.

## Ce que l'on peut faire

- **Vue d'ensemble** des 4 moments de vie, puis ouverture d'une planche en zoom lisible.
- **Bassin hospitalier** (en haut) : les cases et les cartes s'adaptent au bassin choisi.
- **Clic sur une structure** : son **Mémo DAC** (flyer officiel, ou fiche à compléter avec son état de vérification), ses liens « Flyer structure » et « Fiche CASSI », et ses **Actions** (réservées au DAC).
- **Cartes interactives** des CPTS, des CLIC et des CRT : un Mémo DAC et des Actions par territoire.
- **Orienter par besoin**, **tutoriel** guidé (bouton « ? Tutoriel »), **mode ⚙** pour proposer une modification.

## Où sont les données

La base de données est le **Google Sheet « BDD PARCOURS PA - DAC VO »** (acteurs, besoins, réponses, mémos et actions). L'application la lit et y écrit par un petit « pont » Google Apps Script (`apps-script/pont.gs`, copie de sauvegarde). Le code secret du pont n'est jamais écrit dans ce dépôt.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page : les 4 planches et les fenêtres |
| `app.js` | Zoom, navigation, recherche, fenêtre « Mémo DAC » des structures |
| `base-live.js` | Lecture du Google Sheet et mise à jour des cases |
| `bassin.js` | Sélecteur de bassin hospitalier (cases et cartes) |
| `memo.js` / `memo.css` | Mémos DAC et fiches Actions (CPTS, CLIC, structures) |
| `cpts_module.js`, `clic_module.js`, `crt_module.js` | Cartes des CPTS, des CLIC et des CRT |
| `articulation.js` / `articulation.css` | Fiches articulation ville / hôpital (bouton en haut des planches) ; le texte des fiches est au début du fichier `.js` |
| `reglages.js` | Mode ⚙ : propositions de modification, validation |
| `wizard.js` | « Orienter par besoin » |
| `tuto.js` / `tuto.css` | Tutoriel guidé |
| `annuaire.js` / `annuaire.css` | Annuaire « Qui appeler ? » à imprimer, par bassin, classé par moment de vie puis par besoin (construit depuis la base) |
| `accueil.js` / `accueil.css` | Écran d'accueil (2 portes d'entrée) et bouton « Espace DAC » (outils de travail de l'équipe) |
| `synth-map.js` | Vue d'ensemble des 4 moments de vie |
| `lisibilite.js`, `fleches.js`, `rad-fleches.js`, `prioca.js`, `aides-autonomie.js`, `dispositifs.js` | Mise en forme des planches (flèches, couleurs, bandeaux) |
| `styles.css`, `index.css`, `theme-dac.css` et autres `.css` | Apparence (charte du DAC) |
| `tableau-de-bord.html` | Tableau de bord du DAC |
| `data/` | Données de secours si la base n'est pas joignable |
| `assets/` | Images, logos, cartes, flyers |

Après une modification d'un fichier `.js` ou `.css`, changer le numéro `?v=…` dans `index.html` pour que les navigateurs rechargent la nouvelle version.
