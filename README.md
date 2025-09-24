# Demonscan Automation Script

Script d'automatisation TypeScript pour interagir avec demonicscans.org - ajouter des réactions et naviguer entre les chapitres automatiquement.

## 🚀 Installation

1. **Installer les dépendances :**
```bash
npm install
```

2. **Configurer vos identifiants :**
```bash
# Copiez env.example vers .env et modifiez avec vos identifiants
cp env.example .env
# Puis éditez .env avec vos identifiants
```

3. **Compiler le projet :**
```bash
npm run build
```

## 📖 Utilisation

### Configuration des cookies
```bash
# Créer le fichier .env
cp env.example .env
# Puis modifier .env avec vos cookies de connexion
```

**Les cookies sont obligatoires** pour éviter la reconnexion à chaque fois :
```bash
# Cookies de connexion (obligatoire)
DEMONSCAN_COOKIE_DEMONTEMP=votre_demontemp_cookie
DEMONSCAN_COOKIE_SUBDEMON=votre_subdemon_cookie  
DEMONSCAN_COOKIE_USERUID=votre_useruid_cookie
DEMONSCAN_COOKIE_DEMON=votre_demon_cookie
```

### Test de connexion
```bash
node dist/index.js test
```

### Automatisation complète
```bash
node dist/index.js automate -u "https://demonicscans.org/title/Martial-Peak/chapter/1/1" -r 50
```

### Options disponibles

- `-u, --url <url>` : URL du premier chapitre sur demonicscans.org (obligatoire)
- `-r, --repetitions <number>` : Nombre de répétitions (défaut: 50)
- `-d, --delay <number>` : Délai entre les actions en ms (défaut: 2000)
- `--headless` : Lancer le navigateur en mode headless
- `--reaction <type>` : Type de réaction (like/dislike, défaut: like)
- `--keep-open` : Garder le navigateur ouvert après les récurrences (pour debug)

### Exemples d'utilisation

```bash
# Automatisation basique
node dist/index.js automate -u "https://demonicscans.org/title/Martial-Peak/chapter/1/1" -r 25

# Avec délai personnalisé
node dist/index.js automate -u "https://demonicscans.org/title/Martial-Peak/chapter/1/1" -r 100 -d 3000

# Mode headless avec réaction dislike
node dist/index.js automate -u "https://demonicscans.org/title/Martial-Peak/chapter/1/1" -r 50 --headless --reaction dislike

# Mode debug (navigateur ouvert)
node dist/index.js automate -u "https://demonicscans.org/title/Martial-Peak/chapter/1/1" -r 5 --keep-open

# Test de connexion
node dist/index.js test --headless
```

## 🔧 Configuration

Le script utilise Puppeteer pour automatiser le navigateur Chrome/Chromium. Il recherche automatiquement :

- Les boutons de réaction (like, dislike, heart, etc.)
- Les liens vers le chapitre suivant
- Les éléments de navigation

## ⚠️ Avertissements

- Utilisez ce script de manière responsable
- Respectez les conditions d'utilisation du site
- Ne surchargez pas le serveur avec trop de requêtes simultanées
- Le script inclut des délais par défaut pour éviter la surcharge

## 🛠️ Développement

### Structure du projet
```
src/
├── index.ts                 # Point d'entrée principal
├── automation/
│   ├── browser.ts          # Gestion du navigateur Puppeteer
│   ├── manga-navigator.ts  # Navigation entre chapitres
│   └── reaction-handler.ts # Gestion des réactions
└── config/
    └── env-config.ts       # Configuration des variables d'environnement
```

### Scripts disponibles
- `npm run build` : Compiler TypeScript
- `npm run start` : Lancer le script compilé
- `npm run dev` : Compiler et lancer
- `npm run clean` : Nettoyer le dossier dist

## 📝 Logs

Le script affiche des logs colorés pour suivre le progrès :
- 🔵 Informations générales
- 🟢 Succès
- 🟡 Avertissements
- 🔴 Erreurs

## 🧹 Nettoyage

Pour supprimer les fichiers temporaires et de debug :
```bash
# Script PowerShell automatique
.\cleanup.ps1

# Ou manuellement
rm -rf chrome-profile
rm *.png
rm src/debug-*.ts
rm src/test-*.ts
rm src/quick-*.ts
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - voir le fichier LICENSE pour plus de détails.
