// ========================================================
// DISPOSITIFS en fond gris ; STRUCTURES (et professionnels) en fond blanc
// Pour passer une case en gris : ajouter son identifiant (data-id) dans DISPOSITIFS.
// Si plusieurs cases partagent le même identifiant, on peut viser une seule case
// en écrivant « identifiant::texte de la case ».
// ========================================================
(function () {
  'use strict';

  const DISPOSITIFS = [
    // Accès à l'offre de la filière gériatrique
    'adnp', 'urgences-igu::IGU', 'sas83-osnp::SAS83', 'sas83-osnp::OSNP', 'hotline-geriatrique',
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

  // Personnes / professionnels (ni structure ni dispositif) : fond blanc
  const PROFESSIONNELS = [
    'sas83-osnp::Médecin régulateur', 'pro-liberaux', 'ergotherapeutes-liberaux', 'neuro-liberaux',
    'idel-prestataires', 'protection-juridique::Médecins spécialistes', 'protection-juridique::MJPM individuel',
    'protection-juridique::Juge des tutelles', 'service-social-hosp::Cadre de santé ou AS', 'service-social-hosp::AS de l'
  ];
  // Cases qui ont déjà leur propre couleur (aides et prestations) : on n'y touche pas
  const DEJA_COLOREES = ['pap-aides', 'service-social-apa::APA', 'aide-alimentaire', 'promosoins', 'lhss', 'lam'];

  const norm = t => t.replace(/[•\s]+/g, ' ').trim();

  const correspond = (c, liste) => liste.some(regle => {
    const [id, texte] = regle.split('::');
    return c.dataset.id === id && (!texte || norm(c.innerText || c.textContent).startsWith(texte));
  });

  function appliquer() {
    document.querySelectorAll('.block-besoin .sch-card').forEach(c => {
      // le type lu dans la base (base-live.js) est prioritaire sur la liste ci-dessus
      const dispositif = c.dataset.bddType ? c.dataset.bddType === 'Dispositif' : correspond(c, DISPOSITIFS);
      c.classList.toggle('carte-dispositif', dispositif && !correspond(c, DEJA_COLOREES));
      c.classList.remove('carte-structure');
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
