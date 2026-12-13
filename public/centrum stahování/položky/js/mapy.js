import { prubeh, chyba, stahnoutMapu } from "/centrum stahování/položky/js/index.js"

const zdroje = await d3.json("/shp.json")

zdroje.forEach(element => {
    let polozka = document.createElement("li")

    let mapa = document.createElement("input")
    mapa.type = "checkbox"
    mapa.name = element["rok"]
    mapa.id = element["rok"]

    polozka.appendChild(mapa)

    let popis = document.createElement("label")
    popis.setAttribute("for", element["rok"])
    popis.innerText = element["rok"]

    polozka.appendChild(popis)

    document.getElementById('okrskove_mapy').querySelector("form").querySelector("ul").appendChild(polozka)
});

document.getElementById("seznam_map").style.display = "block"

function stahnout() {
    const data_formulare = Array.from(new FormData(document.getElementById('seznam_map')))
    let mapy = []
    data_formulare.forEach(element => {
        mapy.push(element[0])
    });

    document.getElementById("okrskove_mapy").innerHTML = "<dialog id='prubeh'></dialog>"

    var zdroj = stahnoutMapu(mapy)

    prubeh(zdroj, document.getElementById("prubeh"))

    chyba(zdroj)

    zdroj.addEventListener("konec", function(e) {
        zdroj.close()
        document.getElementById('prubeh').close()
        document.querySelector("#okrskove_mapy").innerHTML = "<p>Stahování dokončeno.</p>"
    })
}

document.getElementById("vse").onclick = function() {
    let seznam_elementu = document.getElementById("seznam_map").getElementsByTagName("input")

    for(let i = 0; i < seznam_elementu.length; i++) {
        seznam_elementu.item(i).checked = true
    }

    stahnout()
}

document.getElementById("vybrane").onclick = stahnout