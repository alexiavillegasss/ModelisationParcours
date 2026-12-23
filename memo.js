// ========================================================
// MÉMOS DAC ET ACTIONS (rencontres avec les CPTS et les partenaires)
// Deux choses différentes :
//  1. le MÉMO DAC : la fiche de présentation d'une CPTS ou d'une structure
//     (missions, contact, secteur, équipe…), préparée par le DAC puis
//     validée avec elle. Lisible par tous ; seul le DAC (code) la modifie.
//     - Clic sur une CPTS de la carte -> son mémo DAC (vue).
//     - Clic sur une structure SANS flyer officiel -> son mémo DAC modifiable
//       (window.ficheMemo, appelé par app.js). Les structures qui ont déjà un
//       flyer officiel vérifié (ex. CHITS) gardent leur flyer figé.
//     Sans code, on ne voit que les mémos « Validé… » (action memos-publics du pont).
//  2. les ACTIONS : le bilan de la rencontre. Bouton « Actions de la CPTS »
//     dans le mémo, ou, en mode réglages ⚙, bouton « Actions de la structure »
//     (ou « du dispositif »…) sur n'importe quelle case (window.openMemo).
// La fiche « Actions » contient :
//   les plus du territoire, les moins, ce que la CPTS va faire avec les
//   partenaires, ce qu'on peut faire ensemble, les actions, les situations
//   de rupture remontées.
// Les mémos sont enregistrés dans l'onglet « Mémos CPTS » du Google Sheet,
// par le pont (actions « memos » et « memo ») : une ligne par CPTS
// (identifiant cpts-…) ou par acteur de la base (identifiant A…). Ils sont réservés au DAC :
// il faut le prénom et le code d'accès du DAC pour les lire et les modifier.
// Un brouillon est aussi gardé sur l'ordinateur, au cas où le pont ne répond pas.
// ========================================================
(function () {
  const PONT = 'https://script.google.com/macros/s/AKfycbwbqh6QfoWmhpNUB5HbaMK57_D1I8qoJs3t-dRRsxPhfnwyfYRaGLi66ACYicje6N8Gjg/exec';
  const BUT = 'Repositionner le DAC et faire remonter, avec les CPTS, les situations de rupture du territoire.';
  const STATUTS = ['À préparer', 'Préparé par le DAC', 'Validé avec la CPTS'];
  // Les 4 questions de la rencontre (= colonnes de l'onglet « Mémos CPTS »)
  const BLOCS = [
    { col: 'Les plus du territoire', titre: 'Les plus du territoire', aide: 'Ce qui marche bien', cls: 'mc-plus' },
    { col: 'Les moins (à améliorer)', titre: 'Les moins', aide: 'Ce qui doit être amélioré', cls: 'mc-moins' },
    { col: 'Ce que la CPTS va faire avec les partenaires', titre: 'Avec les partenaires', aide: 'Ce que {qui} va faire avec ses partenaires', cls: 'mc-part' },
    { col: "Ce qu'on peut faire ensemble (DAC)", titre: 'Ensemble avec le DAC', aide: "Ce qu'on peut faire ensemble", cls: 'mc-dac' }
  ];
  // Les blocs « Avec les partenaires » et « Ensemble avec le DAC » ne sont plus affichés
  // (les colonnes restent dans le Google Sheet, rien n'est effacé)
  const BLOCS_AFFICHES = BLOCS.slice(0, 2);
  const TITRE_FICHE = 'FICHE ACTIONS COMMUNES';
  const TITRE_ACTIONS = 'Quelles actions communes avec le DAC ?';
  // Charte d'engagement à télécharger en bas de la fiche : mettre ici le chemin du fichier
  // (ex. 'assets/documents/Charte engagement.pdf'). Vide = bouton « bientôt disponible ».
  const CHARTE = '';
  const COL_RUPTURES = 'Situations de rupture remontées';
  const COL_ACTIONS = 'Actions';
  const COL_NOM = 'Nom (CPTS ou structure)';
  const COL_STATUT = 'Statut des actions';
  // Champs du mémo DAC d'une CPTS (colonnes « Mémo – … » de l'onglet « Mémos CPTS »)
  const F = k => 'Mémo – ' + k;
  const statutsMemo = () => meta && meta.cpts
    ? ['Brouillon DAC', 'À valider avec la CPTS', 'Validé avec la CPTS']
    : ['Brouillon DAC', 'À valider avec la structure', 'Validé avec la structure'];
  const niveauStatut = s => /^Validé/.test(s) ? 2 : /^À valider/.test(s) ? 1 : 0;
  const MISSIONS_SOCLES = "Faciliter l'accès à un médecin traitant\nOrganiser les soins non programmés en ville\nOrganiser des parcours pluriprofessionnels autour du patient\nDévelopper des actions de prévention\nParticiper à la réponse aux crises sanitaires";

  const memos = {};          // mémos lus dans la base, par identifiant de CPTS
  let colonneAdresse = false; // la colonne « Mémo – Adresse » existe-t-elle dans le Google Sheet ?
  let chargement = null;     // promesse de lecture en cours
  let chargeAvecCode = false; // la dernière lecture a-t-elle été faite avec le code DAC ?
  let courant = null;        // fiche affichée (identifiant)
  let meta = null;           // { id, nom, sous, qui, cpts }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lireSession = k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const ecrireSession = (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) { /* sans gravité */ } };
  const cleBrouillon = id => 'memo-cpts-brouillon-' + id;
  const lireBrouillon = id => { try { return JSON.parse(localStorage.getItem(cleBrouillon(id)) || 'null'); } catch (e) { return null; } };
  const ecrireBrouillon = (id, champs) => { try { localStorage.setItem(cleBrouillon(id), JSON.stringify(champs)); } catch (e) { /* sans gravité */ } };
  const code = () => lireSession('dac-code');
  const prenom = () => lireSession('dac-valideur');

  // ----- Actions : une ligne par action, « Action | Qui | Échéance » -----
  const actionsVersTexte = l => l.filter(a => a.action || a.qui || a.echeance).map(a => [a.action, a.qui, a.echeance].map(x => String(x || '').replace(/\|/g, '/').trim()).join(' | ')).join('\n');
  const texteVersActions = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => { const p = x.split('|').map(y => y.trim()); return { action: p[0] || '', qui: p[1] || '', echeance: p[2] || '' }; });

  // « 6, boulevard X, 83400 Hyères - permanences… » -> { adresse: '6, boulevard X, 83400 Hyères', reste: 'permanences…' }
  // (une adresse se reconnaît à son code postal suivi de la ville)
  function separerAdresse(t) {
    const m = String(t || '').trim().match(/^(?:(?:si[eè]ge|adresse)\s*:\s*)?([^\n]{0,140}?\b\d{5}\s+[A-ZÀ-Ý][^\n,;(—–]*?)(?:\s+[-—–]\s*|\s*[,;\n]\s*|\s*(?=\()|\s*$)([\s\S]*)$/i);
    return m ? { adresse: m[1].trim(), reste: m[2].trim() } : { adresse: '', reste: String(t || '') };
  }

  // ----- Échanges avec le pont -----
  async function chargerMemos(force) {
    const avecCode = !!code();
    if (avecCode !== chargeAvecCode) force = true;
    if (chargement && !force) return chargement;
    chargeAvecCode = avecCode;
    if (!avecCode) Object.keys(memos).forEach(k => delete memos[k]);
    chargement = (async () => {
      const r = await fetch(PONT + (avecCode ? '?action=memos&code=' + encodeURIComponent(code()) : '?action=memos-publics'));
      const d = await r.json();
      if (!d.ok) throw new Error(d.erreur || 'Lecture impossible');
      if ((d.memos || []).length) colonneAdresse = F('Adresse') in d.memos[0];
      (d.memos || []).forEach(m => { if (m['Identifiant CPTS']) memos[m['Identifiant CPTS']] = m; });
      return true;
    })();
    try { return await chargement; } catch (e) { chargement = null; throw e; }
  }

  async function enregistrer(id, champs) {
    const r = await fetch(PONT, { method: 'POST', body: JSON.stringify({ code: code(), action: 'memo', cpts: id, valideur: prenom(), champs: champs }) });
    const d = await r.json();
    if (!d.ok) throw new Error(d.erreur || 'Enregistrement impossible');
    memos[id] = Object.assign({}, memos[id] || {}, champs, { 'Mis à jour par': prenom() });
    return d;
  }

  // ----- Affichage -----
  // Fenêtre propre aux mémos d'acteurs (les CPTS utilisent la fenêtre de leur carte)
  function fenetreActeur() {
    let f = document.getElementById('memo-overlay');
    if (!f) {
      document.body.insertAdjacentHTML('beforeend', `<div id="memo-overlay" class="crt-s-overlay" style="display:none">
        <div class="crt-s-box"><div class="crt-s-header"><div class="crt-s-title-group"><h3 id="memo-o-titre"></h3><span id="memo-o-sous"></span></div>
        <div class="crt-s-header-btns"><button type="button" class="crt-s-close-btn" id="memo-o-fermer" title="Fermer">&times;</button></div></div>
        <div class="crt-s-view active" style="overflow-y:auto"><div id="memo-o-contenu"></div></div></div></div>`);
      f = document.getElementById('memo-overlay');
      f.addEventListener('click', e => { if (e.target === f) f.style.display = 'none'; });
      document.getElementById('memo-o-fermer').onclick = () => { f.style.display = 'none'; };
    }
    return f;
  }

  // Mémo d'un acteur de la base : openMemo('A013', { nom, sous, type })
  function openMemo(id, o) {
    o = o || {};
    const type = String(o.type || '').toLowerCase();
    const qui = /dispositif/.test(type) ? 'le dispositif' : /unit|p[oô]le/.test(type) ? "l'unité" : /professionnel/.test(type) ? 'le professionnel' : 'la structure';
    meta = { id: id, nom: o.nom || id, sous: o.sous || '', qui: qui, cpts: false };
    courant = id;
    const f = fenetreActeur();
    f.style.display = 'flex';
    document.getElementById('memo-o-titre').textContent = TITRE_FICHE + ' — ' + meta.nom;
    document.getElementById('memo-o-sous').textContent = meta.sous;
    afficher(document.getElementById('memo-o-contenu'));
  }

  function vue(id) {
    const cpts = (window.CPTS_DATA_OFFICIAL || (typeof CPTS_DATA_OFFICIAL !== 'undefined' ? CPTS_DATA_OFFICIAL : {}))[id];
    if (!cpts) return;
    courant = id;
    meta = { id: id, nom: cpts.name, sous: cpts.territoire, qui: 'la CPTS', cpts: true, territoire: cpts.territoire };
    window.ensureSimpleCptsModal && window.ensureSimpleCptsModal();
    const modal = document.getElementById('cpts-simple-modal');
    if (modal) modal.style.display = 'flex';
    const $ = s => document.getElementById(s);
    $('cpts-s-map-view') && $('cpts-s-map-view').classList.remove('active');
    $('cpts-s-flyer-view') && $('cpts-s-flyer-view').classList.add('active');
    if ($('cpts-s-btn-back')) $('cpts-s-btn-back').style.display = 'inline-flex';
    titreCpts('fiche');
    afficher($('cpts-s-flyer-content'), 'fiche');
  }

  // Titre de la fenêtre quand on passe du mémo aux actions (CPTS, ou fonction fournie par ficheMemo)
  function changerTitre(mode) {
    if (meta.cpts) titreCpts(mode);
    else if (typeof meta.titre === 'function') meta.titre(mode);
  }

  function titreCpts(mode) {
    const t = document.getElementById('cpts-s-header-title'), sub = document.getElementById('cpts-s-header-sub');
    if (t) t.textContent = (mode === 'fiche' ? 'Mémo DAC — ' : TITRE_FICHE + ' — ') + meta.nom;
    if (sub) sub.textContent = meta.sous;
  }

  function afficher(zone, mode) {
    if (!zone) return;
    mode = mode || 'actions';
    zone.dataset.mode = mode;
    // Le mémo DAC se lit sans code ; les Actions et la modification du mémo demandent le code du DAC
    if (!code() && mode !== 'fiche') { zone.innerHTML = ecranConnexion(); brancherConnexion(zone); return; }
    zone.innerHTML = '<div class="mc-wrap"><p class="mc-info">Chargement…</p></div>';
    const suite = mode === 'fiche' ? (err => remplirFiche(zone, code() ? err : null, false))
      : mode === 'fiche-edition' ? (err => remplirFiche(zone, err, true))
      : (err => remplir(zone, err));
    chargerMemos().then(() => suite(null)).catch(err => suite(err));
  }

  function ecranConnexion() {
    return `<div class="mc-wrap"><div class="mc-but"><strong>But des rencontres :</strong> ${esc(BUT)}</div>
      <form class="mc-login" id="mc-login">
        <h4>${zone_titre()}</h4>
        <p>Saisissez votre prénom et le code d'accès du DAC (le même que pour le tableau de bord).</p>
        <label>Prénom <input id="mc-prenom" autocomplete="given-name" required></label>
        <label>Code d'accès <input id="mc-code" type="password" autocomplete="current-password" required></label>
        <button type="submit" class="mc-btn mc-btn-main">Se connecter</button>
        <p class="mc-msg" id="mc-login-msg"></p>
      </form></div>`;
  }

  function zone_titre() { return 'Réservé à l’équipe du DAC'; }

  function brancherConnexion(zone) {
    const f = document.getElementById('mc-login');
    if (!f) return;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const msg = document.getElementById('mc-login-msg');
      ecrireSession('dac-valideur', document.getElementById('mc-prenom').value.trim());
      ecrireSession('dac-code', document.getElementById('mc-code').value.trim());
      msg.textContent = 'Vérification…';
      try { await chargerMemos(true); afficher(zone, zone.dataset.mode); }
      catch (err) {
        if (/code/i.test(err.message)) { ecrireSession('dac-code', ''); msg.textContent = 'Code incorrect.'; }
        else { afficher(zone, zone.dataset.mode); } // pont injoignable : on ouvre quand même avec le brouillon local
      }
    });
  }

  function remplir(zone, erreur) {
    const id = meta.id;
    if (!zone || courant !== id) return;
    const cpts = { name: meta.nom, territoire: meta.sous };
    const aide = t => t.replace('{qui}', meta.qui);
    const base = memos[id] || {};
    const brouillon = lireBrouillon(id);
    // le brouillon local l'emporte s'il est plus récent que la dernière lecture (pont injoignable)
    const m = (erreur && brouillon) ? brouillon : Object.assign({}, base);
    const actions = texteVersActions(m[COL_ACTIONS]);
    if (!actions.length) actions.push({ action: '', qui: '', echeance: '' });
    const maj = base['Date'] ? `Dernière mise à jour : ${esc(base['Date'])}${base['Mis à jour par'] ? ' par ' + esc(base['Mis à jour par']) : ''}` : 'Pas encore enregistré dans la base.';

    zone.innerHTML = `<div class="mc-wrap" id="mc-form">
      <div class="mc-but"><strong>But des rencontres :</strong> ${esc(BUT)}</div>
      ${erreur ? `<p class="mc-alerte">La base n'a pas pu être lue (${esc(erreur.message)}). Le brouillon enregistré sur cet ordinateur est affiché.</p>` : ''}
      <div class="mc-entete">
        <label>Statut des actions
          <select id="mc-statut">${STATUTS.map(s => `<option${(m[COL_STATUT] || 'À préparer') === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
        </label>
        <label>Date de rencontre <input type="date" id="mc-date" value="${esc(m['Date de rencontre'] || '')}"></label>
        <span class="mc-maj">${maj} · <a href="#" id="mc-deco">Changer d'utilisateur</a></span>
      </div>
      <div class="mc-grille">
        ${BLOCS_AFFICHES.map((b, i) => `<label class="mc-bloc ${b.cls}"><span class="mc-titre">${esc(b.titre)}</span><span class="mc-aide">${esc(aide(b.aide))}</span>
          <textarea data-col="${esc(b.col)}" rows="5" placeholder="Une idée par ligne">${esc(m[b.col] || '')}</textarea></label>`).join('')}
      </div>
      <label class="mc-bloc mc-rupt"><span class="mc-titre">Situations de rupture remontées</span><span class="mc-aide">Situations du territoire où le parcours se rompt (sans nom de patient)</span>
        <textarea data-col="${esc(COL_RUPTURES)}" rows="4" placeholder="Une situation par ligne">${esc(m[COL_RUPTURES] || '')}</textarea></label>
      <div class="mc-bloc mc-act">
        <span class="mc-titre">${esc(TITRE_ACTIONS)}</span>
        <table class="mc-table"><thead><tr><th>Action</th><th>Qui</th><th>Échéance</th><th></th></tr></thead>
          <tbody id="mc-actions">${actions.map(ligneAction).join('')}</tbody></table>
        <button type="button" class="mc-btn" id="mc-ajout">+ Ajouter une action</button>
      </div>
      <div class="mc-pied">
        <button type="button" class="mc-btn mc-btn-main" id="mc-save">Enregistrer dans la base</button>
        <button type="button" class="mc-btn" id="mc-print">Imprimer le mémo</button>
        ${meta.cpts || meta.actions ? `<button type="button" class="mc-btn" id="mc-flyer">← Mémo DAC ${meta.cpts ? 'de la CPTS' : ''}</button>` : ''}
        <span class="mc-msg" id="mc-msg"></span>
      </div>
      <div class="mc-charte">
        <span><strong>Charte d'engagement</strong></span>
        ${CHARTE ? `<a class="mc-btn" href="${esc(CHARTE)}" download target="_blank" rel="noopener">⬇ Télécharger la charte d'engagement</a>`
                 : `<span class="mc-btn mc-btn-off" aria-disabled="true">Charte d'engagement : bientôt disponible</span>`}
      </div></div>`;

    const form = document.getElementById('mc-form');
    const msg = document.getElementById('mc-msg');
    const sauverLocal = () => ecrireBrouillon(id, lireFormulaire());
    form.addEventListener('input', () => { sauverLocal(); msg.textContent = 'Modifications non enregistrées dans la base.'; });
    form.addEventListener('change', sauverLocal);
    document.getElementById('mc-ajout').onclick = () => {
      document.getElementById('mc-actions').insertAdjacentHTML('beforeend', ligneAction({}));
      const l = document.querySelectorAll('#mc-actions tr'); l[l.length - 1].querySelector('input').focus();
    };
    document.getElementById('mc-actions').addEventListener('click', e => {
      if (e.target.closest('.mc-suppr')) { e.target.closest('tr').remove(); sauverLocal(); }
    });
    document.getElementById('mc-deco').onclick = e => { e.preventDefault(); ecrireSession('dac-code', ''); ecrireSession('dac-valideur', ''); afficher(zone, 'actions'); };
    if (document.getElementById('mc-flyer')) document.getElementById('mc-flyer').onclick = () => { changerTitre('fiche'); afficher(zone, 'fiche'); };
    document.getElementById('mc-print').onclick = () => imprimer(cpts, lireFormulaire());
    document.getElementById('mc-save').onclick = async () => {
      const champs = lireFormulaire();
      msg.textContent = 'Enregistrement…';
      try {
        await enregistrer(id, champs);
        try { localStorage.removeItem(cleBrouillon(id)); } catch (e) { /* */ }
        msg.textContent = 'Enregistré dans la base ✓';
      } catch (err) {
        sauverLocal();
        msg.textContent = 'Non enregistré dans la base (' + err.message + '). Le brouillon reste sur cet ordinateur.';
      }
    };
  }

  // ===== EXEMPLE FICTIF de fiche Actions (montré par le tutoriel, rien n'est enregistré) =====
  function demoActions(zone) {
    if (!zone || !meta) return;
    const id = meta.id, avant = memos[id];
    memos[id] = {
      [COL_STATUT]: 'Préparé par le DAC', 'Date de rencontre': '',
      [BLOCS[0].col]: 'Exemple : bonne entente entre médecins traitants et infirmiers libéraux',
      [BLOCS[1].col]: 'Exemple : délais pour trouver un kinésithérapeute à domicile',
      [COL_RUPTURES]: 'Exemple : retour à domicile sans aide en place',
      [COL_ACTIONS]: 'Exemple : présenter le DAC en réunion de la CPTS | DAC | à fixer'
    };
    try { remplir(zone, null); } finally { if (avant) memos[id] = avant; else delete memos[id]; }
    zone.querySelectorAll('input, textarea, select, .mc-pied button, #mc-ajout').forEach(el => { el.disabled = true; });
    const but = zone.querySelector('.mc-but');
    if (but) but.insertAdjacentHTML('afterend', '<p class="mc-alerte">Exemple fictif montré par le tutoriel : rien n’est enregistré.</p>');
  }
  window.demoActions = demoActions;

  // ===== MÉMO DAC D'UNE CPTS (fiche de présentation, comme les mémos des structures) =====
  function remplirFiche(zone, erreur, edition) {
    const id = meta.id;
    if (!zone || courant !== id) return;
    const base = memos[id] || {};
    const brouillon = lireBrouillon('fiche-' + id);
    const m = Object.assign({}, base, (erreur && brouillon) ? brouillon : {});
    const v = k => m[F(k)] || '';
    // Valeurs par défaut : pour une structure, ce qui est déjà connu dans l'application
    const st = meta.struct || {};
    const defaut = meta.cpts
      ? { secteur: meta.territoire || '', missions: MISSIONS_SOCLES }
      : { public: st.public_cible || '', criteres: st.criteres || '', qui: st.mode_acces || '',
          missions: [st.role, st.description].filter(Boolean).join('\n'), autre: st.contact || '', secteur: st.secteur || '',
          porteuse: st.porteuse || '', tel: st.tel || '', mail: st.mail || '', site: st.site || '', adresse: st.adresse || '', horaires: st.horaires || '',
          equipe: st.equipe || '', partenaires: st.partenaires || '', niveau: st.niveau || '' };
    const val = {
      statut: v('Statut') || 'Brouillon DAC', porteuse: v('Structure porteuse') || defaut.porteuse || '', public: v('Public concerné') || defaut.public || '',
      tel: v('Téléphone') || defaut.tel || '', mail: v('E-mail') || defaut.mail || '', site: v('Site internet') || defaut.site || '', autre: v('Autre contact') || defaut.autre || '',
      secteur: v("Secteur d'intervention") || defaut.secteur || '', missions: v('Missions') || defaut.missions || '',
      criteres: v("Critères d'accès") || defaut.criteres || '', niveau: v('Niveau du CLIC') || defaut.niveau || '',
      qui: v('Qui peut solliciter la CPTS') || defaut.qui || '', horaires: v('Horaires') || defaut.horaires || '', equipe: v('Équipe') || defaut.equipe || '',
      partenaires: v('Partenaires relais') || defaut.partenaires || '', dac: v('Lien avec le DAC')
    };
    // Adresse : colonne « Mémo – Adresse », sinon celle écrite au début de « Autre contact », sinon celle connue de l'application
    const sep = separerAdresse(val.autre);
    val.adresse = v('Adresse') || sep.adresse || defaut.adresse || '';
    if (sep.adresse && sep.adresse === val.adresse) val.autre = sep.reste;
    else if (val.adresse && val.autre.indexOf(val.adresse) === 0) val.autre = val.autre.slice(val.adresse.length).replace(/^[\s,;—–-]+/, '');
    const L = meta.cpts
      ? { sur: 'COMMUNAUTÉ PROFESSIONNELLE TERRITORIALE DE SANTÉ', sous: "L'offre de services des acteurs de la ville", missions: 'Les missions de la CPTS', qui: 'QUI PEUT SOLLICITER LA CPTS ?', quiPh: 'Ex. : médecins, IDEL, patients…', actions: 'Actions de la CPTS' }
      : { sur: String(meta.type || 'Structure').toUpperCase(), sous: st.categorie || meta.sous || '', missions: 'Rôle et missions', qui: "MODE D'ACCÈS — QUI PEUT ORIENTER ?", quiPh: 'Ex. : sur orientation du médecin traitant…', actions: meta.actions ? 'Actions de la structure' : '' };
    const STATUTS_MEMO = statutsMemo();
    const lignes = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
    const vide = '<span class="mf-vide">À compléter</span>';
    const puces = (t, cls) => lignes(t).length ? `<ul class="${cls || 'mf-puces'}">${lignes(t).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : vide;
    const champ = (k, t, rows, ph) => edition
      ? `<textarea class="mf-input" data-k="${k}" rows="${rows || 2}" placeholder="${esc(ph || 'Une information par ligne')}">${esc(t)}</textarea>`
      : null;
    const ligne1 = (k, t, ph) => edition ? `<input class="mf-input" data-k="${k}" value="${esc(t)}" placeholder="${esc(ph || '')}">` : null;
    const niv = niveauStatut(val.statut);
    const badge = `<span class="mf-statut mf-st-${niv}">${niv === 2 ? '✓ ' : ''}${esc(val.statut)}${niv === 2 ? '' : ' — non vérifié'}</span>`;

    zone.innerHTML = `<div class="mf-wrap"><div class="mf-page" id="mf-page">
      ${erreur ? `<p class="mc-alerte">La base n'a pas pu être lue (${esc(erreur.message)}).</p>` : ''}
      <div class="mf-haut">
        <div>
          <div class="mf-sur">${esc(L.sur)} <span>• BASSIN ${esc(String(st.bassin || (window.bassinNom ? window.bassinNom() : 'Toulon')).toUpperCase())}</span></div>
          <div class="mf-sous">${esc(L.sous)}</div>
          <h2 class="mf-titre">${esc(meta.nom)}</h2>
          <div class="mf-porteuse">${ligne1('porteuse', val.porteuse, 'Ex. : association loi 1901, siège à…') || esc(val.porteuse) || vide}</div>
        </div>
        <img src="assets/logo_dac_complet.png" alt="DAC Var Ouest" class="mf-logo">
      </div>
      <div class="mf-barre"><i></i><i></i><i></i><i></i></div>
      <div class="mf-statut-ligne">Statut du mémo : ${edition ? `<select class="mf-input" data-k="statut">${STATUTS_MEMO.map(x => `<option${x === val.statut ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>` : badge}</div>
      <div class="mf-infos">
        <div class="mf-case"><b>PUBLIC CONCERNÉ</b>${champ('public', val.public, 2, 'Ex. : toute la population du territoire') || (lignes(val.public).length > 1 ? puces(val.public) : (val.public ? esc(val.public) : vide))}</div>
        <div class="mf-case"><b>CONTACT</b>${edition
          ? `${ligne1('tel', val.tel, 'Téléphone')}${ligne1('mail', val.mail, 'E-mail')}${ligne1('site', val.site, 'Site internet')}${ligne1('adresse', val.adresse, 'Adresse (n°, rue, code postal, ville)')}${ligne1('autre', val.autre, 'Autre contact, permanences…')}`
          : (val.tel || val.mail || val.site || val.adresse || val.autre ? `${val.tel ? `<div>📞 ${esc(val.tel)}</div>` : ''}${val.mail ? `<div>✉ ${esc(val.mail)}</div>` : ''}${val.site ? `<div>🌐 ${esc(val.site)}</div>` : ''}${val.adresse ? `<div>📍 ${esc(val.adresse)}</div>` : ''}${val.autre ? `<div>${esc(val.autre)}</div>` : ''}` : vide)}</div>
        <div class="mf-case"><b>SECTEUR D'INTERVENTION</b>${champ('secteur', val.secteur, 2) || esc(val.secteur) || vide}</div>
      </div>
      <div class="mf-corps">
        <div class="mf-gauche">
          <h3>${esc(L.missions)}</h3>
          ${edition ? champ('missions', val.missions, 6, 'Une mission par ligne') : (lignes(val.missions).length ? `<ol class="mf-etapes">${lignes(val.missions).map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : vide)}
          <div class="mf-relais"><b>PARTENAIRES RELAIS</b>${champ('partenaires', val.partenaires, 3) || puces(val.partenaires, 'mf-fleches')}</div>
        </div>
        <div class="mf-droite">
          <div class="mf-bloc mf-rose"><b>${esc(L.qui)}</b>${champ('qui', val.qui, 3, L.quiPh) || puces(val.qui)}</div>
          ${meta.cpts ? '' : meta.type === 'CLIC'
            ? `<div class="mf-bloc mf-rose"><b>NIVEAU DU CLIC</b>${champ('niveau', val.niveau, 2, 'Ex. : niveau 3') || puces(val.niveau)}</div>`
            : `<div class="mf-bloc mf-rose"><b>CRITÈRES D'ACCÈS</b>${champ('criteres', val.criteres, 3) || puces(val.criteres)}</div>`}
          <div class="mf-bloc mf-bleu"><b>HORAIRES</b>${champ('horaires', val.horaires, 2) || (val.horaires ? esc(val.horaires).replace(/\n/g, '<br>') : vide)}</div>
          <div class="mf-bloc mf-bleu mf-large"><b>COMPOSITION DE L'ÉQUIPE</b>${champ('equipe', val.equipe, 3, 'Ex. : président(e), coordinateur(trice)…') || puces(val.equipe)}</div>
          <div class="mf-bloc mf-jaune mf-large"><b>LIEN AVEC LE DAC</b>${champ('dac', val.dac, 3, 'Ex. : situations adressées au DAC, réunions communes…') || puces(val.dac)}</div>
        </div>
      </div>
    </div>
    <div class="mc-pied mf-pied">
      ${edition
        ? `<button type="button" class="mc-btn mc-btn-main" id="mf-save">Enregistrer le mémo</button><button type="button" class="mc-btn" id="mf-annuler">Annuler</button>`
        : `${L.actions ? `<button type="button" class="mc-btn mc-btn-main" id="mf-actions">${L.actions}</button>` : ''}<button type="button" class="mc-btn${L.actions ? '' : ' mc-btn-main'}" id="mf-edit">Modifier le mémo${code() ? '' : ' (DAC)'}</button><button type="button" class="mc-btn" id="mf-print">Imprimer le mémo</button>`}
      <span class="mc-msg" id="mf-msg">${base['Date'] ? 'Dernière mise à jour : ' + esc(base['Date']) + (base['Mis à jour par'] ? ' par ' + esc(base['Mis à jour par']) : '') : ''}</span>
    </div></div>`;

    const $ = s => document.getElementById(s);
    if (edition) {
      const lire = () => {
        const c = { [COL_NOM]: meta.nom };
        const map = { statut: 'Statut', porteuse: 'Structure porteuse', public: 'Public concerné', tel: 'Téléphone', mail: 'E-mail', site: 'Site internet', adresse: 'Adresse', autre: 'Autre contact', secteur: "Secteur d'intervention", missions: 'Missions', criteres: "Critères d'accès", niveau: 'Niveau du CLIC', qui: 'Qui peut solliciter la CPTS', horaires: 'Horaires', equipe: 'Équipe', partenaires: 'Partenaires relais', dac: 'Lien avec le DAC' };
        zone.querySelectorAll('.mf-input[data-k]').forEach(i => { c[F(map[i.dataset.k])] = i.value.trim(); });
        return c;
      };
      zone.addEventListener('input', () => ecrireBrouillon('fiche-' + id, lire()));
      $('mf-annuler').onclick = () => remplirFiche(zone, null, false);
      $('mf-save').onclick = async () => {
        const c = lire(), msg = $('mf-msg');
        // Tant que la colonne « Mémo – Adresse » n'existe pas dans le Sheet, l'adresse est gardée au début de « Autre contact »
        if (c[F('Adresse')] && !colonneAdresse) c[F('Autre contact')] = [c[F('Adresse')], c[F('Autre contact')]].filter(Boolean).join(' — ');
        msg.textContent = 'Enregistrement…';
        try { await enregistrer(id, c); try { localStorage.removeItem(cleBrouillon('fiche-' + id)); } catch (e) { /* */ } remplirFiche(zone, null, false); $('mf-msg').textContent = 'Mémo enregistré dans la base ✓'; }
        catch (err) { ecrireBrouillon('fiche-' + id, c); msg.textContent = 'Non enregistré (' + err.message + '). Le brouillon reste sur cet ordinateur.'; }
      };
    } else {
      $('mf-edit').onclick = () => afficher(zone, 'fiche-edition');
      if ($('mf-actions')) $('mf-actions').onclick = () => { changerTitre('actions'); afficher(zone, 'actions'); };
      $('mf-print').onclick = () => imprimerFiche();
    }
  }

  function imprimerFiche() {
    const page = document.getElementById('mf-page');
    const w = window.open('', '_blank');
    if (!w || !page) { alert("Autorisez l'ouverture de fenêtres pour imprimer le mémo."); return; }
    const css = [...document.querySelectorAll('link[rel=stylesheet]')].filter(l => /memo\.css/.test(l.href)).map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mémo DAC — ${esc(meta.nom)}</title><base href="${location.href}">${css}<style>body{margin:0;background:#fff}.mf-page{box-shadow:none;margin:0}@page{size:A4 landscape;margin:8mm}</style></head><body>${page.outerHTML}</body></html>`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 600);
  }

  function ligneAction(a) {
    return `<tr><td><input data-k="action" value="${esc(a.action)}" placeholder="Ex. : réunion commune sur les sorties d'hospitalisation"></td>
      <td><input data-k="qui" value="${esc(a.qui)}" placeholder="DAC, CPTS…"></td>
      <td><input data-k="echeance" value="${esc(a.echeance)}" placeholder="Ex. : mars 2027"></td>
      <td><button type="button" class="mc-suppr" title="Supprimer cette action">×</button></td></tr>`;
  }

  function lireFormulaire() {
    const champs = {
      [COL_NOM]: meta.nom,
      [COL_STATUT]: document.getElementById('mc-statut').value,
      'Date de rencontre': document.getElementById('mc-date').value
    };
    document.querySelectorAll('#mc-form textarea[data-col]').forEach(t => { champs[t.dataset.col] = t.value.trim(); });
    const lignes = [...document.querySelectorAll('#mc-actions tr')].map(tr => {
      const o = {}; tr.querySelectorAll('input[data-k]').forEach(i => { o[i.dataset.k] = i.value.trim(); }); return o;
    });
    champs[COL_ACTIONS] = actionsVersTexte(lignes);
    return champs;
  }

  function imprimer(cpts, c) {
    const liste = t => { const l = String(t || '').split('\n').filter(x => x.trim()); return l.length ? '<ul>' + l.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<p class="vide">À compléter</p>'; };
    const actions = texteVersActions(c[COL_ACTIONS]);
    const w = window.open('', '_blank');
    if (!w) { alert("Autorisez l'ouverture de fenêtres pour imprimer le mémo."); return; }
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${TITRE_FICHE} — ${esc(cpts.name)}</title>
      <style>body{font:11pt/1.45 "Open Sans",Arial,sans-serif;color:#16223a;margin:18mm}h1{font-size:18pt;color:#3766AE;margin:0 0 2pt}
      .sous{color:#5a6780;margin:0 0 10pt}.but{border-left:4px solid #EA5F45;padding:6pt 10pt;background:#fdf1ee;margin:0 0 12pt}
      .grille{display:grid;grid-template-columns:1fr 1fr;gap:10pt}.b{border:1px solid #dfe5ef;border-radius:6pt;padding:8pt 10pt;break-inside:avoid}
      h2{font-size:12pt;margin:0 0 4pt;color:#3766AE}ul{margin:0;padding-left:14pt}.vide{color:#9aa5b8;font-style:italic;margin:0}
      table{width:100%;border-collapse:collapse;margin-top:4pt}th,td{border:1px solid #dfe5ef;padding:4pt 6pt;text-align:left;vertical-align:top}th{background:#eef3fb}
      .meta{font-size:9.5pt;color:#5a6780;margin-top:14pt}</style></head><body>
      <h1>${TITRE_FICHE} — ${esc(cpts.name)}</h1>
      <p class="sous">${esc(cpts.territoire)} · Statut : ${esc(c[COL_STATUT])}${c['Date de rencontre'] ? ' · Rencontre du ' + esc(c['Date de rencontre'].split('-').reverse().join('/')) : ''}</p>
      <div class="but"><strong>But des rencontres :</strong> ${esc(BUT)}</div>
      <div class="grille">${BLOCS_AFFICHES.map(b => `<div class="b"><h2>${esc(b.titre)}</h2>${liste(c[b.col])}</div>`).join('')}</div>
      <div class="b" style="margin-top:10pt"><h2>Situations de rupture remontées</h2>${liste(c[COL_RUPTURES])}</div>
      <div class="b" style="margin-top:10pt"><h2>${esc(TITRE_ACTIONS)}</h2>${actions.length ? `<table><tr><th>Action</th><th>Qui</th><th>Échéance</th></tr>${actions.map(a => `<tr><td>${esc(a.action)}</td><td>${esc(a.qui)}</td><td>${esc(a.echeance)}</td></tr>`).join('')}</table>` : '<p class="vide">À compléter</p>'}</div>
      <p class="meta">DAC Var Ouest · mémo préparé pour la rencontre${meta.cpts ? ' avec la CPTS' : ''}, à valider ensemble.</p>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }

  // ----- Branchement : un clic sur une CPTS ouvre désormais son mémo -----
  function brancher() {
    window.openCptsFlyer = vue;
    const sub = document.getElementById('cpts-s-header-sub');
    if (sub && /Cliquez/.test(sub.textContent)) sub.textContent = 'Cliquez sur une CPTS pour ouvrir son mémo DAC';
  }
  // Mémo DAC d'une structure sans flyer officiel, affiché dans la zone donnée (fenêtre « Mémo DAC » d'app.js)
  // ficheMemo(zone, { id, nom, type, struct, actions, titre })
  //   actions : true = bouton « Actions de la structure » sous le mémo ; titre(mode) : met à jour le titre de la fenêtre
  function ficheMemo(zone, o) {
    o = o || {};
    courant = o.id;
    meta = { id: o.id, nom: o.nom || o.id, sous: o.sous || '', qui: 'la structure', cpts: false, type: o.type || '', struct: o.struct || {}, actions: !!o.actions, titre: o.titre };
    afficher(zone, 'fiche');
  }
  window.ficheMemo = ficheMemo;
  window.openMemo = openMemo;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancher); else brancher();
})();
