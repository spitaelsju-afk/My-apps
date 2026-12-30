# Installer les applis sur ton téléphone

1. Crée un compte sur github.com, puis un dépôt **public**, par exemple `mes-applis`.
2. Décompresse ce dossier. Dans le dépôt : **Add file > Upload files**, puis glisse tout le contenu du dossier `apps-telephone` (pas le dossier lui-même). Valide avec **Commit changes**.
3. **Settings > Pages** : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis **Save**. Attends quelques minutes.
4. Sur ton téléphone, ouvre `https://TON-NOM.github.io/mes-applis/langues/` puis `.../aero/`.
   - Android (Chrome) : menu à trois points > **Ajouter à l'écran d'accueil** > **Installer**.
   - iPhone (Safari) : **Partager** > **Sur l'écran d'accueil**.

Ouvre chaque appli une fois en ligne : elle marche ensuite hors connexion.

## Obtenir un vrai fichier APK (Android, facultatif)

Va sur pwabuilder.com, colle l'adresse d'une appli et choisis le paquet Android.

## Différences avec la version dans Claude

- Pour la conversation libre et le tuteur, ajoute ta propre clé d'IA dans l'onglet Progrès. Ne mets jamais cette clé dans le dépôt.
- Les progrès restent sur l'appareil et ne sont pas partagés avec la version dans Claude.
- Le son utilise la voix du téléphone : installe les voix russe et suédoise dans ses réglages de synthèse vocale.
