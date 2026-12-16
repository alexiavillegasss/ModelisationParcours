// ========================================================
// MODULE CARTE DES CRT DU VAR & FLYERS OFFICIELS
// Clic sur CRT -> Carte du territoire
// Clic sur la carte -> Flyer officiel au format DAC Var Ouest
// ========================================================

const CRT_DATA_OFFICIAL = {
  "crt-mar-vivo": {
    name: "CRT Mar Vivo",
    porteur: "LNA Santé - Résidence Les Jardins de Mar Vivo (La Seyne-sur-Mer)",
    image: "assets/flyers/CRT_-_Mar_Vivo.png",
    pdf: "assets/flyers/CRT_-_Mar_Vivo.pdf"
  },
  "crt-felix-pey": {
    name: "CRT Félix Pey",
    porteur: "EHPAD Public Félix Pey (Solliès-Pont)",
    image: "assets/flyers/CRT_-_Felix_Pey.png",
    pdf: "assets/flyers/CRT_-_Felix_Pey.pdf"
  },
  "crt-chits": {
    name: "CRT Clémenceau (CHITS)",
    porteur: "CHITS - Hôpital Clemenceau (La Garde)",
    image: "assets/flyers/CRT_-_Clemenceau.png",
    pdf: "assets/flyers/CRT_-_Clemenceau.pdf"
  }
};

