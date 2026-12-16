/**
 * ============================================================
 *  PONT entre l'outil « Parcours PA » et la base Google Sheet
 *  « BDD PARCOURS PA - DAC VO » — DAC Var Ouest
 * ============================================================
 *
 *  À coller dans : Google Sheet > Extensions > Apps Script
 *
 *  ⚠️ UNE SEULE CHOSE À MODIFIER : le code secret ci-dessous.
 *     Choisissez un code (au moins 8 caractères), gardez-le pour vous.
 *     C'est ce code qu'on tapera dans le tableau de bord de l'outil.
 */
const CODE_SECRET = 'A-REMPLACER-PAR-VOTRE-CODE';

/* ------------------------------------------------------------
 *  Rien à modifier en dessous de cette ligne
 * ------------------------------------------------------------ */

// Onglets de la base et préfixe de leurs identifiants
const ONGLETS = {
  'Acteurs': 'A',
  'Aides et prestations': 'P',
  'Outils': 'O',
  'Besoins': 'B',
  'Réponses': 'R',
  'Articulations': 'L'
};
const ONGLET_PROPOSITIONS = 'Propositions';
// « À vérifier » : acteurs trouvés par recherche pour les autres bassins, affichés en pointillés
const STATUTS_VISIBLES = ['Validé', 'À vérifier'];
const ONGLET_MEMOS = 'Mémos CPTS';

/** Lecture (GET) : ?action=lire  |  ?action=propositions&code=...  |  ?action=base&code=... */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    switch (p.action) {
      case 'lire':
        return json({ ok: true, base: lireBase(true) });
      case 'base':
        verifierCode(p.code);
        return json({ ok: true, base: lireBase(false), listes: lireListes() });
      case 'propositions':
        verifierCode(p.code);
        return json({ ok: true, propositions: lirePropositions() });
      case 'memos':
        verifierCode(p.code);
        return json({ ok: true, memos: lireMemos() });
      case 'memos-publics':
        // Sans code : uniquement les Mémos DAC validés (fiches de présentation, pas les Actions)
        return json({ ok: true, memos: lireMemosPublics() });
      case 'test':
        verifierCode(p.code);
        return json({ ok: true, message: 'Le pont fonctionne et le code est bon.' });
      default:
        return json({ ok: true, message: 'Pont Parcours PA – DAC Var Ouest. Actions : lire, base, propositions, memos, memos-publics, test.' });
    }
  } catch (err) {
    return json({ ok: false, erreur: String(err.message || err) });
  }
}

/** Écriture (POST, corps JSON) : { code, action: 'decider' | 'enregistrer', ... } */
function doPost(e) {
  let d = {};
  try {
    d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    verifierCode(d.code);
    const verrou = LockService.getScriptLock();
    verrou.waitLock(20000);
    try {
      if (d.action === 'decider') return json(Object.assign({ ok: true }, decider(d)));
      if (d.action === 'enregistrer') return json(Object.assign({ ok: true }, enregistrer(d)));
      if (d.action === 'memo') return json(Object.assign({ ok: true }, enregistrerMemo(d)));
      throw new Error('Action inconnue : ' + d.action);
    } finally {
      verrou.releaseLock();
    }
  } catch (err) {
    return json({ ok: false, erreur: String(err.message || err) });
  }
}

/* ---------- Lecture ---------- */

function lireBase(seulementValides) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const base = {};
  Object.keys(ONGLETS).forEach(nom => {
    const feuille = ss.getSheetByName(nom);
    if (!feuille) return;
    let lignes = lireLignes(feuille);
    if (seulementValides) lignes = lignes.filter(l => STATUTS_VISIBLES.indexOf(String(l['Statut'] || '').trim()) !== -1);
    base[nom] = lignes;
  });
  return base;
}

function lireListes() {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Listes');
  if (!feuille) return {};
  const v = feuille.getDataRange().getDisplayValues();
  const listes = {};
  (v[0] || []).forEach((titre, c) => {
    if (!titre) return;
    listes[titre] = v.slice(1).map(r => r[c]).filter(x => x !== '');
  });
  return listes;
}

function lirePropositions() {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_PROPOSITIONS);
  if (!feuille) return [];
  return lireLignes(feuille, true);
}

// Transforme un onglet en liste d'objets { 'Nom de colonne': valeur }, en ignorant les lignes vides
function lireLignes(feuille, avecNumero) {
  const v = feuille.getDataRange().getDisplayValues();
  if (v.length < 2) return [];
  const entetes = v[0].map(h => String(h).trim());
  const res = [];
  for (let i = 1; i < v.length; i++) {
    const ligne = v[i];
    if (!ligne[0] && !ligne[1]) continue;
    const o = {};
    entetes.forEach((h, c) => { if (h) o[h] = ligne[c]; });
    if (avecNumero) o._ligne = i + 1;
    res.push(o);
  }
  return res;
}

/* ---------- Écriture ---------- */

