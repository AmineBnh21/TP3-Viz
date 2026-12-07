# TP3 — Carte choroplèthe DEEE (France, 2009–2021)

TP de visualisation interactive de données · M2 IA · Université Claude Bernard Lyon 1 (2026–2027)

## Contenu

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure de la page |
| `style.css` | Mise en forme |
| `main.js` | Logique D3.js (étapes 1 à 8 du TP) |
| `mesDonnees.csv` | Données ADEME SINOE filtrées sur `L_TYP_REG_DECHET = DEEE` (672 lignes, 7 années × 96 départements) |
| `departements-version-simplifiee.geojson` | Fond de carte des départements métropolitains (source : [gregoiredavid/france-geojson](https://github.com/gregoiredavid/france-geojson)) |

## Lancer en local

Un fichier `file://` ne charge pas de CSV via `fetch`. Il faut un petit serveur :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Étapes du TP implémentées

1. **Fond de carte** — `d3.geoConicConformal().center([2.454071, 46.279229]).scale(2800)`
2. **Chargement & jointure** — `Promise.all([d3.json(...), d3.csv(...)])`, filtre `L_TYP_REG_DECHET === "DEEE"`, `d3.rollup` puis join sur `C_DEPT` ↔ `properties.code`
3. **Typage** — `parseFloat(TONNAGE_T)` sur chaque ligne
4. **Échelle dynamique** — `d3.extent(valeurs)` recalculé à chaque année
5. **Tooltip** — div absolue, API D3 v7 `(event, d) =>`, positionné sur `mousemove`
6. **Multi-années** — chaque feature porte `properties.tonnages`, une `Map` année → tonnage
7. **`drawMap(annee)`** — redessine avec transition de 400 ms
8. **Slider** — `<input type="range">` indexant les années présentes dans le CSV (2009 à 2021, tous les 2 ans)

## Jeu de données complet

`mesDonnees.csv` ne contient que la catégorie DEEE (ce que le TP demande). Pour explorer d'autres types de déchets (Déchets dangereux, Matériaux recyclables, Déchets verts, Encombrants, Déblais et gravats, Mobilier, Autres déchets), télécharger le CSV complet SINOE sur [data.gouv.fr](https://www.data.gouv.fr/fr/datasets/sinoe-r-tonnage-decheteries-par-type-de-dechet-et-departement/) et ajuster le filtre.

## Déploiement GitHub Pages

Le workflow `.github/workflows/pages.yml` publie automatiquement le site à chaque push sur `main`
(il copie `index.html`, `style.css`, `main.js` et les deux fichiers de données).

Prérequis (une seule fois) : *Settings → Pages → Build and deployment → Source : GitHub Actions*.

Site : https://aminebnh21.github.io/TP3-Viz/
