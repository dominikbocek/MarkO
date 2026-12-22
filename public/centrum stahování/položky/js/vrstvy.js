import { stahnout, pozadovatVrstvu } from "/centrum stahování/položky/js/index.js"

let zdroje = await d3.json("/společné/mapy/vrstvy/vrstvy.json")

zdroje.forEach(element => {
    let polozka = document.createElement("li")

    let vrstva = document.createElement("input")
    vrstva.type = "checkbox"
    vrstva.name = "vrstva"
    vrstva.value = element["název"]
    vrstva.id = element["název"]
    vrstva.classList.add("form-check-input")

    polozka.appendChild(vrstva)

    let popis = document.createElement("label")
    popis.setAttribute("for", element["název"])
    popis.innerText = element["název"]

    polozka.appendChild(popis)

    document.getElementById("vrstvy").querySelector("form").querySelector("ul").appendChild(polozka)
});

document.getElementById("seznam_vrstev").style.display = "block"

document.getElementById("vse").onclick = function() {
    let seznam_elementu = document.getElementById("seznam_vrstev").getElementsByTagName("input")

    for(let i = 0; i < seznam_elementu.length; i++) {
        seznam_elementu.item(i).checked = true
    }

    stahnout(document.getElementById("seznam_vrstev"), document.getElementById("vrstvy"), pozadovatVrstvu)
}

document.getElementById("vybrane").onclick = function() {stahnout(document.getElementById("seznam_vrstev"), document.getElementById("vrstvy"), pozadovatVrstvu)}