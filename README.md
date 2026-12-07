# TP3 — Carte des déchets DEEE en France (2009–2021)

Carte interactive qui montre, département par département, les tonnes de déchets électriques et électroniques (DEEE) collectées en déchèterie.

👉 **Voir la carte :** https://aminebnh21.github.io/TP3-Viz/

## Comment l'utiliser

- Déplacez le **curseur** pour changer d'année (2009 à 2021).
- Passez la souris sur un **département** pour voir son tonnage.
- Plus la couleur est **foncée**, plus il y a de déchets.

## Fichiers

| Fichier | À quoi il sert |
| --- | --- |
| `index.html` | La page |
| `style.css` | Le style |
| `main.js` | Le code D3.js qui dessine la carte |
| `mesDonnees.csv` | Les données (source : ADEME SINOE) |
| `departements-version-simplifiee.geojson` | Les contours des départements |

## Lancer en local

```bash
python -m http.server 8000
```

Puis ouvrir http://localhost:8000. Un simple double-clic sur `index.html` ne fonctionne pas : le navigateur bloque alors le chargement des données.

## Mise en ligne

Le site se met à jour tout seul à chaque `git push` sur `main` (via GitHub Actions).
