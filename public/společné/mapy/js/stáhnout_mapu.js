(async function() {await resvg.initWasm(fetch('/node_modules/@resvg/resvg-wasm/index_bg.wasm'))})()

async function stahnout() {// přidat styl tloušťky čáry hranic vrstev
      let parser = new DOMParser()
      let mapaparser = parser.parseFromString(document.getElementById("mapa").outerHTML, "image/svg+xml")
      let legendaparser = parser.parseFromString(document.getElementById("legenda").innerHTML, "image/svg+xml")
      legendaparser.querySelector("g").id = "legenda"
      mapaparser.querySelector("svg").setAttribute("viewBox", "0 0 1800 750")
      mapaparser.querySelector("svg").innerHTML += legendaparser.querySelector("g").outerHTML
      mapaparser.querySelector("svg").innerHTML += `<style>#mapa .vrstva path {stroke-width: 2px; stroke-linejoin: round;}</style>`
      mapaparser.getElementById("legenda").setAttribute("transform", "translate(1400,50)")

      const font = await fetch('/Roboto/static/Roboto-Regular.ttf')
      if (!font.ok) return

      const fontData = await font.arrayBuffer()
      const buffer = new Uint8Array(fontData)

      const opts = {
            font: {
              fontBuffers: [buffer], // New in 2.5.0, loading custom fonts
            }
      }
          

      const svg = mapaparser.querySelector("svg").outerHTML // Input SVG, String or Uint8Array
      const resvgJS = new resvg.Resvg(svg, opts)
      const pngData = resvgJS.render(svg, opts)
      const pngBuffer = pngData.asPng()
      const svgURL = URL.createObjectURL(new Blob([pngBuffer], { type: 'image/png' }))
      var odkaz = document.createElement("a")
      odkaz.href = svgURL
      odkaz.download = `${parametry.popisek}.png`
      odkaz.click()
}