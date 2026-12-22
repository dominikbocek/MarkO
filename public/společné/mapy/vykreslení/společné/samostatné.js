import { legenda_skala, color } from "../../legendy/legenda-skala.js"
import { nactenicsv } from "/společné/mapy/vykreslení/načtení.js"

export async function vykresleni(svg, subunits) {
  // vykreslení mapy

  const legendaelement = d3.select("#legenda")

  const statistiky = await nactenicsv(parametry.csv)

  subunits.features.forEach(element => {
    statistiky.filter(function(element2) {
      if (element2["id"] == element["id"]) {
        let naz_obec = element.properties.naz_obec
        element.properties = element2
        element.properties.naz_obec = naz_obec
      }
      })
  });

  const procentualnirozsah = parametry.rozsah

  var projection = d3.geoMercator()
    //.center(d3.geoCentroid(subunits)) //střed ČR
  projection.fitExtent([[0, 0], [1450, 750]], subunits);

  var path = d3.geoPath()
    .projection(projection);

  // vykreslíme obce
  svg.selectAll(".subunit")
    .data(subunits.features)
    .enter().append("path")
    .attr("class", function(d) { return "subunit " + d.id; })
    .attr("fill", function(d) { return color(procentualnirozsah)(d.properties["PROCENTA"]); })
    .attr("d", path)

  legenda_skala(legendaelement, procentualnirozsah)

  return {
    subunits: subunits
  }
}