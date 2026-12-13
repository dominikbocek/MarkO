import { prubeh, chyba, stahnoutVrstvu } from "/centrum stahování/položky/js/index.js"

let zdroje = await d3.json("/společné/mapy/vrstvy/vrstvy.json")

zdroje.forEach(element => {
    let polozka = document.createElement("li")

    let vrstva = document.createElement("input")
    vrstva.type = "checkbox"
    vrstva.name = element["název"]
    vrstva.id = element["název"]

    polozka.appendChild(vrstva)

    let popis = document.createElement("label")
    popis.setAttribute("for", element["název"])
    popis.innerText = element["název"]

    polozka.appendChild(popis)

    document.getElementById("vrstvy").querySelector("form").querySelector("ul").appendChild(polozka)
});

document.getElementById("seznam_vrstev").style.display = "block"

function stahnout() {
    const data_formulare = Array.from(new FormData(document.getElementById('seznam_vrstev')))
    let vrstvy = []
    data_formulare.forEach(element => {
        vrstvy.push(element[0])
    });

    document.getElementById("vrstvy").innerHTML = "<dialog id='prubeh'></dialog>"

    var zdroj = stahnoutVrstvu(vrstvy)

    prubeh(zdroj, document.getElementById("prubeh"))

    chyba(zdroj)

    zdroj.addEventListener("konec", function(e) {
        zdroj.close()
        document.getElementById('prubeh').close()
        document.querySelector("#vrstvy").innerHTML = "<p>Stahování dokončeno.</p>"
    })
}

document.getElementById("vse").onclick = function() {
    let seznam_elementu = document.getElementById("seznam_vrstev").getElementsByTagName("input")

    for(let i = 0; i < seznam_elementu.length; i++) {
        seznam_elementu.item(i).checked = true
    }

    stahnout()
}

document.getElementById("vybrane").onclick = stahnout