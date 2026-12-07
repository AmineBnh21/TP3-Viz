// Carte choroplèthe des tonnages de DEEE collectés en déchèterie, par département.

const GEOJSON_URL = "departements-version-simplifiee.geojson";
const CSV_URL = "mesDonnees.csv";
const TYPE_DECHET = "DEEE";

const WIDTH = 900;
const HEIGHT = 650;
const TRANSITION_MS = 400;
const NO_DATA_COLOR = "#ececec";

const fmtTonnes = value => value.toLocaleString("fr-FR", { maximumFractionDigits: 0 });
const fmtTonnesPrecis = value => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

// Projection conique conforme de Lambert, centrée sur la France métropolitaine.
const projection = d3.geoConicConformal()
  .center([2.454071, 46.279229])
  .scale(2800)
  .translate([WIDTH / 2, HEIGHT / 2]);

const path = d3.geoPath(projection);
const color = d3.scaleSequential(d3.interpolateYlOrRd);

const svg = d3.select("#map");
const container = document.getElementById("map-container");
const tooltip = d3.select("#tooltip");
const slider = d3.select("#slider");

// Dégradé de la légende généré à partir de l'interpolateur de l'échelle.
d3.select("#legend-scale").style(
  "background",
  `linear-gradient(to right, ${d3.quantize(d3.interpolateYlOrRd, 8).join(", ")})`
);

/**
 * Regroupe les lignes du CSV par département puis par année.
 * @returns {Map<string, Map<string, number>>} code département → (année → tonnage)
 */
function indexerTonnages(rows) {
  return d3.rollup(
    rows.filter(row => row.L_TYP_REG_DECHET === TYPE_DECHET),
    ([row]) => parseFloat(row.TONNAGE_T),
    row => row.C_DEPT,
    row => row.ANNEE
  );
}

function tonnage(feature, annee) {
  return feature.properties.tonnages.get(annee);
}

function afficherTooltip(event, feature, annee) {
  const valeur = tonnage(feature, annee);
  const texte = valeur === undefined ? "donnée indisponible" : `${fmtTonnesPrecis(valeur)} t`;
  const { nom, code } = feature.properties;

  tooltip
    .classed("visible", true)
    .html(`<strong>${nom}</strong> (${code})<span class="ton">${texte}</span>`);
  deplacerTooltip(event);
}

function deplacerTooltip(event) {
  const rect = container.getBoundingClientRect();
  tooltip
    .style("left", `${event.clientX - rect.left + 12}px`)
    .style("top", `${event.clientY - rect.top - 8}px`);
}

function masquerTooltip() {
  tooltip.classed("visible", false);
}

function init([geojson, rows]) {
  const tonnagesParDept = indexerTonnages(rows);
  const annees = Array.from(new Set(rows.map(row => row.ANNEE))).sort();
  let anneeCourante = annees[0];

  // Jointure : chaque département porte sa série temporelle.
  for (const feature of geojson.features) {
    feature.properties.tonnages = tonnagesParDept.get(feature.properties.code) ?? new Map();
  }

  const departements = svg.selectAll("path")
    .data(geojson.features)
    .join("path")
    .attr("class", "dept")
    .attr("d", path)
    .on("mouseover", (event, d) => afficherTooltip(event, d, anneeCourante))
    .on("mousemove", deplacerTooltip)
    .on("mouseout", masquerTooltip);

  function drawMap(annee) {
    const valeurs = geojson.features
      .map(feature => tonnage(feature, annee))
      .filter(valeur => valeur !== undefined);
    const [min, max] = d3.extent(valeurs);

    color.domain([min, max]);

    departements
      .transition()
      .duration(TRANSITION_MS)
      .style("fill", d => {
        const valeur = tonnage(d, annee);
        return valeur === undefined ? NO_DATA_COLOR : color(valeur);
      });

    d3.select("#annee-label").text(annee);
    d3.select("#total").text(fmtTonnes(d3.sum(valeurs)));
    d3.select("#min-val").text(fmtTonnes(min));
    d3.select("#max-val").text(fmtTonnes(max));
    d3.select("#legend-min").text(`${fmtTonnes(min)} t`);
    d3.select("#legend-max").text(`${fmtTonnes(max)} t`);
  }

  slider
    .attr("max", annees.length - 1)
    .property("value", 0)
    .on("input", event => {
      anneeCourante = annees[+event.target.value];
      drawMap(anneeCourante);
    });

  drawMap(anneeCourante);
}

function afficherErreur(err) {
  console.error(err);
  container.innerHTML = `
    <p class="error">
      Erreur de chargement des données. Ouvrez cette page via un serveur local
      (ex. <code>python3 -m http.server</code>) : les fichiers CSV/GeoJSON
      ne se chargent pas en <code>file://</code>.
    </p>`;
}

Promise.all([d3.json(GEOJSON_URL), d3.csv(CSV_URL)])
  .then(init)
  .catch(afficherErreur);
