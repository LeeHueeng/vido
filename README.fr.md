# Vido

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

Vido est une petite application personnelle Next.js pour générer rapidement de courtes vidéos avec Gemini API et Veo 3.1.

Elle est conçue pour un usage local simple : collez un prompt ou un scénario structuré, ajoutez des images de référence et des instructions obligatoires si besoin, puis générez les clips directement dans le navigateur.

## Fonctionnalités

- Génération texte-vers-vidéo avec les modèles Veo 3.1
- Import d'images de référence pour guider le produit, le personnage ou le style
- Détection automatique des scénarios avec des blocs temporels comme `0-10초`
- Détection automatique des JSON contenant un tableau `scenes`
- Génération séquentielle des scènes pour les scripts multi-scènes
- Champ d'instructions obligatoires appliqué à chaque clip
- Prévisualisation locale et téléchargement des vidéos
- Vidéos générées enregistrées dans `public/generated`

## Stack Technique

- Next.js App Router
- React
- Gemini API / Veo 3.1
- Route REST côté serveur pour protéger la clé API

## Démarrage

Installez les dépendances :

```bash
npm install
```

Créez `.env.local` :

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Lancez le serveur de développement :

```bash
npm run dev
```

Ouvrez l'URL locale affichée par Next.js. En général :

```text
http://localhost:3000
```

## Utilisation

### Prompt Simple

Collez une description vidéo classique dans le champ de prompt, puis lancez la génération.

### Scénario Texte

Si le prompt contient plusieurs blocs temporels, Vido passe automatiquement en mode scénario.

```text
0-10초

L'inquiétude d'une famille éloignée

Le matin, une mère regarde seule un pilulier à la table...

10-20초

Conseil santé hyperpersonnalisé

La mère pose une question de santé à un appareil IA...
```

### Scénario JSON

Vido détecte aussi les JSON contenant un tableau `scenes`.

```json
{
  "project_title": "Partenaire de soin de vie par IA",
  "overall_tone": "Mini-documentaire publicitaire chaleureux",
  "visual_style": "realistic, cinematic, warm",
  "scenes": [
    {
      "timecode": "00:00-00:10",
      "title": "L'inquiétude d'une famille éloignée",
      "visual_description": "Une mère regarde un pilulier à table.",
      "narration": "L'inquiétude de la famille éloignée grandit chaque jour.",
      "ai_video_prompt": "Warm realistic Korean home, elderly mother at breakfast table..."
    }
  ]
}
```

Chaque scène est générée dans l'ordre sous forme de clip séparé.

## Images de Référence

Vous pouvez importer jusqu'à 3 images PNG, JPG ou WEBP.

Les images sont envoyées à Veo comme asset references. Elles guident donc l'apparence, le produit, le personnage ou le style visuel, sans agir comme une première image stricte.

## Instructions Obligatoires

Utilisez le champ d'instructions obligatoires pour définir les règles à appliquer à tous les clips.

Exemple :

```text
Ne pas générer de texte coréen lisible dans la vidéo.
Maintenir un éclairage chaud et cinématographique.
Garder l'apparence de l'appareil IA cohérente dans toutes les scènes.
```

## Notes

- La génération Veo peut prendre du temps.
- Les fichiers générés sont stockés dans `public/generated`.
- Les fichiers `.mp4` générés sont ignorés par Git.
- Gardez `.env.local` privé. Il ne doit jamais être commit.
- La facturation et la disponibilité des modèles dépendent de votre projet Gemini API.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```

