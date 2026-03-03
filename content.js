// content.js

let isEnabled = false;
let observer = null;

// Classe CSS pour identifier nos badges injectés
const BADGE_CLASS = 'sfdc-api-name-badge';

// Fonction pour initialiser l'extension au chargement de la page
function init() {
  chrome.storage.local.get(['apiNamesEnabled'], (result) => {
    isEnabled = result.apiNamesEnabled || false;
    if (isEnabled) {
      startObserving();
      processDOM();
    }
  });
}

// Écouter les messages du popup ou du background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleApiNames') {
    isEnabled = request.enabled;
    if (isEnabled) {
      startObserving();
      processDOM();
    } else {
      stopObserving();
      removeBadges();
    }
    sendResponse({ status: 'success' });
  }
  return true;
});

// Démarrer le MutationObserver pour gérer le chargement dynamique (SPA)
function startObserving() {
  if (observer) return; // Déjà en cours

  observer = new MutationObserver((mutations) => {
    // Optimisation : ne traiter que si des nœuds ont été ajoutés
    let shouldProcess = false;
    for (let mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        shouldProcess = true;
        break;
      }
    }
    
    if (shouldProcess) {
      // Utiliser requestAnimationFrame ou setTimeout pour éviter de bloquer le thread principal
      requestAnimationFrame(() => {
        if (isEnabled) processDOM();
      });
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Arrêter le MutationObserver
function stopObserving() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

// Supprimer tous les badges injectés
function removeBadges() {
  const badges = document.querySelectorAll(`.${BADGE_CLASS}`);
  badges.forEach(badge => badge.remove());
}

// Fonction principale pour parcourir le DOM et injecter les badges
function processDOM() {
  if (!isEnabled) return;

  // 1. Stratégie LWC (Lightning Web Components)
  // Recherche des lightning-output-field et lightning-input-field
  const lwcFields = document.querySelectorAll('lightning-output-field, lightning-input-field');
  
  lwcFields.forEach(field => {
    const apiName = field.getAttribute('field-name');
    if (!apiName) return;

    // Trouver le label associé. Souvent un <label> ou un élément avec la classe slds-form-element__label
    // Dans LWC, le label est souvent dans le shadow DOM, mais parfois exposé ou on peut l'attacher au conteneur
    
    // Cherchons un label visible à l'intérieur ou juste avant
    let labelElement = field.querySelector('label, .slds-form-element__label');
    
    // Si pas trouvé à l'intérieur, chercher dans le parent (structure courante)
    if (!labelElement && field.parentElement) {
       labelElement = field.parentElement.querySelector('label, .slds-form-element__label');
    }

    // Si on a trouvé un endroit où l'attacher et qu'il n'a pas déjà un badge
    if (labelElement && !labelElement.querySelector(`.${BADGE_CLASS}`)) {
      injectBadge(labelElement, apiName);
    } else if (!labelElement && !field.querySelector(`.${BADGE_CLASS}`)) {
      // Fallback : attacher directement au champ si on ne trouve pas le label
      // On l'ajoute au début du champ
      injectBadge(field, apiName, true);
    }
  });

  // 2. Stratégie Aura (Anciens composants Lightning)
  // Recherche des éléments avec data-output-element-id (souvent utilisé dans les record detail pages Aura)
  const auraFields = document.querySelectorAll('[data-output-element-id]');
  
  auraFields.forEach(field => {
    // L'ID ressemble souvent à "output-field-Name" ou similaire, mais parfois l'API name est dans un autre attribut
    // Une autre approche pour Aura est de chercher les force-record-layout-item
    // Pour l'instant, on se concentre sur une structure commune Aura
    const parentItem = field.closest('.slds-form-element');
    if (parentItem) {
      const labelElement = parentItem.querySelector('.slds-form-element__label');
      // Essayer d'extraire l'API name. C'est plus complexe en Aura car il n'est pas toujours exposé clairement dans le DOM.
      // Parfois il est dans un attribut data-target-selection-name sur un parent
      const targetSelection = parentItem.closest('[data-target-selection-name]');
      if (targetSelection && labelElement && !labelElement.querySelector(`.${BADGE_CLASS}`)) {
        const selectionName = targetSelection.getAttribute('data-target-selection-name');
        // Format typique: sfdc:RecordField.Account.Industry
        if (selectionName && selectionName.includes('RecordField')) {
          const parts = selectionName.split('.');
          const apiName = parts[parts.length - 1]; // Prendre la dernière partie (Industry)
          if (apiName) {
            injectBadge(labelElement, apiName);
          }
        }
      }
    }
  });
}

// Fonction pour créer et injecter le badge HTML
function injectBadge(targetElement, apiName, prepend = false) {
  // Vérifier si le badge existe déjà pour éviter les doublons
  if (targetElement.querySelector(`.${BADGE_CLASS}[data-api-name="${apiName}"]`)) {
    return;
  }

  const badge = document.createElement('span');
  badge.className = BADGE_CLASS;
  badge.setAttribute('data-api-name', apiName);
  badge.title = "Cliquez pour copier l'API Name";
  
  // Structure interne du badge
  badge.innerHTML = `
    <span class="api-text">${apiName}</span>
    <svg class="copy-icon" viewBox="0 0 24 24" width="12" height="12">
      <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
    </svg>
  `;

  // Gestionnaire de clic pour copier
  badge.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation(); // Éviter de déclencher d'autres actions Salesforce (comme l'édition inline)
    
    navigator.clipboard.writeText(apiName).then(() => {
      // Feedback visuel
      const originalText = badge.querySelector('.api-text').innerText;
      badge.querySelector('.api-text').innerText = 'Copié !';
      badge.classList.add('copied');
      
      setTimeout(() => {
        badge.querySelector('.api-text').innerText = originalText;
        badge.classList.remove('copied');
      }, 1500);
    }).catch(err => {
      console.error('Erreur lors de la copie :', err);
    });
  });

  // Injection dans le DOM
  // On s'assure que le parent a une position relative si nécessaire pour le positionnement absolu du badge (optionnel selon le CSS)
  if (prepend) {
    targetElement.insertBefore(badge, targetElement.firstChild);
  } else {
    targetElement.appendChild(badge);
  }
}

// Lancer l'initialisation
init();