function ensureSimpleCrtModal() {
  if (document.getElementById('crt-simple-modal')) return;

  const modalHtml = `
  <div id="crt-simple-modal" class="crt-s-overlay" style="display: none;">
    <div class="crt-s-box">

      <!-- Barre supérieure simple -->
      <div class="crt-s-header">
        <div class="crt-s-title-group">
          <h3 id="crt-s-header-title">Carte des CRT du Var</h3>
          <span id="crt-s-header-sub">Cliquez sur l'un des 3 CRT disponibles (Félix Pey, Mar Vivo ou Clémenceau)</span>
        </div>
        <div class="crt-s-header-btns">
          <button id="crt-s-btn-back" class="crt-s-back-btn" style="display: none;">
            &larr; Revenir à la carte
          </button>
          <button id="crt-s-btn-close" class="crt-s-close-btn" title="Fermer">
            &times;
          </button>
        </div>
      </div>

      <!-- Contenu : Vue Carte -->
      <div id="crt-s-map-view" class="crt-s-view active">
        <div class="crt-s-map-container">
          <img src="assets/carte_crt_var_clean.png" alt="Carte des CRT du Var" class="crt-s-map-img" />

          <!-- Uniquement les 3 CRT actifs et cliquables -->
          <!-- 1. Mar Vivo (Rose) -->
          <div class="crt-s-zone zone-marvivo" data-crt="crt-mar-vivo" style="top: 80%; left: 45%; width: 9%; height: 18%;" title="Cliquer pour afficher le flyer : CRT Mar Vivo (La Seyne, Six-Fours, Toulon Ouest...)"></div>
          <div class="crt-s-zone zone-marvivo-inset" data-crt="crt-mar-vivo" style="top: 76%; left: 26%; width: 9%; height: 18%;" title="Cliquer pour afficher le flyer : CRT Mar Vivo"></div>
          <div class="crt-s-zone zone-marvivo-leg" data-crt="crt-mar-vivo" style="top: 10.5%; left: 69%; width: 19%; height: 4.8%;" title="Cliquer pour afficher le flyer : CRT Mar Vivo"></div>

          <!-- 2. Félix Pey (Ocre) -->
          <div class="crt-s-zone zone-felixpey" data-crt="crt-felix-pey" style="top: 62%; left: 52%; width: 15%; height: 24%;" title="Cliquer pour afficher le flyer : CRT Félix Pey (Vallée du Gapeau - 8 communes)"></div>
          <div class="crt-s-zone zone-felixpey-leg" data-crt="crt-felix-pey" style="top: 20.5%; left: 69%; width: 19%; height: 4.8%;" title="Cliquer pour afficher le flyer : CRT Félix Pey"></div>

          <!-- 3. CHITS / Clémenceau (Cyan) -->
          <div class="crt-s-zone zone-chits" data-crt="crt-chits" style="top: 78%; left: 51%; width: 8%; height: 14%;" title="Cliquer pour afficher le flyer : CRT Clémenceau (CHITS Toulon Métropole)"></div>
          <div class="crt-s-zone zone-chits-inset" data-crt="crt-chits" style="top: 80%; left: 31%; width: 9%; height: 15%;" title="Cliquer pour afficher le flyer : CRT Clémenceau (CHITS)"></div>
          <div class="crt-s-zone zone-chits-leg" data-crt="crt-chits" style="top: 25.5%; left: 69%; width: 19%; height: 4.8%;" title="Cliquer pour afficher le flyer : CRT Clémenceau (CHITS)"></div>
        </div>
      </div>

      <!-- Contenu : Vue Flyer -->
      <div id="crt-s-flyer-view" class="crt-s-view">
        <div id="crt-s-flyer-content"></div>
      </div>

    </div>
  </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);

  // Événements
  const overlay = document.getElementById('crt-simple-modal');
  const closeBtn = document.getElementById('crt-s-btn-close');
  const backBtn = document.getElementById('crt-s-btn-back');

  if (closeBtn) closeBtn.addEventListener('click', closeCrtMapModal);
  if (backBtn) backBtn.addEventListener('click', backToCrtMap);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCrtMapModal();
    });
  }

  // Clics sur les zones de la carte
  document.querySelectorAll('.crt-s-zone').forEach(zone => {
    zone.addEventListener('click', () => {
      const crtId = zone.dataset.crt;
      if (crtId) openCrtFlyer(crtId);
    });
  });
}

function openCrtMapModal(initialCrtId) {
  ensureSimpleCrtModal();
  const modal = document.getElementById('crt-simple-modal');
  if (!modal) return;

  modal.style.display = 'flex';
  if (initialCrtId && CRT_DATA_OFFICIAL[initialCrtId]) {
    openCrtFlyer(initialCrtId);
  } else {
    backToCrtMap();
  }
}

function closeCrtMapModal() {
  const modal = document.getElementById('crt-simple-modal');
  if (modal) modal.style.display = 'none';
}

function backToCrtMap() {
  const mapView = document.getElementById('crt-s-map-view');
  const flyerView = document.getElementById('crt-s-flyer-view');
  const backBtn = document.getElementById('crt-s-btn-back');
  const title = document.getElementById('crt-s-header-title');
  const sub = document.getElementById('crt-s-header-sub');

  if (mapView) mapView.classList.add('active');
  if (flyerView) flyerView.classList.remove('active');
  if (backBtn) backBtn.style.display = 'none';

  if (title) title.textContent = "Carte des CRT du Var";
  if (sub) sub.textContent = "Cliquez sur l'un des 3 CRT disponibles (Félix Pey, Mar Vivo ou Clémenceau)";
}

function openCrtFlyer(crtId) {
  ensureSimpleCrtModal();
  const crt = CRT_DATA_OFFICIAL[crtId];
  if (!crt) return;

  const mapView = document.getElementById('crt-s-map-view');
  const flyerView = document.getElementById('crt-s-flyer-view');
  const backBtn = document.getElementById('crt-s-btn-back');
  const title = document.getElementById('crt-s-header-title');
  const sub = document.getElementById('crt-s-header-sub');
  const flyerContainer = document.getElementById('crt-s-flyer-content');

  if (mapView) mapView.classList.remove('active');
  if (flyerView) flyerView.classList.add('active');
  if (backBtn) backBtn.style.display = 'inline-flex';

  if (title) title.textContent = crt.name;
  if (sub) sub.textContent = `Plaquette officielle - ${crt.porteur}`;

  if (flyerContainer) {
    if (crt.image) {
      flyerContainer.innerHTML = `
        <div class="cfo-wrapper">
          <div class="cfo-toolbar">
            <div class="cfo-info">
              <strong>${crt.name}</strong> &bull; <span>${crt.porteur}</span>
            </div>
            <div class="cfo-actions">
              <a href="${crt.pdf}?v=${Date.now()}" download class="cfo-btn-download" target="_blank" title="Télécharger le flyer PDF">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span>Télécharger le Flyer (PDF)</span>
              </a>
              <a href="${crt.pdf}?v=${Date.now()}" target="_blank" class="cfo-btn-open" title="Ouvrir le PDF en pleine page">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                <span>Ouvrir PDF plein écran</span>
              </a>
            </div>
          </div>

          <div class="cfo-img-container" style="padding: 16px; background:#1e293b; display:flex; justify-content:center; overflow-y:auto;">
            <img src="${crt.image}?v=${Date.now()}" alt="Flyer officiel ${crt.name}" style="max-width:100%; width:100%; height:auto; border-radius:8px; box-shadow:0 12px 35px rgba(0,0,0,0.4);" />
          </div>
        </div>
      `;
    } else {
      flyerContainer.innerHTML = `
        <div class="cfo-wrapper" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:480px; text-align:center; padding:40px; background:#f8fafc;">
          <div style="font-size: 3.5rem; margin-bottom: 16px; opacity: 0.75;">📄</div>
          <h3 style="margin: 0 0 8px 0; color: #1e293b; font-size: 1.3rem; font-weight:700;">Pas de flyer disponible pour le moment</h3>
          <p style="color: #64748b; font-size: 0.95rem; margin: 0 0 24px 0; max-width: 440px; line-height:1.5;">Le flyer officiel pour le territoire de <strong>${crt.name}</strong> n'a pas encore été renseigné.</p>
          <button onclick="window.backToCrtMap()" class="btn btn-sm btn-outline" style="cursor:pointer; padding: 8px 16px; border-radius: 6px; border: 1.5px solid #cbd5e1; background: #fff; font-weight:600; color:#1e293b;">&larr; Revenir à la carte des CRT</button>
        </div>
      `;
    }
    flyerView.scrollTop = 0;
  }
}

// Initialisation
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ensureSimpleCrtModal);
} else {
  ensureSimpleCrtModal();
}

// Global
window.openCrtMapModal = openCrtMapModal;
window.closeCrtMapModal = closeCrtMapModal;
window.openCrtFlyer = openCrtFlyer;
window.backToCrtMap = backToCrtMap;
