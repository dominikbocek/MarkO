//vykreslení vrstvy
export function vykreslit_vrstvu(subunitsCR, nazevVrstvy, data) {
  const svg = d3.select(`#${nazevVrstvy}`);

  var projection = d3.geoMercator()
  projection.fitExtent([[0, 0], [1450, 750]], subunitsCR);

  var path = d3.geoPath()
    .projection(projection);

  // vykreslíme obce
  svg.selectAll(`.${nazevVrstvy}`)
    .data(data.features)
    .enter().append("path")
    .attr("class", function(d) { return nazevVrstvy })
    .attr("fill", "none")
    .attr("d", path)
    .attr("stroke", document.getElementById("barva").value)
}