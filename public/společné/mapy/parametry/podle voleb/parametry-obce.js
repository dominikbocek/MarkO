//základní parametry
// proměnná parametry definována v souboru hlava.ejs

parametry.data = "volebni_okrsky-topo.json"

if(parametry.typzobrazeni == "normální") {
    parametry.urlParams = new URLSearchParams(window.location.search);
    parametry.koalice = parametry.urlParams.get('koalice');
    if (parametry.koalice !== null) {
        parametry.koalice = true
    } else {
        parametry.koalice = false
    }
    
    parametry.statistiky = parametry.koalice ? `${parametry.lokalita.KODZASTUP}-2.csv` : `${parametry.lokalita.KODZASTUP}.csv`
    parametry.legendazdroj = parametry.koalice ? `vysledky_cr_${parametry.lokalita.KODZASTUP}_2.json` : `vysledky_cr_${parametry.lokalita.KODZASTUP}.json`
} else if(parametry.typzobrazeni == "účast") {
    parametry.statistiky = `${parametry.lokalita.KODZASTUP}.csv`
    parametry.urlParams = new URLSearchParams(window.location.search);
    parametry.rozsah = (parametry.urlParams.get('rozsah') === null) ? "standard" : parametry.urlParams.get('rozsah');
}