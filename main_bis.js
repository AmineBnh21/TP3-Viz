const width = 800;
const height = 650;
const annees = ["2009", "2011", "2013", "2015", "2017", "2019", "2021"];
let anneeCourante = annees[0];

const svg = d3.select("#map")
  .append("svg")
  .attr("width", width)
  .attr("height", height);

const slider = d3.select("#slider")
  .attr("min", 0)
  .attr("max", annees.length - 1)
  .attr("step", 1)
  .attr("value", 0);

const tooltip = d3.select("#tooltip");

// Projection cartographique centrée sur la France métropolitaine
const projection = d3.geoConicConformal()
  .center([2.454071, 46.279229])
  .scale(2800)
  .translate([width / 2, height / 2]);

const path = d3.geoPath().projection(projection);

// Échelle chromatique séquentielle
const color = d3.scaleSequential(d3.interpolateYlGnBu);

// Fonction utilitaire pour normaliser les codes départements
function normaliserCodeDept(code) {
  if (!code) return "";
  const c = String(code).trim().toUpperCase();
  return c.length === 1 ? "0" + c : c;
}

// Chargement parallèle du CSV ADEME et du GeoJSON des départements
Promise.all([
  d3.csv("mesDonnees.csv"),
  d3.json("https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson")
]).then(function([data, geojson]) {
  console.log(data)
  console.log(geojson)

  // Filtrer uniquement sur le type de déchet DEEE et les années observées
  const dataDEEE = data.filter(row =>
    row.L_TYP_REG_DECHET === "DEEE" && annees.includes(String(row.ANNEE).trim())
  );

  // Typage numérique (parseFloat) et calcul dynamique du domaine global [min, max]
  const tonnagesValides = dataDEEE
    .map(row => parseFloat(String(row.TONNAGE_T).replace(",", ".")))
    .filter(val => !isNaN(val) && val > 0);

  const extent = d3.extent(tonnagesValides);
  color.domain(extent);

  // Indexation rapide des données
  const indexDonnees = new Map();
  dataDEEE.forEach(row => {
    const dept = normaliserCodeDept(row.C_DEPT);
    const annee = String(row.ANNEE).trim();
    const val = parseFloat(String(row.TONNAGE_T).replace(",", "."));

    if (!indexDonnees.has(dept)) {
      indexDonnees.set(dept, {});
    }
    if (!isNaN(val)) {
      indexDonnees.get(dept)[annee] = val;
    }
  });

  // Jointure multi-années
  geojson.features.forEach(feature => {
    const codeDept = normaliserCodeDept(feature.properties.code);
    feature.properties.valeursParAnnee = indexDonnees.get(codeDept) || {};
  });

  // Dessin initial des départements +  Tooltip interactif
  const paths = svg.selectAll("path")
    .data(geojson.features)
    .join("path")
    .attr("class", "departement")
    .attr("d", path)
    .style("fill", "#eee")
    .on("mouseover", function(event, d) {
      const val = d.properties.valeursParAnnee[anneeCourante];
      const texteTonnage = (val !== undefined && !isNaN(val))
        ? val.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " t"
        : "Donnée non disponible";

      tooltip
        .style("opacity", 1)
        .html(`<strong>${d.properties.nom} (${d.properties.code})</strong><br/>Année ${anneeCourante} : ${texteTonnage}`);
    })
    .on("mousemove", function(event) {
      tooltip
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY - 20) + "px");
    })
    .on("mouseout", function() {
      tooltip.style("opacity", 0);
    });

  
  function drawMap(annee) {
    anneeCourante = annee;

    paths
      .transition()
      .duration(400)
      .style("fill", function(d) {
        const val = d.properties.valeursParAnnee[annee];
        return (val !== undefined && val > 0) ? color(val) : "#eee";
      });
  }
  
  drawMap(anneeCourante);

  slider.on("input", function() {
    const annee = annees[this.value];
    d3.select("#annee-label").text(annee);
    drawMap(annee);
  });

}).catch(function(error) {
  console.error("Erreur lors du chargement des données :", error);
});
