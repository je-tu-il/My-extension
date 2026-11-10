# 🧹 Clear & Notifs (My extension)

> **Extension Google Chrome (Manifest V3)** combinant un nettoyeur rapide de données de navigation (historique, cookies, téléchargements) et un moniteur de notifications pour YouTube et Instagram.  
> Inclut également une version décompressée d'**AdNauseam** dans le sous-dossier `AdBlock/`.

---

## 🎯 Fonctionnalités Clés

1. **Nettoyage 1-Clic de la Confidentialité (`chrome.browsingData`)** :
   - Effacement instantané de l'historique de navigation.
   - Purge de la liste des téléchargements récents.
   - Suppression sélective ou totale des cookies et du cache web.
2. **Agrégateur de Notifications (YouTube & Instagram)** :
   - Surveillance en arrière-plan des onglets ouverts sur YouTube et Instagram.
   - Remontée des compteurs de notifications non lues directement dans la popup de l'extension.
3. **Module AdBlock (AdNauseam)** :
   - Le dossier `AdBlock/adnauseam.chromium` contient le bloqueur de publicités et outil d'obfuscation anti-pistage AdNauseam prêt à être chargé séparément dans Chrome.

---

## 🏗️ Structure du Répertoire

```
My extension/
├── manifest.json              # Déclaration Manifest V3 de l'extension
├── popup.html                 # Interface utilisateur (boutons de nettoyage et badges de notifs)
├── popup.js                   # Déclenchement des actions de nettoyage et rafraîchissement
├── background.js              # Service Worker (communication avec browsingData et scripts injectés)
├── AdBlock/
│   └── adnauseam.chromium/    # Source complète de l'extension de blocage publicitaire AdNauseam
└── README.md                  # Documentation technique
```

---

## 🛠️ Stack Technique

- **Plateforme** : Google Chrome / Chromium (Manifest V3)
- **Permissions** : `browsingData`, `downloads`, `cookies`, `scripting`, `activeTab`, `storage`
- **Host Permissions** : `*://*.youtube.com/*`, `*://*.instagram.com/*`
- **Langages** : HTML5, CSS3, Vanilla JavaScript

---

## 🚀 Installation & Utilisation

1. Ouvrez Google Chrome et accédez à :
   ```text
   chrome://extensions/
   ```
2. Cochez **Mode développeur** en haut à droite.
3. Cliquez sur **Charger l'extension non empaquetée** :
   - Pour charger l'outil **Clear & Notifs** : sélectionnez directement `e:\Reste\PROJET_PERSO\My extension`.
   - Pour charger **AdNauseam** : sélectionnez `e:\Reste\PROJET_PERSO\My extension\AdBlock\adnauseam.chromium`.
4. Épinglez l'extension dans votre barre d'outils.

---

## 🔍 Validation & Tests Effectués

| Test | Résultat | Notes |
|---|---|---|
| `node --check background.js` | ✅ Validé | Syntaxe Service Worker conforme |
| `node --check popup.js` | ✅ Validé | Syntaxe contrôleur d'interface conforme |
| Manifest V3 | ✅ Validé | Déclarations de permissions et workers conformes aux spécifications Google Chrome |

---

## 🤖 Guide de Reprise pour une IA

Si vous devez faire évoluer cette extension :
1. **Badge Numérique sur l'Icône (`chrome.action.setBadgeText`)** :
   - Afficher le nombre total de notifications non lues directement sur l'icône dans la barre d'outils Chrome avec une couleur d'arrière-plan rouge.
2. **Nettoyage Automatique à la Fermeture** :
   - Utiliser l'événement `chrome.windows.onRemoved` pour déclencher une purge automatique des cookies temporaires lorsque la dernière fenêtre du navigateur est fermée.
3. **Support de Nouvelles Plateformes** :
   - Étendre les `host_permissions` et les sélecteurs DOM pour supporter les notifications de Discord, Reddit et GitHub.
