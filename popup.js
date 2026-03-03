document.addEventListener('DOMContentLoaded', () => {
  const toggleSwitch = document.getElementById('toggleApiNames');

  // Charger l'état initial depuis le stockage
  chrome.storage.local.get(['apiNamesEnabled'], (result) => {
    toggleSwitch.checked = result.apiNamesEnabled || false;
  });

  // Écouter les changements du toggle
  toggleSwitch.addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    
    // Sauvegarder le nouvel état
    chrome.storage.local.set({ apiNamesEnabled: isEnabled }, () => {
      console.log('État sauvegardé :', isEnabled);
    });

    // Envoyer un message à l'onglet actif pour mettre à jour l'affichage
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'toggleApiNames',
          enabled: isEnabled
        }).catch(err => {
          // Ignorer l'erreur si le content script n'est pas chargé sur la page actuelle
          console.log("Impossible d'envoyer le message au content script:", err);
        });
      }
    });
  });
});