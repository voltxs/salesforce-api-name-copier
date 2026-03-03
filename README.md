# Salesforce API Name Copier

Une extension Chrome (Manifest V3) qui permet d'afficher et de copier rapidement les noms d'API (API names) des champs directement depuis l'interface Salesforce Lightning.

## Fonctionnalités

*   **Bouton Toggle :** Activez ou désactivez l'affichage des API names via le popup de l'extension.
*   **Intégration Transparente :** Les API names s'affichent sous forme de petits badges discrets à côté des labels des champs sur les pages de détails d'enregistrement.
*   **Copie Rapide :** Cliquez simplement sur le badge pour copier l'API name dans votre presse-papiers.
*   **Support Dynamique :** Gère le chargement dynamique des pages Salesforce Lightning (SPA) grâce à un `MutationObserver`.

## Installation (Mode Développeur)

1.  Ouvrez Google Chrome et accédez à `chrome://extensions/`.
2.  Activez le **"Mode développeur"** (Developer mode) en haut à droite.
3.  Cliquez sur le bouton **"Charger l'extension non empaquetée"** (Load unpacked).
4.  Sélectionnez le dossier `salesforce-api-name-copier` contenant les fichiers de l'extension.
5.  L'extension est maintenant installée et prête à être utilisée !

## Utilisation

1.  Connectez-vous à votre environnement Salesforce Lightning.
2.  Accédez à une page de détails d'enregistrement (ex: un Compte, un Contact, une Opportunité).
3.  Cliquez sur l'icône de l'extension dans la barre d'outils Chrome.
4.  Activez le bouton **"Afficher les API Names"**.
5.  Les badges contenant les API names apparaîtront à côté des labels des champs.
6.  Cliquez sur un badge pour copier l'API name.

## Structure du Projet

*   `manifest.json` : Configuration de l'extension (Manifest V3).
*   `popup.html` / `popup.css` / `popup.js` : Interface utilisateur du popup (Toggle).
*   `background.js` : Service worker pour gérer l'état global et les mises à jour d'onglets.
*   `content.js` : Script injecté dans les pages Salesforce pour analyser le DOM et ajouter les badges.
*   `content.css` : Styles pour les badges injectés.

## Remarques Techniques

*   L'extension utilise des sélecteurs DOM spécifiques à Salesforce Lightning (LWC et Aura) pour trouver les champs. Si Salesforce met à jour la structure de son DOM, ces sélecteurs pourraient nécessiter des ajustements dans `content.js`.
*   Les icônes (`icons/`) ne sont pas incluses dans ce code de base et doivent être ajoutées pour une publication sur le Chrome Web Store.