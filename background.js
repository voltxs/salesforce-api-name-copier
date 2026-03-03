// background.js

// Écouter les mises à jour des onglets pour réappliquer l'état si nécessaire
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Vérifier si la page est complètement chargée et si c'est une page Salesforce
  if (changeInfo.status === 'complete' && tab.url && (tab.url.includes('.lightning.force.com') || tab.url.includes('.salesforce.com'))) {
    
    // Récupérer l'état actuel depuis le stockage
    chrome.storage.local.get(['apiNamesEnabled'], (result) => {
      const isEnabled = result.apiNamesEnabled || false;
      
      // Si activé, envoyer un message au content script pour s'assurer qu'il est actif
      if (isEnabled) {
        chrome.tabs.sendMessage(tabId, {
          action: 'toggleApiNames',
          enabled: true
        }).catch(err => {
          console.log("Content script pas encore prêt ou erreur:", err);
        });
      }
    });
  }
});

// Initialisation lors de l'installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ apiNamesEnabled: false });
});