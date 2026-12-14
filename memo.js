// ========================================================
// MÉMOS DAC (rencontres avec les CPTS et les partenaires)
// - Clic sur une CPTS de la carte -> fiche « Mémo DAC » de cette CPTS
// - Mode réglages ⚙ > clic sur une case > bouton « Actions de la structure »
//   (ou « du dispositif »…) -> fiche « Mémo DAC » de cet acteur (window.openMemo)
// Chaque fiche contient :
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
  const COL_RUPTURES = 'Situations de rupture remontées';
  const COL_ACTIONS = 'Actions';
  const COL_NOM = 'Nom (CPTS ou structure)';

  const memos = {};          // mémos lus dans la base, par identifiant de CPTS
  let chargement = null;     // promesse de lecture en cours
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

  // ----- Échanges avec le pont -----
  async function chargerMemos(force) {
    if (!code()) return false;
    if (chargement && !force) return chargement;
    chargement = (async () => {
      const r = await fetch(PONT + '?action=memos&code=' + encodeURIComponent(code()));
      const d = await r.json();
      if (!d.ok) throw new Error(d.erreur || 'Lecture impossible');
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
    document.getElementById('memo-o-titre').textContent = 'Mémo DAC — ' + meta.nom;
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
    if ($('cpts-s-header-title')) $('cpts-s-header-title').textContent = 'Mémo DAC — ' + cpts.name;
    if ($('cpts-s-header-sub')) $('cpts-s-header-sub').textContent = cpts.territoire;
    afficher($('cpts-s-flyer-content'));
  }

  function afficher(zone) {
    if (!zone) return;
    const id = meta.id;
    if (!code()) { zone.innerHTML = ecranConnexion(); brancherConnexion(zone); return; }
    zone.innerHTML = '<div class="mc-wrap"><p class="mc-info">Chargement du mémo…</p></div>';
    chargerMemos().then(() => remplir(zone, null)).catch(err => remplir(zone, err));
  }

  function ecranConnexion() {
    return `<div class="mc-wrap"><div class="mc-but"><strong>But des rencontres :</strong> ${esc(BUT)}</div>
      <form class="mc-login" id="mc-login">
        <h4>Mémos réservés au DAC</h4>
        <p>Saisissez votre prénom et le code d'accès du DAC (le même que pour le tableau de bord).</p>
        <label>Prénom <input id="mc-prenom" autocomplete="given-name" required></label>
        <label>Code d'accès <input id="mc-code" type="password" autocomplete="current-password" required></label>
        <button type="submit" class="mc-btn mc-btn-main">Ouvrir le mémo</button>
        <p class="mc-msg" id="mc-login-msg"></p>
      </form></div>`;
  }

  function brancherConnexion(zone) {
    const f = document.getElementById('mc-login');
    if (!f) return;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const msg = document.getElementById('mc-login-msg');
      ecrireSession('dac-valideur', document.getElementById('mc-prenom').value.trim());
      ecrireSession('dac-code', document.getElementById('mc-code').value.trim());
      msg.textContent = 'Vérification…';
      try { await chargerMemos(true); afficher(zone); }
      catch (err) {
        if (/code/i.test(err.message)) { ecrireSession('dac-code', ''); msg.textContent = 'Code incorrect.'; }
        else { afficher(zone); } // pont injoignable : on ouvre quand même avec le brouillon local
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
        <label>Statut du mémo
          <select id="mc-statut">${STATUTS.map(s => `<option${(m['Statut du mémo'] || 'À préparer') === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
        </label>
        <label>Date de rencontre <input type="date" id="mc-date" value="${esc(m['Date de rencontre'] || '')}"></label>
        <span class="mc-maj">${maj} · <a href="#" id="mc-deco">Changer d'utilisateur</a></span>
      </div>
      <div class="mc-grille">
        ${BLOCS.map((b, i) => `<label class="mc-bloc ${b.cls}"><span class="mc-titre">${esc(b.titre)}</span><span class="mc-aide">${esc(aide(b.aide))}</span>
          <textarea data-col="${esc(b.col)}" rows="5" placeholder="Une idée par ligne">${esc(m[b.col] || '')}</textarea></label>`).join('')}
      </div>
      <label class="mc-bloc mc-rupt"><span class="mc-titre">Situations de rupture remontées</span><span class="mc-aide">Situations du territoire où le parcours se rompt (sans nom de patient)</span>
        <textarea data-col="${esc(COL_RUPTURES)}" rows="4" placeholder="Une situation par ligne">${esc(m[COL_RUPTURES] || '')}</textarea></label>
      <div class="mc-bloc mc-act">
        <span class="mc-titre">Quelles actions ?</span>
        <table class="mc-table"><thead><tr><th>Action</th><th>Qui</th><th>Échéance</th><th></th></tr></thead>
          <tbody id="mc-actions">${actions.map(ligneAction).join('')}</tbody></table>
        <button type="button" class="mc-btn" id="mc-ajout">+ Ajouter une action</button>
      </div>
      <div class="mc-pied">
        <button type="button" class="mc-btn mc-btn-main" id="mc-save">Enregistrer dans la base</button>
        <button type="button" class="mc-btn" id="mc-print">Imprimer le mémo</button>
        ${meta.cpts ? '<button type="button" class="mc-btn" id="mc-flyer">Voir le flyer de la CPTS</button>' : ''}
        <span class="mc-msg" id="mc-msg"></span>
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
    document.getElementById('mc-deco').onclick = e => { e.preventDefault(); ecrireSession('dac-code', ''); ecrireSession('dac-valideur', ''); afficher(zone); };
    if (meta.cpts) document.getElementById('mc-flyer').onclick = () => window.__openCptsFlyerOriginal && window.__openCptsFlyerOriginal(id);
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

  function ligneAction(a) {
    return `<tr><td><input data-k="action" value="${esc(a.action)}" placeholder="Ex. : réunion commune sur les sorties d'hospitalisation"></td>
      <td><input data-k="qui" value="${esc(a.qui)}" placeholder="DAC, CPTS…"></td>
      <td><input data-k="echeance" value="${esc(a.echeance)}" placeholder="Ex. : mars 2027"></td>
      <td><button type="button" class="mc-suppr" title="Supprimer cette action">×</button></td></tr>`;
  }

  function lireFormulaire() {
    const champs = {
      [COL_NOM]: meta.nom,
      'Statut du mémo': document.getElementById('mc-statut').value,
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
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mémo DAC — ${esc(cpts.name)}</title>
      <style>body{font:11pt/1.45 "Open Sans",Arial,sans-serif;color:#16223a;margin:18mm}h1{font-size:18pt;color:#3766AE;margin:0 0 2pt}
      .sous{color:#5a6780;margin:0 0 10pt}.but{border-left:4px solid #EA5F45;padding:6pt 10pt;background:#fdf1ee;margin:0 0 12pt}
      .grille{display:grid;grid-template-columns:1fr 1fr;gap:10pt}.b{border:1px solid #dfe5ef;border-radius:6pt;padding:8pt 10pt;break-inside:avoid}
      h2{font-size:12pt;margin:0 0 4pt;color:#3766AE}ul{margin:0;padding-left:14pt}.vide{color:#9aa5b8;font-style:italic;margin:0}
      table{width:100%;border-collapse:collapse;margin-top:4pt}th,td{border:1px solid #dfe5ef;padding:4pt 6pt;text-align:left;vertical-align:top}th{background:#eef3fb}
      .meta{font-size:9.5pt;color:#5a6780;margin-top:14pt}</style></head><body>
      <h1>Mémo DAC — ${esc(cpts.name)}</h1>
      <p class="sous">${esc(cpts.territoire)} · Statut : ${esc(c['Statut du mémo'])}${c['Date de rencontre'] ? ' · Rencontre du ' + esc(c['Date de rencontre'].split('-').reverse().join('/')) : ''}</p>
      <div class="but"><strong>But des rencontres :</strong> ${esc(BUT)}</div>
      <div class="grille">${BLOCS.map(b => `<div class="b"><h2>${esc(b.titre)}</h2>${liste(c[b.col])}</div>`).join('')}</div>
      <div class="b" style="margin-top:10pt"><h2>Situations de rupture remontées</h2>${liste(c[COL_RUPTURES])}</div>
      <div class="b" style="margin-top:10pt"><h2>Quelles actions ?</h2>${actions.length ? `<table><tr><th>Action</th><th>Qui</th><th>Échéance</th></tr>${actions.map(a => `<tr><td>${esc(a.action)}</td><td>${esc(a.qui)}</td><td>${esc(a.echeance)}</td></tr>`).join('')}</table>` : '<p class="vide">À compléter</p>'}</div>
      <p class="meta">DAC Var Ouest · mémo préparé pour la rencontre${meta.cpts ? ' avec la CPTS' : ''}, à valider ensemble.</p>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }

  // ----- Branchement : un clic sur une CPTS ouvre désormais son mémo -----
  function brancher() {
    if (window.__openCptsFlyerOriginal || typeof window.openCptsFlyer !== 'function') return;
    window.__openCptsFlyerOriginal = window.openCptsFlyer;
    window.openCptsFlyer = vue;
    window.openCptsMemo = vue;
    const sub = document.getElementById('cpts-s-header-sub');
    if (sub && /Cliquez/.test(sub.textContent)) sub.textContent = 'Cliquez sur une CPTS pour ouvrir son mémo DAC';
  }
  window.openMemo = openMemo;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancher); else brancher();
})();
