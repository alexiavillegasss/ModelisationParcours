# Parcours PA – Var Ouest (DAC Var Ouest)

Outil web qui présente, sous forme de schéma interactif, le parcours des personnes âgées sur le territoire Var Ouest : qui fait quoi, à quel moment, et qui contacter. Il est porté par le DAC Var Ouest.

L'outil est une **page web statique** (HTML, CSS et JavaScript, sans installation ni compilation). Ses données viennent d'une **Google Sheet**, la base « BDD PARCOURS PA - DAC VO », qui est la seule source de référence.

---

## Ce que l'on trouve dans l'outil

- **Quatre planches**, une par moment de vie, dessinées dans `index.html` :
  - Maintien à domicile (`block-besoin-3`)
  - Filière gériatrique de l'hôpital (`block-besoin-1`)
  - Sortie d'hospitalisation (`block-besoin-2`)
  - Entrée en établissement (`block-besoin-4`)
- **Vue d'ensemble** : carte de synthèse qui ouvre chaque planche, avec la frise des étapes du PRIOCA.
- **Fiche d'une structure** : un clic sur une case ouvre son flyer (dossier `assets/flyers/`) et sa fiche (description, public cible, critères d'accès) lue dans la base.
- **Orienter par besoin** : un assistant en trois questions (de quoi la personne a besoin, quel besoin précis, qui contacter).
- **Cartes des CRT et des CPTS du Var**, avec le flyer de chaque CRT et le Mémo DAC de chaque CPTS.
- **Recherche** et **exports CSV / JSON**, construits à partir de la base.
- **Tutoriel guidé** au premier lancement, puis avec le bouton « ? Tutoriel ».
- **Mode réglages ⚙** pour proposer une modification d'une case (voir plus bas).

---

## Comment circulent les données

```
Google Sheet « BDD PARCOURS PA - DAC VO »
        │  (Apps Script : apps-script/pont.gs, publié en application web)
        ▼
   le « pont »  ──►  index.html (planches, fiches, recherche, exports)
        ▲                │
        │                │  mode réglages ⚙ : « Proposer une modification »
        │                ▼
        │        Google Forms  ──►  onglet « Propositions » de la Sheet
        │
   tableau-de-bord.html (DAC, avec code secret) : valide ou refuse les propositions
```

1. **La base.** La Google Sheet contient les onglets Acteurs, Aides et prestations, Outils, Besoins, Réponses et Articulations. Seules les lignes au statut « Validé » sont affichées. Dans l'onglet Acteurs :
   - la colonne « Identifiant schéma » relie une ligne à la case du schéma (attribut `data-id`) ;
   - les colonnes « Description », « Public cible » et « Critères d'accès » alimentent la fiche, la recherche et les exports ;
   - la colonne « Libellé sur les planches » remplace le texte de la case, et la colonne « Type » met en gris les dispositifs.
2. **Le pont.** `apps-script/pont.gs` est collé dans la Google Sheet (Extensions > Apps Script) et publié en application web. Il lit les onglets par le nom de leurs colonnes : une nouvelle colonne est visible sans republier le script. La lecture publique (`?action=lire`) ne renvoie que les lignes validées ; les autres actions (propositions, validation, mémos) demandent le code secret défini en tête du fichier.
3. **L'affichage.** `base-live.js` interroge le pont au chargement et met à jour les planches : libellés, cases retirées de la base, nouvelles réponses validées. Si le pont ne répond pas, l'outil garde la dernière version connue (mémorisée dans le navigateur) ou, à défaut, le contenu d'origine des planches.
4. **Les propositions.** En mode réglages ⚙, on clique sur une case pour proposer une modification. `reglages.js` l'envoie au Google Forms relié à la base, et elle arrive dans l'onglet « Propositions ».
5. **La validation.** `tableau-de-bord.html` est réservé au DAC. Avec le code secret, on y relit les propositions, on les accepte ou les refuse, et on enregistre la modification dans la base ; elle apparaît alors sur les planches. Les Mémos DAC des CPTS sont aussi enregistrés dans la base (onglet « Mémos CPTS »).

---

## Ouvrir l'outil

- **Sous Windows** : double-cliquer sur `Lancer_Application.bat`, qui ouvre `index.html` dans le navigateur.
- **Ailleurs** : ouvrir directement `index.html` dans un navigateur, ou publier le dossier sur n'importe quel hébergement de pages statiques.

Aucun serveur local n'est nécessaire. Une connexion internet est utile pour lire la base à jour ; sans elle, l'outil s'affiche avec la dernière version connue.

---

## Contenu du dossier

**Pages**
- `index.html` : l'outil (planches, vue d'ensemble, fenêtres).
- `tableau-de-bord.html` : tableau de bord du DAC pour valider les propositions.

**Scripts principaux**
- `app.js` : logique générale (navigation entre planches, zoom, fenêtre du flyer, recherche, exports CSV / JSON).
- `base-live.js` : lecture de la base Google Sheet par le pont, et fiche d'une case (`window.ficheDeCase`).
- `reglages.js` : mode réglages ⚙ et envoi des propositions au Google Forms.
- `wizard.js` : écran « Orienter par besoin ».
- `crt_module.js` : carte des CRT du Var et flyers des CRT.
- `cpts_module.js` : carte des CPTS du Var.
- `memo.js` : Mémos DAC des CPTS et bilans de rencontre (« Actions »).
- `tuto.js` : tutoriel guidé.

**Scripts d'affichage des planches**
- `synth-map.js` : carte de la vue d'ensemble.
- `prioca.js` : visuels des étapes du PRIOCA.
- `lisibilite.js` : thèmes repliables, sigles, légende compacte.
- `dispositifs.js` : fond gris des dispositifs, fond blanc des structures.
- `fleches.js`, `rad-fleches.js`, `aides-autonomie.js` : flèches des planches.

**Styles** : `styles.css` (base), `theme-dac.css` (charte DAC), `index.css`, `lisibilite.css`, `orienter.css`, `prioca.css`, `memo.css`, `reglages.css`, `tuto.css`, `aides-autonomie.css`, `sortie-hospitalisation.css`.

**Autres**
- `apps-script/pont.gs` : le pont entre l'outil et la Google Sheet (à coller dans Apps Script).
- `assets/` : logos, illustrations, cartes, visuels du PRIOCA et flyers des structures (`assets/flyers/`, en PDF et PNG).
- `Lancer_Application.bat` : lanceur pour Windows.

---

## Modifier le contenu

- **Une information sur une structure** (nom, description, public, critères, contact) : la modifier dans la Google Sheet, ou la proposer depuis l'outil en mode réglages ⚙ puis la valider dans le tableau de bord.
- **Un flyer** : déposer le fichier dans `assets/flyers/` (PDF et image PNG du même nom) et l'associer à la case dans `app.js` (tableau `STRUCTURE_DOC_MAPPING`, par identifiant de case).
- **La forme d'une planche** (lignes, colonnes, flèches) : elle est dessinée dans `index.html` et les scripts d'affichage ci-dessus.
- **Les textes du tutoriel** : tableau `ETAPES_PLANCHE` dans `tuto.js`.
