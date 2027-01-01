const fs = require('fs');
const { cwd } = require('node:process');
const pomocnefunkce = require("./pomocne.js");
const { AppError } = require('./chyby.js');

function obce_obvody_vsechny_volby(router, url, typzobrazeni) {

    return router.get(url, (req, res, next) => {

        req.acceptsCharsets('utf-8')

        if(pomocnefunkce.urllomitka(url, req, res) !== 0) {
            return
        }

        let info = pomocnefunkce.nacistJSON(req.params.volby) // existují volby v seznamu?

        pomocnefunkce.overeni(req, res, next, info, typzobrazeni)

        let info_obec = pomocnefunkce.obce_obvody(req, res, next)

        info.lokalita = info_obec

        if(req.params.obvod == undefined) {
            info.lokalita.druh = "obec"
        } else {
            info.lokalita.druh = "obvod"
        }

        info.typzobrazeni = typzobrazeni

        const souborynastaveni = fs.readdirSync(`${cwd()}/společné/mapy/nastavení`)

        if(info["druh"] == "krajské" && req.params.obec == 554782) { // vyloučení Prahy u krajských voleb
            throw new AppError("Praha má v krajských volbách útrum.", 404)
        }

        return res.render(`${cwd()}/společné/mapa.html`, {params:req.params, info:info, souborynastaveni: souborynastaveni, URLParams: req.query})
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
        info.typzobrazeni = typzobrazeni

        const souborynastaveni = fs.readdirSync(`${cwd()}/společné/mapy/nastavení`)
        return res.render(`${cwd()}/společné/mapa.html`, {params:req.params, info:info, souborynastaveni: souborynastaveni, URLParams: req.query});       
    });
}

module.exports = {
    obce_obvody_vsechny_volby, snemovna_kraje_prezident
}