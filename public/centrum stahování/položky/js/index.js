import { SSE } from "/node_modules/sse.js/lib/sse.js"

async function prubeh(instanceSSE, element) {
    element.innerHTML = await d3.text("/centrum stahování/průběh.html")
    element.showModal()

    instanceSSE.addEventListener("message", function (e) {
        var payload = JSON.parse(e.data);
        document.getElementById('soubor').innerText = payload["soubor"]
        document.getElementById('stahovani').value = payload["průběh"]
    })
}

function chyba(instanceSSE) {
    instanceSSE.addEventListener("chyba", function(e) {
        instanceSSE.close()
        var chyba = JSON.parse(e.data)
        alert(chyba["hlášení"])
    })
}

function pozadovatSadu(poleVoleb) {
    return new SSE("/github", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "volby": poleVoleb
        }),
        method: "POST"
    })
}

function pozadovatMapu(mapy) {
    return new SSE("/shp", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "mapy": mapy
        }),
        method: "POST"
    })
}

function pozadovatVrstvu(vrstvy) {
    return new SSE("/vrstvy", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "vrstvy": vrstvy
        }),
        method: "POST"
    })
}

function stahnout(formular, sekce, funkceNaOdeslani, potom = null) {
    const data_formulare = Array.from(new FormData(formular))
    if(data_formulare == 0) {
        alert("Nevybrali jste žádné položky.")
        return false
    }

    let polozky = []
    data_formulare.forEach(element => {
        polozky.push(element[1])
    });

    if(sekce !== null) {
        sekce.innerHTML = "<dialog id='prubeh'></dialog>"
    }

    var zdroj = funkceNaOdeslani(polozky)

    prubeh(zdroj, document.getElementById("prubeh"))

    chyba(zdroj)

    zdroj.addEventListener("konec", function(e) {
        zdroj.close()
        document.getElementById('prubeh').close()
        if(sekce !== null) {
            sekce.innerHTML = "<p>Stahování dokončeno.</p>"
        }

        if(potom !== null) {
            potom()
        }
    })
}

export {
    stahnout, pozadovatSadu, pozadovatMapu, pozadovatVrstvu
}