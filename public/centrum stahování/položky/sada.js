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
    volby.name = `${element["NÁZEV"]}`
    let popis = document.createElement("label")
    popis.innerText = element["NÁZEV"]
    popis.setAttribute("for", `${element["NÁZEV"]}`)
    let polozka_seznamu = document.createElement("li")
    polozka_seznamu.appendChild(volby)
    polozka_seznamu.appendChild(popis)
    document.getElementById("seznam_voleb").querySelector("ul").appendChild(polozka_seznamu)
    document.getElementById("seznam_voleb").querySelector("ul").appendChild(polozka_seznamu)

    document.getElementById("seznam_voleb").style.display = "block"
});

import { stahnoutSadu, prubeh, chyba } from "/centrum stahování/script.js"

document.getElementById('seznam_voleb').addEventListener("submit", function(e) {
    e.preventDefault()
    const data_formulare = Array.from(new FormData(document.getElementById('seznam_voleb')))
    let volby = []
    data_formulare.forEach(element => {
        volby.push(element[0])
    });

    var zdroj = stahnoutSadu(volby)

    prubeh(zdroj, document.getElementById("datove_sady"))

    chyba(zdroj)
})

function stahnout_vse() {
    var zdroj = new SSE("/github?stahnout=celasada", {
        method: "POST"
    })

    prubeh(zdroj, document.getElementById("datove_sady"))

    chyba(zdroj)
}

document.getElementById("vse").onclick = stahnout_vse