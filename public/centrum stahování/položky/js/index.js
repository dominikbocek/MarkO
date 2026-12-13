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

function stahnoutSadu(poleVoleb) {
    return new SSE("/github", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "volby": poleVoleb
        }),
        method: "POST"
    })
}

function stahnoutMapu(mapy) {
    return new SSE("/shp", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "mapy": mapy
        }),
        method: "POST"
    })
}

function stahnoutVrstvu(vrstvy) {
    return new SSE("/vrstvy", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "vrstvy": vrstvy
        }),
        method: "POST"
    })
}

export {
    prubeh, chyba, stahnoutSadu, stahnoutMapu, stahnoutVrstvu
}