import { SSE } from "/node_modules/sse.js/lib/sse.js"

export async function prubeh(instanceSSE, element) {
    element.innerHTML = await d3.text("/centrum stahování/průběh.html")

    instanceSSE.addEventListener("message", function (e) {
        var payload = JSON.parse(e.data);
        document.getElementById('soubor').innerText = payload["soubor"]
        document.getElementById('stahovani').value = payload["průběh"]
    })
}

export function chyba(instanceSSE) {
    instanceSSE.addEventListener("chyba", function(e) {
        instanceSSE.close()
        var chyba = JSON.parse(e.data)
        alert(chyba["hlášení"])
    })
}

export function stahnoutSadu(poleVoleb) {
    return new SSE("/github?stahnout=volby", {
        headers: {"Content-Type": "application/json"},
        payload: JSON.stringify({
            "volby": poleVoleb
        }),
        method: "POST"
    })
}