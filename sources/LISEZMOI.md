# Carte : partis des exécutifs locaux à Taïwan (élections de 2022)

Un fichier par langue : `index.html` (FR), `es.html`, `it.html`, prévu pour une intégration en iframe (hauteur automatique via iframe-resizer v5).

- Textes (titre, chapô, clé, encadrés, source) : `src/textes.js`.
- Encadrés : tableau `NOTES` dans `src/App.svelte` (position du texte par format `large`, `moyen`, `etroit`, et point visé, en lon/lat). Les encadrés sont recalés automatiquement pour rester dans le cadre et sous le globe.
- Données : `node donnees/prep.mjs <dossier Natural Earth 10 m>` (comtés : paquet `taiwan-atlas`, ministère de l'Intérieur ; partis : résultats 2022 de la Commission électorale centrale).
- Recompiler : `npm install` puis `VITE_LANGUE=fr|es|it npx vite build` (sortie : `dist-<langue>/index.html`), puis adapter `<html lang>` et `<title>`.
