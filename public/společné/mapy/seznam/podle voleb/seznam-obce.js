import { nactenisubjektu } from "/společné/mapy/vykreslení/načtení.js"

async function parovani() {
  const data = await nactenisubjektu(parametry.seznamstran, parametry.seznamstran2)

  const result = Object.values(data).map(item => ({
    "OSTRANA": item.OSTRANA,
    "ZKRATKAO30": item.ZKRATKAO30,
    "POR_STR_HL": item.POR_STR_HL
  }));

  return result
}

export async function aktualnistrana() {
  const result = await parovani()
  return `${result.find(element => element["POR_STR_HL"] == parametry.hledanastrana)["ZKRATKAO30"]}`
}

//seznam
export async function seznam() {
  let strany = []
  const result = await parovani()

  result.forEach(function (element) {if(cisla.find((cislo) => cislo == Number(element["POR_STR_HL"]))) {strany.push(element["POR_STR_HL"] + ";" + element["ZKRATKAO30"])}})
  var select = document.getElementById("seznam");
  strany.forEach(function(strana) {
    var option = document.createElement("option");
    option.innerText = strana.split(";")[1];
    option.value = strana.split(";")[0]
    select.appendChild(option);
  });
}