// Décision sur une proposition : { ligne, decision: 'Validé'|'Refusé'|'En attente', valideur, commentaire }
function decider(d) {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_PROPOSITIONS);
  const ligne = Number(d.ligne);
  if (!feuille || !ligne || ligne < 2) throw new Error('Proposition introuvable.');
  const entetes = feuille.getRange(1, 1, 1, feuille.getLastColumn()).getDisplayValues()[0].map(h => String(h).trim());
  const ecrire = (titre, valeur) => {
    const c = entetes.indexOf(titre);
    if (c !== -1 && valeur !== undefined) feuille.getRange(ligne, c + 1).setValue(valeur);
  };
  ecrire('Validé', d.decision || '');
  ecrire('Validé par', d.valideur || '');
  ecrire('Date de validation', new Date());
  if (d.commentaire !== undefined) ecrire('Commentaire du DAC', d.commentaire);
  return { ligne: ligne, decision: d.decision };
}

// Crée ou modifie un élément : { onglet: 'Acteurs', id: 'A012' (vide = création), champs: { 'Nom': '...', ... } }
function enregistrer(d) {
  const prefixe = ONGLETS[d.onglet];
  if (!prefixe) throw new Error('Onglet non autorisé : ' + d.onglet);
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(d.onglet);
  const derniereCol = feuille.getLastColumn();
  const entetes = feuille.getRange(1, 1, 1, derniereCol).getDisplayValues()[0].map(h => String(h).trim());
  const colId = entetes.indexOf('ID');
  const ids = feuille.getRange(2, colId + 1, Math.max(feuille.getLastRow() - 1, 1), 1).getDisplayValues().map(r => r[0]);

  let ligne, id = String(d.id || '').trim();
  if (id) {
    const i = ids.indexOf(id);
    if (i === -1) throw new Error('Identifiant introuvable : ' + id);
    ligne = i + 2;
  } else {
    // nouvel identifiant : le plus grand numéro existant + 1
    const max = ids.reduce((m, x) => {
      const n = String(x).indexOf(prefixe) === 0 ? parseInt(String(x).slice(1), 10) : 0;
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    id = prefixe + String(max + 1).padStart(3, '0');
    ligne = ids.filter(x => x !== '').length + 2;
    feuille.getRange(ligne, colId + 1).setValue(id);
  }

  const champs = Object.assign({}, d.champs || {});
  if (entetes.indexOf('Date') !== -1) champs['Date'] = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
  Object.keys(champs).forEach(titre => {
    const c = entetes.indexOf(titre);
    if (c === -1 || titre === 'ID' || /\(auto\)/.test(titre)) return; // on ne touche ni à l'ID ni aux colonnes calculées
    feuille.getRange(ligne, c + 1).setValue(champs[titre]);
  });
  return { id: id, ligne: ligne };
}

/* ---------- Mémos CPTS (rencontres DAC / CPTS) ---------- */

// Les mémos sont réservés au DAC : lecture et écriture demandent le code.
function lireMemos() {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_MEMOS);
  if (!feuille) return [];
  return lireLignes(feuille);
}

// Mémos DAC validés, lisibles par tous les professionnels : seulement les colonnes « Mémo – … »
function lireMemosPublics() {
  return lireMemos()
    .filter(m => /^Validé/.test(String(m['Mémo – Statut'] || '')))
    .map(m => {
      const o = { 'Identifiant CPTS': m['Identifiant CPTS'], 'Nom (CPTS ou structure)': m['Nom (CPTS ou structure)'] };
      Object.keys(m).forEach(k => { if (k.indexOf('Mémo – ') === 0) o[k] = m[k]; });
      return o;
    });
}

// Enregistre le mémo d'une CPTS : { cpts: 'cpts-lsto', valideur, champs: { 'Les plus du territoire': '...', ... } }
function enregistrerMemo(d) {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_MEMOS);
  if (!feuille) throw new Error('Onglet « ' + ONGLET_MEMOS + ' » introuvable.');
  const entetes = feuille.getRange(1, 1, 1, feuille.getLastColumn()).getDisplayValues()[0].map(h => String(h).trim());
  const colId = entetes.indexOf('Identifiant CPTS');
  const id = String(d.cpts || '').trim();
  if (!id) throw new Error('CPTS non précisée.');
  const ids = feuille.getRange(2, colId + 1, Math.max(feuille.getLastRow() - 1, 1), 1).getDisplayValues().map(r => r[0]);
  let i = ids.indexOf(id), ligne;
  if (i === -1) { ligne = ids.filter(x => x !== '').length + 2; feuille.getRange(ligne, colId + 1).setValue(id); }
  else ligne = i + 2;
  const champs = Object.assign({}, d.champs || {});
  champs['Mis à jour par'] = d.valideur || '';
  champs['Date'] = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm');
  Object.keys(champs).forEach(titre => {
    const c = entetes.indexOf(titre);
    if (c === -1 || titre === 'Identifiant CPTS') return;
    feuille.getRange(ligne, c + 1).setValue(String(champs[titre]));
  });
  return { cpts: id, ligne: ligne };
}

/* ---------- Outils ---------- */

function verifierCode(code) {
  if (!CODE_SECRET || CODE_SECRET === 'A-REMPLACER-PAR-VOTRE-CODE') throw new Error('Le code secret n\'a pas été choisi dans le script.');
  if (String(code || '') !== CODE_SECRET) throw new Error('Code incorrect.');
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
