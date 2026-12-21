async function stahnout(mapaparser) {
      // The Wasm must be initialized first
      await resvg.initWasm(fetch('/node_modules/@resvg/resvg-wasm/index_bg.wasm'))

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
      document.getElementById('output').src = svgURL
      odkaz.click()
}