import { nactenisubjektu } from "/společné/mapy/vykreslení/načtení.js"

async function parovani() {
  const data = await nactenisubjektu(parametry.seznamstran, parametry.seznamstran2)

  const result = Object.values(data).map(item => ({
    "CKAND": item.CKAND,
    "JMENO": item.JMENO,
    "PRIJMENI": item.PRIJMENI
  }));

  return result
}

export async function aktualnistrana() {
  const result = await parovani()
  return `${result.find(element => element["CKAND"] == parametry.hledanastrana)["JMENO"]} ${result.find(element => element["CKAND"] == parametry.hledanastrana)["PRIJMENI"]}`
}

//seznam
export async function seznam() {
  let kandidati = []
  const result = await parovani() 

  result.forEach(function (element) {if(cisla.find((cislo) => cislo == Number(element["CKAND"]))) {kandidati.push(element["CKAND"] + ";" + element["JMENO"] + " " + element["PRIJMENI"])}})
  var select = document.getElementById("seznam");
  kandidati.forEach(function(kandidat) {
    var option = document.createElement("option");
    option.innerText = kandidat.split(";")[1];
    option.value = kandidat.split(";")[0];
    select.appendChild(option);
  });
}