# Relier SkyAra à une feuille Google Sheets

Hors claude.ai (par exemple sur Vercel), les données sont enregistrées dans une feuille Google Sheets. Chaque appareil relié à la même feuille retrouve les mêmes données.

## Mise en place faite le 2026-12-19

- Feuille Google `playbook` et projet Apps Script séparé `playbook` (dans script.google.com), relié à la feuille par `FEUILLE_ID`.
- Déploiement « Synchro Playbook », version 1, Application Web, accès Tout le monde.
- Le lien `/exec` n'est pas écrit dans ce dépôt : il se trouve dans Apps Script, menu **Déployer > Gérer les déploiements**.

Les étapes ci-dessous servent à refaire l'installation.

## 1. Créer la feuille

1. Ouvre https://sheets.google.com et crée une feuille vide.
2. Donne-lui un nom, par exemple `SkyAra données`.

## 2. Coller le script

1. Dans la feuille, ouvre le menu **Extensions > Apps Script**.
2. Efface tout le code affiché.
3. Colle tout le contenu du fichier `google/Code.gs`.
4. À la ligne `var CODE = "change-moi";`, remplace `change-moi` par ton code secret (au moins 12 caractères, sans espace). Garde-le pour toi.
5. Clique sur l'icône disquette pour enregistrer.

## 3. Déployer le script

1. Clique sur **Déployer > Nouveau déploiement**.
2. Clique sur la roue dentée à côté de « Sélectionner le type », choisis **Application Web**.
3. Règle :
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
4. Clique sur **Déployer**, puis **Autoriser l'accès** et choisis ton compte Google.
   Google affiche « Google n'a pas validé cette application » : clique sur **Paramètres avancés**, puis **Accéder à … (non sécurisé)**. C'est normal : le script est le tien.
5. Copie le lien **URL de l'application Web** (il se termine par `/exec`).

« Tout le monde » veut dire que n'importe qui peut appeler le lien, mais sans le bon code le script refuse de lire ou d'écrire.

## 4. Relier chaque appareil

1. Ouvre l'application (version Vercel).
2. Touche le texte de synchro en haut (« Touche ici pour relier ta feuille Google »).
3. Colle le lien `/exec`, puis tape ton code secret.
4. Le texte devient « Enregistré dans ta feuille Google ».

Commence par l'appareil qui a déjà tes données : il remplit la feuille. Un appareil sans données ne remplit jamais une feuille vide.

## Modifier le script plus tard

Après une modification du script : **Déployer > Gérer les déploiements**, crayon, Version : **Nouvelle version**, **Déployer**. Le lien `/exec` reste le même.

## Où sont les données dans la feuille

- Onglet `etat` : cellule A1 = date d'enregistrement, A2 et suivantes = les données (texte JSON découpé).
- Onglet `precedent` : l'état d'avant le dernier enregistrement.

Ne modifie pas ces cellules à la main.
