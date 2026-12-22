import { pozadovatMapu, stahnout } from "/centrum stahování/položky/js/index.js"

const zdroje = await d3.json("/shp.json")

zdroje.forEach(element => {
    let polozka = document.createElement("li")

    let mapa = document.createElement("input")
    mapa.type = "checkbox"
    mapa.name = "mapa"
    mapa.value = element["rok"]
    mapa.id = element["rok"]
    mapa.classList.add("form-check-input")

    polozka.appendChild(mapa)

    let popis = document.createElement("label")
    popis.setAttribute("for", element["rok"])
    popis.innerText = element["rok"]

    polozka.appendChild(popis)

    document.getElementById('okrskove_mapy').querySelector("form").querySelector("ul").appendChild(polozka)
});

document.getElementById("seznam_map").style.display = "block"

document.getElementById("vse").onclick = function() {
    let seznam_elementu = document.getElementById("seznam_map").getElementsByTagName("input")

    for(let i = 0; i < seznam_elementu.length; i++) {
        seznam_elementu.item(i).checked = true
    }

    stahnout(document.getElementById("seznam_map"), document.getElementById("okrskove_mapy"), pozadovatMapu)
}

document.getElementById("vybrane").onclick = function() {stahnout(document.getElementById("seznam_map"), document.getElementById("okrskove_mapy"), pozadovatMapu)}