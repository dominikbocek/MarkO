import { pozadovatSadu, stahnout } from "/centrum stahování/položky/js/index.js"

let seznam_voleb

try {
    seznam_voleb = await d3.csv("https://raw.githubusercontent.com/dominikbocek/MarkO_sada/main/info.csv")
} catch (error) {
    let duvod
    if(error.message == 404) {
        duvod = "zdroj není dostupný"
    } else if(error.message == "Failed to fetch") {
        duvod = "nefunguje připojení k internetu"
    } else {
        duvod = "seznam datových sad je neplatný"
    }

    document.getElementById("datove_sady").innerHTML = `<span style='text-align: center; width: 100%; display: inline-block; padding: 50px 0px'>Datové sady nejsou dostupné, jelikož ${duvod}.</span>`
    throw new Error(duvod)
}

seznam_voleb.forEach(element => {
    let volby = document.createElement("input")
    volby.type = "checkbox"
    volby.id = `${element["NÁZEV"]}`
    volby.name = "volby"
    volby.value = `${element["NÁZEV"]}`
    volby.classList.add("form-check-input")
    let popis = document.createElement("label")
    popis.innerText = element["NÁZEV"]
    popis.setAttribute("for", `${element["NÁZEV"]}`)
    let polozka_seznamu = document.createElement("li")
    polozka_seznamu.appendChild(volby)
    polozka_seznamu.appendChild(popis)
    document.getElementById("seznam_voleb").querySelector("ul").appendChild(polozka_seznamu)
    document.getElementById("seznam_voleb").querySelector("ul").appendChild(polozka_seznamu)
});

document.getElementById("seznam_voleb").style.display = "block"

document.getElementById("vse").onclick = function() {
    let seznam_elementu = document.getElementById("seznam_voleb").getElementsByTagName("input")

    for(let i = 0; i < seznam_elementu.length; i++) {
        seznam_elementu.item(i).checked = true
    }

    stahnout(document.getElementById("seznam_voleb"), document.getElementById("datove_sady"), pozadovatSadu)
}

document.getElementById("vybrane").onclick = function() {stahnout(document.getElementById("seznam_voleb"), document.getElementById("datove_sady"), pozadovatSadu)}