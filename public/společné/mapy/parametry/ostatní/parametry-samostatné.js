//základní parametry
// proměnná parametry definována v souboru hlava.ejs
parametry.urlParams = new URLSearchParams(window.location.search);
parametry.rozsah = (parametry.urlParams.get('rozsah') === null) ? "standard" : parametry.urlParams.get('rozsah');
parametry.hledanastrana = parametry.urlParams.get('strana');
if(parametry.druh !== "komunální") {
    if (parametry.lokalita.KODZASTUP !== undefined) {
        if(parametry.lokalita.druh == "obec") {
            predpona = "../../../"
        } else {
            predpona = "../../../../" // obvod nebo městská část
        }
    } else {predpona = "../"}
    parametry.data = predpona + "volebni_okrsky-simple-topo.json"
    if(parametry.lokalita.druh == "stát") {
        parametry.csv = `${predpona}samostatné/${parametry.hledanastrana}-obce.csv`
    } else {
        parametry.csv = `${predpona}samostatné/${parametry.hledanastrana}.csv`
    }
    switch (parametry.druh) {
        case "prezidentské":
            parametry.seznamstran = `${predpona}samostatné/../candidates-univerzal.csv`
            parametry.seznamstran2 = `${predpona}samostatné/../candidates.csv`
            break;
    
        default:
            parametry.seznamstran = `${predpona}samostatné/../parties-univerzal.csv`
            parametry.seznamstran2 = `${predpona}samostatné/../parties.csv`
            break;
    }
} else {
    parametry.data = "../volebni_okrsky-topo.json"
    parametry.seznamstran = `../parties-${parametry.lokalita.KODZASTUP}.csv`
    parametry.csv = `${parametry.hledanastrana}.csv`
}