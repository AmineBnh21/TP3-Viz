# TP3 — Carte choroplèthe DEEE (France, 2009–2021)

TP de visualisation interactive de données · M2 IA · Université Claude Bernard Lyon 1 (2026–2027)

## Contenu

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page D3.js (étapes 1 à 8 du TP) |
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
2. **Chargement & jointure** — `Promise.all([d3.json(...), d3.csv(...)])`, filtre `L_TYP_REG_DECHET === "DEEE"`, join sur `C_DEPT` ↔ `properties.code`
3. **Typage** — `parseFloat(TONNAGE_T)` sur chaque ligne
4. **Échelle dynamique** — `d3.extent(valeurs)` recalculé à chaque année
5. **Tooltip** — div absolue, API D3 v7 `(event, d) =>`, positionné sur `mousemove`
6. **Multi-années** — chaque feature porte `properties.valeursParAnnee = { "2009": …, "2011": …, … }`
7. **`drawMap(annee)`** — redessine avec transition de 400 ms
8. **Slider** — `<input type="range" min="0" max="6">` indexant `["2009","2011","2013","2015","2017","2019","2021"]`

## Jeu de données complet

`mesDonnees.csv` ne contient que la catégorie DEEE (ce que le TP demande). Pour explorer d'autres types de déchets (Déchets dangereux, Matériaux recyclables, Déchets verts, Encombrants, Déblais et gravats, Mobilier, Autres déchets), télécharger le CSV complet SINOE sur [data.gouv.fr](https://www.data.gouv.fr/fr/datasets/sinoe-r-tonnage-decheteries-par-type-de-dechet-et-departement/) et ajuster le filtre.

## Déploiement GitLab Pages

Pousser ce dossier sur GitLab, puis créer `.gitlab-ci.yml` :

```yaml
pages:
  stage: deploy
  script:
    - mkdir public
    - cp index.html mesDonnees.csv departements-version-simplifiee.geojson public/
  artifacts:
    paths:
      - public
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

L'URL sera de la forme `https://<user>.pages.univ-lyon1.fr/<repo>/`.
