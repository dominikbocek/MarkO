import { legenda_skala, color } from "/společné/mapy/legendy/legenda-skala.js"
import { nactenicsv } from "/společné/mapy/vykreslení/načtení.js"
import { vykresleni_komunalni_volby_celostat } from "/společné/mapy/vykreslení/obce/účast-stát.js" // jsem líný kvůli takové hovadině zavádět dynamický import

async function vykresleni_univerzalni(svg, subunits) {
  // vykreslení mapy

  const legendaelement = d3.select("#legenda")

  const statistiky = await nactenicsv(parametry.statistiky)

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
    .attr("fill", function(d) { return color(parametry.rozsah)(d.properties.ucast !== undefined ? Math.round((d.properties.ucast)*100)/100: d.properties.PL_HL_CELK !== undefined && d.properties.VOL_SEZNAM !== undefined ? Math.round(((d.properties.PL_HL_CELK / d.properties.VOL_SEZNAM) * 10000))/100 : null);})
    .attr("d", path)

  legenda_skala(legendaelement, procentualnirozsah)

  return {
    subunits: subunits
  }
}

let vykresleni

if(parametry.lokalita.druh == "stát" && parametry.druh == "komunální") {
  vykresleni = vykresleni_komunalni_volby_celostat
} else {
  vykresleni = vykresleni_univerzalni
}

export {vykresleni}