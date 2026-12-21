const fs = require('fs');
const { chdir, cwd } = require('node:process');
const { exec, execSync } = require('child_process');
const pomocnefunkce = require("./pomocne.js")

function obce_obvody_vsechny_volby(router, url, typzobrazeni) {

    return router.get(url, (req, res, next) => {

        req.acceptsCharsets('utf-8')

        if(pomocnefunkce.urllomitka(url, req, res) !== 0) {
            return
        }

        let info = pomocnefunkce.nacistJSON(req.params.volby) // existují volby v seznamu?

        pomocnefunkce.overeni(req, res, next, info, typzobrazeni)

        let info_obec

        if(req.params.obvod == undefined) {
            if(isNaN(req.params.obec)) {
                throw new chyby.AppError("Neplatný identifikátor obce.", 404)
            }
            info_obec = execSync(`python3 "${cwd()}/../obce/vypsat_obce.py" --vyhledat obec --hledanahodnota ${req.params.obec} --json ano`)
        } else {
            if(isNaN(req.params.obvod)) {
                throw new chyby.AppError("Neplatný identifikátor obvodu.", 404)
            }
            info_obec = execSync(`python3 "${cwd()}/../obce/vypsat_obce.py" --vyhledat obec --hledanahodnota ${req.params.obvod} --json ano`)
        }
        
        try {
            info_obec = JSON.parse(info_obec.toString()) // pokud obec neexistuje v seznamu, prehled se nezobrazí
        } catch (error) {
            chyby.chyba(error)
            throw new chyby.AppError("Obec neexistuje.", 404)
        }

        info.lokalita = info_obec

        if(req.params.obvod == undefined) {
            info.lokalita.druh = "obec"
        } else {
            info.lokalita.druh = "obvod"
        }

        const souborynastaveni = fs.readdirSync(`${cwd()}/společné/mapy/nastavení`)

        if(info["druh"] == "krajské" && req.params.obec == 554782) { // vyloučení Prahy u krajských voleb
            throw new chyby.AppError("Praha má v krajských volbách útrum.", 404)
        }

        return res.render(`${cwd()}/společné/mapa.html`, {volby:req.params.volby, info:info, typzobrazeni:typzobrazeni, souborynastaveni: souborynastaveni, URLParams: req.query})
    })
}

function snemovna_kraje_prezident(router, url, typzobrazeni) {
    return router.get(url, (req, res, next) => {
        req.acceptsCharsets('utf-8')

        if(pomocnefunkce.urllomitka(url, req, res) !== 0) {
            return
        }

        let info = pomocnefunkce.nacistJSON(req.params.volby) // existují volby v seznamu?

        pomocnefunkce.overeni(req, res, next, info, typzobrazeni)

        info.lokalita = {druh: "stát"} // pokud není stanoveno jinak, pro sněmovní, krajské a prezidentské volby platí lokalita stát; NUTNO přepsat v případě kteréhokoliv jiného území VÝHRADNĚ v sekci daného území; tento řádek NEPŘEPISOVAT

        const souborynastaveni = fs.readdirSync(`${cwd()}/společné/mapy/nastavení`)
        return res.render(`${cwd()}/společné/mapa.html`, {volby:req.params.volby, info:info, typzobrazeni:typzobrazeni, souborynastaveni: souborynastaveni, URLParams: req.query});       
    });
}

module.exports = {
    obce_obvody_vsechny_volby, snemovna_kraje_prezident
}