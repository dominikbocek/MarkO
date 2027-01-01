const nacitaciObrazovka = document.getElementById("nacitani")

function chyba(hlaseni, url) {
  throw new Error(`Chyba při načítání dat: url: ${url}, chyba: ${hlaseni}.${parametry.typzobrazeni=="samostatné"?"<br><a href='./'>Přejít na seznam subjektů</a>":""}`);
}

export async function nactenimapy(url) {
  if(parametry.typzobrazeni == "samostatné" && isNaN(parametry.hledanastrana)) {
    nacitaciObrazovka.innerHTML = `<p>Neplatné ID.</p>`;
    throw new Error("Neplatné ID.")
  }
  try {
    return await d3.json(url)
  } catch(err) {
    chyba(err, url)
  }
}

export async function nactenivysledku(url) {
  try {
    return await d3.json(url)
  } catch(err) {
    chyba(err, url)
  }
}

export async function nactenicsv(url) {
  try {
    return await d3.csv(url)
  } catch(err) {
    chyba(err, url)
  }
}

export async function nactenisubjektu(url, zalozniurl = "") {
  let data
  try {
    data = await d3.csv(url)
  } catch (error) {
    if(zalozniurl !== "") {
      try {
        data = await d3.csv(zalozniurl)
      } catch (error) {
        throw new Error("Seznam volebních subjektů neexistuje.");
      }
    } else {
      throw new Error("Seznam volebních subjektů neexistuje.");
    }
  }

  return data
}