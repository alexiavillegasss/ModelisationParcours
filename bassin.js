// ========================================================
// BASSIN HOSPITALIER : un même schéma, adapté à chaque bassin
// - Sélecteur en haut de l'écran (bande de légende) : Toulon, La Seyne-sur-Mer,
//   Hyères, Brignoles (à venir).
// - Chaque case est reliée à un acteur de la base (onglet Acteurs). Sa colonne
//   « Bassin(s) hospitalier(s) » dit où il intervient : « Tous les bassins »,
//   ou un ou plusieurs bassins séparés par des virgules (« Toulon, La Seyne »).
//   Une case dont l'acteur n'intervient pas dans le bassin choisi est masquée.
// - Les acteurs au statut « À vérifier » (trouvés par recherche) s'affichent
//   en pointillés orange, en attendant d'être validés.
// - Le bassin choisi est gardé sur l'ordinateur (et dans l'adresse : #bassin=Hyères).
// ========================================================
(function () {
  'use strict';

  const BASSINS = [
    { id: 'Toulon', nom: 'Toulon' },
    { id: 'La Seyne', nom: 'La Seyne-sur-Mer' },
    { id: 'Hyères', nom: 'Hyères' },
    { id: 'Brignoles', nom: 'Brignoles', aVenir: true }
  ];
  const COL = 'Bassin(s) hospitalier(s)';
  const CLE = 'bassin-hospitalier';

  const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, ' ').trim();

  function lireChoix() {
    const h = decodeURIComponent((location.hash.match(/bassin=([^&]+)/) || [])[1] || '');
    let b = BASSINS.find(x => !x.aVenir && norm(x.id) === norm(h));
    if (!b) { try { b = BASSINS.find(x => !x.aVenir && x.id === localStorage.getItem(CLE)); } catch (e) { /* */ } }
    return (b || BASSINS[0]).id;
  }
  let courant = lireChoix();

  // Bassins d'un acteur de la base (vide = Toulon, le schéma d'origine)
  function bassinsDe(el) {
    const t = norm(el && el[COL]);
    if (!t) return ['toulon'];
    if (/tous/.test(t)) return ['*'];
    return BASSINS.map(b => norm(b.id)).filter(b => t.indexOf(b) !== -1);
  }

  function appliquer() {
    const idx = window.BDD && window.BDD.idx;
    const cible = norm(courant);
    document.body.dataset.bassin = courant;
    document.querySelectorAll('.block-besoin .sch-card').forEach(card => {
      let id = card.dataset.bddId;
      if (!id && window.reglages && window.reglages.retrouver) { const r = window.reglages.retrouver(card); id = r && r.id; }
      const el = idx && id ? idx[id] : null;
      const b = el ? bassinsDe(el) : ['*'];
      card.classList.toggle('bassin-masque', !(b.indexOf('*') !== -1 || b.indexOf(cible) !== -1));
      const aVerifier = !!el && String(el.Statut || '').trim() === 'À vérifier';
      card.classList.toggle('bdd-a-verifier', aVerifier);
      if (aVerifier && !/à vérifier/.test(card.title || '')) card.title = (card.title || el.Nom || '') + ' — à vérifier';
    });
    const bandeau = document.getElementById('bassin-bandeau');
    if (bandeau) {
      const nom = (BASSINS.find(b => b.id === courant) || {}).nom;
      bandeau.hidden = courant === 'Toulon';
      bandeau.innerHTML = `<b>Bassin de ${nom}</b> : schéma en construction, sur la base de celui de Toulon. ` +
        `Les cases en <span class="bassin-exemple">pointillés orange</span> ont été trouvées par recherche et restent à vérifier.` +
        (idx ? '' : ' <i>(La base n’a pas pu être lue : toutes les cases sont affichées.)</i>');
    }
    document.querySelectorAll('.bassin-btn').forEach(b => b.classList.toggle('actif', b.dataset.bassin === courant));
  }

  function choisir(id) {
    const b = BASSINS.find(x => x.id === id);
    if (!b || b.aVenir) return;
    courant = id;
    try { localStorage.setItem(CLE, id); } catch (e) { /* */ }
    try { history.replaceState(null, '', '#bassin=' + encodeURIComponent(id)); } catch (e) { /* fichier local */ }
    appliquer();
  }

  function construire() {
    const zone = document.querySelector('#top-persistent-legend .persistent-legend-inner');
    if (!zone || document.getElementById('bassin-choix')) return;
    zone.insertAdjacentHTML('afterbegin', `
      <span id="bassin-choix" class="bassin-choix" role="group" aria-label="Bassin hospitalier">
        <span class="bassin-titre">Bassin hospitalier :</span>
        ${BASSINS.map(b => `<button type="button" class="bassin-btn" data-bassin="${b.id}"${b.aVenir ? ' disabled title="Bientôt disponible"' : ''}>${b.nom}${b.aVenir ? ' <small>(à venir)</small>' : ''}</button>`).join('')}
      </span>`);
    zone.addEventListener('click', e => { const b = e.target.closest('.bassin-btn'); if (b) choisir(b.dataset.bassin); });
    const legende = document.getElementById('top-persistent-legend');
    legende.insertAdjacentHTML('afterend', '<div id="bassin-bandeau" class="bassin-bandeau" hidden></div>');
  }

  window.appliquerBassin = appliquer;
  window.bassinCourant = () => courant;
  window.bassinNom = () => (BASSINS.find(b => b.id === courant) || BASSINS[0]).nom;

  function init() {
    construire();
    appliquer();
    // la base arrive quelques secondes après l'ouverture (base-live.js) : on réapplique
    [1500, 4000, 6500].forEach(t => setTimeout(appliquer, t));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
