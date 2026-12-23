// ========================================================
// ACCUEIL ET ESPACE DAC
// - Écran d'accueil : deux portes d'entrée (« Trouver qui contacter » / « Comprendre le parcours »).
//   Il s'affiche à l'ouverture, sauf en Espace DAC ou si on a coché « Ne plus afficher ».
//   On le rouvre en cliquant sur le titre « Parcours Personnes Âgées » en haut à gauche.
// - Bouton « Espace DAC » (en haut à droite) : affiche les outils de travail de l'équipe
//   (fiches actions communes, modification des mémos, priorisation, export Excel/JSON).
//   Sans lui, l'outil montre seulement « qui fait quoi » (pros et usagers).
//   Ce n'est qu'un affichage : les enregistrements demandent toujours le code DAC.
// ========================================================
(function () {
  'use strict';

  const CLE_DAC = 'espace-dac';
  const CLE_MASQUE = 'accueil-masque';
  const $ = id => document.getElementById(id);
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* */ } };

  const estDac = () => document.body.classList.contains('espace-dac');
  window.espaceDac = estDac;

  // ---------- Espace DAC ----------
  function majBouton() {
    const b = $('btn-espace-dac');
    if (!b) return;
    const oui = estDac();
    b.classList.toggle('actif', oui);
    b.setAttribute('aria-pressed', String(oui));
    b.innerHTML = oui
      ? '<span class="ed-pastille" aria-hidden="true"></span> Espace DAC <small>· quitter</small>'
      : '<span class="ed-cadenas" aria-hidden="true">🔒</span> Espace DAC';
    b.title = oui ? 'Revenir à la vue « qui fait quoi » (pros et usagers)' : 'Afficher les outils de travail de l’équipe du DAC';
  }

  function message(texte) {
    let t = $('ed-toast');
    if (!t) { t = document.createElement('div'); t.id = 'ed-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = texte;
    t.classList.add('visible');
    clearTimeout(message.minuteur);
    message.minuteur = setTimeout(() => t.classList.remove('visible'), 5000);
  }

  function espaceDac(oui) {
    document.body.classList.toggle('espace-dac', oui);
    ecrire(CLE_DAC, oui ? '1' : '');
    majBouton();
    message(oui
      ? '<b>Espace DAC</b> : les fiches actions communes, la priorisation des articulations et les exports sont affichés. Les enregistrements demandent toujours le code DAC.'
      : 'Vue <b>« qui fait quoi »</b> : les outils de travail du DAC sont masqués.');
  }

  // ---------- Écran d'accueil ----------
  let fenetre = null;

  function construire() {
    fenetre = document.createElement('div');
    fenetre.id = 'accueil';
    fenetre.hidden = true;
    fenetre.innerHTML = `
      <div class="ac-carte" role="dialog" aria-modal="true" aria-labelledby="ac-titre">
        <img class="ac-logo" src="assets/logo_dac_complet.png" alt="DAC Var Ouest">
        <h1 id="ac-titre">Parcours des personnes âgées</h1>
        <p class="ac-sous">Qui fait quoi, à quel moment ? · Territoire du DAC Var Ouest</p>
        <p class="ac-question">Que souhaitez-vous faire ?</p>
        <div class="ac-choix">
          <button type="button" class="ac-porte ac-orienter" data-choix="orienter">
            <span class="ac-icone" aria-hidden="true">🧭</span>
            <span class="ac-porte-titre">Trouver qui contacter</span>
            <span class="ac-porte-texte">Je pars de la situation ou du besoin de la personne, et l’outil m’indique les structures à contacter.</span>
          </button>
          <button type="button" class="ac-porte ac-comprendre" data-choix="comprendre">
            <span class="ac-icone" aria-hidden="true">🗺️</span>
            <span class="ac-porte-titre">Comprendre le parcours</span>
            <span class="ac-porte-texte">Je découvre les 4 moments de vie de la personne âgée et les acteurs qui interviennent à chaque étape.</span>
          </button>
        </div>
        <div class="ac-pied">
          <button type="button" class="ac-lien" data-choix="tuto">▶ Voir le tutoriel</button>
          <label class="ac-case"><input type="checkbox" id="ac-masquer"> Ne plus afficher cet écran</label>
          <button type="button" class="ac-lien ac-dac" data-choix="dac">🔒 Espace DAC</button>
        </div>
      </div>`;
    document.body.appendChild(fenetre);

    fenetre.addEventListener('click', e => {
      if (e.target === fenetre) { fermer(); return; }
      const b = e.target.closest('[data-choix]');
      if (!b) return;
      const choix = b.dataset.choix;
      fermer();
      if (choix === 'orienter' && window.openWizard) window.openWizard();
      if (choix === 'comprendre' && !tutoVu() && window.lancerTutoriel) window.lancerTutoriel();
      if (choix === 'tuto' && window.lancerTutoriel) window.lancerTutoriel();
      if (choix === 'dac') espaceDac(true);
    });
    fenetre.querySelector('#ac-masquer').addEventListener('change', e => ecrire(CLE_MASQUE, e.target.checked ? '1' : ''));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !fenetre.hidden) fermer(); });
  }

  const tutoVu = () => lire('tuto-vu-v1') === '1';

  function ouvrir() {
    if (!fenetre) construire();
    fenetre.querySelector('#ac-masquer').checked = lire(CLE_MASQUE) === '1';
    fenetre.hidden = false;
    document.body.classList.add('accueil-ouvert');
    fenetre.querySelector('.ac-porte').focus();
  }
  function fermer() {
    if (!fenetre || fenetre.hidden) return;
    fenetre.hidden = true;
    document.body.classList.remove('accueil-ouvert');
  }
  window.ouvrirAccueil = ouvrir;

  function init() {
    if (lire(CLE_DAC) === '1') document.body.classList.add('espace-dac');

    // Bouton « Espace DAC » à droite de l'en-tête
    const zone = document.querySelector('.ctrl-right');
    if (zone && !$('btn-espace-dac')) {
      const b = document.createElement('button');
      b.id = 'btn-espace-dac';
      b.type = 'button';
      b.className = 'ctrl-btn';
      b.onclick = () => espaceDac(!estDac());
      zone.appendChild(b);
      majBouton();
    }

    // Le titre en haut à gauche rouvre l'accueil
    const titre = document.querySelector('.app-logo');
    if (titre) {
      titre.setAttribute('role', 'button');
      titre.setAttribute('tabindex', '0');
      titre.title = 'Revenir à l’écran d’accueil';
      titre.classList.add('ac-titre-cliquable');
      titre.addEventListener('click', ouvrir);
      titre.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); } });
    }

    if (!estDac() && lire(CLE_MASQUE) !== '1') setTimeout(ouvrir, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
