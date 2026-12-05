export async function prubeh(instanceSSE) {
    document.getElementById("datove_sady").innerHTML = await d3.text("/centrum stahování/průběh.html")

    instanceSSE.addEventListener("message", function (e) {
        var payload = JSON.parse(e.data);
        document.getElementById('soubor').innerText = payload["soubor"]
        document.getElementById('stahovani').value = payload["průběh"]
    })
}

export function chyba(instanceSSE) {
    instanceSSE.addEventListener("chyba", function(e) {
        zdroj.close()
        var chyba = JSON.parse(e.data)
        alert(chyba["hlášení"])
    })
}