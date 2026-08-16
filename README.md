# 625 Mots de Grec 🇬🇷

Site statique pour apprendre les 625 mots de vocabulaire grec les plus courants (méthode Fluent Forever), avec traduction anglaise et française, prononciation audio et flashcards personnalisables.

## Fonctionnalités

- **Liste complète** (628 mots) : recherche instantanée, filtre par catégorie (27 catégories), transcription phonétique + API, traductions 🇬🇧 anglais et 🇫🇷 français.
- **Flashcards** : trois sens de révision (grec → traduction, anglais → grec, français → grec), mélange aléatoire, filtre par catégorie, suivi "je connais / à revoir" sauvegardé dans le navigateur.
- **6 thèmes visuels** pour les cartes : Grec, Papyrus, Océan Égée, Santorin, Nuit, Pastel.
- **Prononciation audio** : bouton 🔊 sur chaque mot, basé sur la synthèse vocale du navigateur (voix `el-GR` si disponible).
- Raccourcis clavier en mode flashcards : `Espace` retourner, `←`/`→` naviguer, `V` écouter.

## Structure

```
index.html          page principale
css/style.css        styles + thèmes des flashcards
js/vocab.js           données (628 mots)
js/app.js              logique de l'application
.github/workflows/deploy.yml   déploiement automatique vers GitHub Pages
```

Site 100% statique, sans dépendance ni étape de build.

## Déploiement

Le site est publié automatiquement sur GitHub Pages à chaque push sur `main` via GitHub Actions (`.github/workflows/deploy.yml`).

Pour activer la publication (une seule fois) :
1. Aller dans **Settings → Pages** du dépôt.
2. Sous **Source**, choisir **GitHub Actions**.
3. Après le prochain push sur `main`, le site sera disponible à l'URL indiquée dans l'onglet **Actions** / **Settings → Pages**.

## Notes sur la prononciation

L'audio utilise l'API `SpeechSynthesis` du navigateur (aucun fichier audio à héberger). La qualité dépend des voix grecques installées sur l'appareil de l'utilisateur ; à défaut de voix `el-GR`, le navigateur utilise sa voix par défaut.
