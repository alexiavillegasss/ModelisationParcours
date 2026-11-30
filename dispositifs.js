// ========================================================
// DISPOSITIFS en fond gris clair (les structures restent en fond blanc)
// Pour passer une case en gris : ajouter son identifiant (data-id) dans DISPOSITIFS.
// Si plusieurs cases partagent le même identifiant, on peut viser une seule case
// en écrivant « identifiant::texte de la case ».
// ========================================================
(function () {
  'use strict';

  const DISPOSITIFS = [
    // Accès à l'offre de la filière gériatrique
    'adnp', 'urgences-igu::Urgences', 'sas83-osnp::SAS83', 'sas83-osnp::OSNP', 'hotline-geriatrique',
    'emg-intra', 'empsa', 'emsp', 'lisp', 'oncogeriatrie', 'handiconsult83',
    // Sortie d'hospitalisation
    'prado-cpam', 'ma-prime-adapt', 'teleassistance',
    'service-apa::Conseil départemental : APA en urgence',
    'caisses-retraite-info::Caisse de retraite : ARDH',
    // Maintien à domicile / Relais à domicile
    'crt-prev', 'crt-volet2-maintien', 'pfr-repit', 'sad-esa', 'etsp',
    'c360-niv1', 'c360-niv2', 'dac-relais-hosp', 'pcpe',
    'siao-115', 'siao-115-ide', 'siao-115-pta', 'cpam-misas', 'mdph-complexes',
    'protection-juridique::Département du Var',
    'protection-juridique::Mandat de protection future',
    'protection-juridique::Sauvegarde de justice',
    'depistages-organises',
    // Entrée en établissement
    'habitat-inclusif', 'ehpad-pasa'
  ];

  const norm = t => t.replace(/[•\s]+/g, ' ').trim();

  function appliquer() {
    DISPOSITIFS.forEach(regle => {
      const [id, texte] = regle.split('::');
      document.querySelectorAll(`.block-besoin .sch-card[data-id="${id}"]`).forEach(c => {
        if (!texte || norm(c.innerText || c.textContent).startsWith(texte)) c.classList.add('carte-dispositif');
      });
    });
  }

  function init() {
    appliquer();
    // les copies faites au chargement (Relais à domicile) sont reprises ensuite
    setTimeout(appliquer, 800);
    setTimeout(appliquer, 2500);
    window.appliquerDispositifs = appliquer;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
