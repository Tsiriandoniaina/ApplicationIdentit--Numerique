# IdentificationApp

Appuyez sur vos identifiants (cartes d'étudiant, badges, QR d'identification) en sécurité, sur votre téléphone Android. **100% local** — aucune donnée ne quitte l'appareil.

## ✅ Ce que fait l'app

- Stocker des identifiants (libellé, nom, numéro, catégorie, notes, photo)
- Scanner un QR / code-barres pour pré-remplir un identifiant
- Générer un QR code par identifiant
- Exporter un identifiant en PDF
- Protéger l'accès par FaceID / empreinte
- 100% local : pas de serveur, pas de cloud

## 🧭 Navigation

L'app a 4 onglets en bas :

1. **Accueil** — présentation + actions rapides (Ajouter, Scanner)
2. **Identifications** — liste de vos identifiants + recherche
3. **Scanner** — caméra pour lire un QR / code-barres
4. **Aide** — mode d'emploi pas-à-pas

## 🏗️ Construire l'APK Android (sans Expo Go)

Vous avez besoin d'Android Studio (ou au moins le SDK Android + JDK 17). Le projet natif est déjà généré dans `android/`.

### Étape 1 — Installer Java 17 et le SDK Android

Si ce n'est pas fait :
- **JDK 17** : `sudo apt install openjdk-17-jdk` (Linux) ou `brew install openjdk@17` (macOS)
- **Android SDK** : via Android Studio → SDK Manager → installer SDK 34 ou 35

### Étape 2 — Lancer le build

```bash
cd /home/emmanuel/Téléchargements/IdentificationApp/android
./gradlew assembleDebug
```

L'APK sort dans :
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Étape 3 — Installer sur votre téléphone

**Option A — Câble USB** (recommandé) :
1. Activez le **mode développeur** sur votre Android (7 taps sur "Numéro de build" dans les Paramètres)
2. Activez le **Débogage USB** dans les options développeur
3. Branchez le téléphone à l'ordinateur
4. Autorisez le débogage USB sur le téléphone
5. Vérifiez : `adb devices` doit lister votre téléphone
6. Installez : `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`

**Option B — Copie manuelle** :
1. Copiez l'APK sur le téléphone (par e-mail, Drive, câble…)
2. Sur le téléphone, ouvrez le fichier et autorisez l'installation depuis "sources inconnues"

### Étape 4 — Ouvrir l'app

Cherchez **IdentificationApp** dans le launcher. Premier lancement : l'app peut demander l'autorisation biométrique et caméra.

## 🔄 Mettre à jour l'app

Après une modification du code :
```bash
npx expo start --web        # pour tester rapidement dans Chrome
# ou
npx expo start              # pour tester via Expo Go sur le téléphone

# Pour regénérer l'APK :
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## 🛠️ Commandes utiles

```bash
# Tester sur web
npx expo start --web

# Tester sur Android (Expo Go)
npx expo start --android

# Régénérer le code natif Android (si vous changez app.json)
npx expo prebuild --platform android --clean

# Build APK release (signé, à distribuer)
cd android && ./gradlew assembleRelease
```

## 📂 Structure du projet

```
IdentificationApp/
├── App.js                     # Navigation bottom tabs + auth + DB
├── app.json                   # Config Expo (nom, icône, plugins, permissions)
├── index.js                   # Point d'entrée
├── android/                   # Projet natif (généré par prebuild)
├── assets/                    # Icônes et splash
└── src/
    ├── auth/AuthGate.js       # Lock biométrique (FaceID / empreinte)
    ├── components/
    │   ├── ErrorBoundary.js   # Capture les crashs JS
    │   └── DebugPanel.js      # Logs d'erreurs
    ├── db/database.js         # SQLite natif / localStorage Web
    ├── screens/
    │   ├── HomeScreen.js      # Accueil
    │   ├── ListScreen.js      # Liste + recherche
    │   ├── DetailScreen.js    # Fiche d'un identifiant
    │   ├── EditScreen.js      # Ajout / édition
    │   ├── ScanScreen.js      # Caméra
    │   └── HelpScreen.js      # Aide
    ├── ui/                    # Composants UI réutilisables (theme, Card, Button…)
    └── utils/pdf.js           # Export PDF
```

## 🐛 Déboguer

L'app inclut un **bouton "Logs"** en bas à droite qui devient rouge si une erreur survient. Cliquez-le pour voir le détail (timestamp, message, stack).

Pour plus d'infos, ouvrez la console Chrome (F12) ou utilisez `adb logcat` sur Android.

## 🔒 Confidentialité

- Toutes les données sont stockées dans la base SQLite locale de l'app
- L'accès à l'app peut être protégé par biométrie
- Aucune connexion réseau, aucun serveur tiers
- Vous pouvez supprimer toutes les données en désinstallant l'app
