const express = require('express');
const router = express.Router({mergeParams: true});
const { chdir, cwd } = require('node:process');
const { execFileSync } = require('child_process');
const pomocnefunkce = require("./pomocne.js")
const { obce_obvody_vsechny_volby } = require("./zobrazeni_map.js");
const { AppError } = require('./chyby.js');

// Rozcestník obcí pro zobrazení výsledků za jednotlivé obce

const obce = express.Router({mergeParams: true})

obce.get('/obce/', (req, res, next) => {

    if(pomocnefunkce.urllomitka('/obce/', req, res) !== 0) {
        return
    }

    let info = pomocnefunkce.nacistJSON(req.params.volby, next)

    pomocnefunkce.overeni(req, res, next, info)

    return res.render(`${cwd()}/společné/volby/tailadmin/obce.html`, {info, zobrazeni:"prehledobci"})
})

obce_obvody_vsechny_volby(router, "/:obec/vitez", "normální")
obce_obvody_vsechny_volby(router, "/:obec/samostatn%C3%A9/", "samostatné")
obce_obvody_vsechny_volby(router, "/:obec/ucast", "účast")

obce_obvody_vsechny_volby(router, '/:obec/:obvod/vitez', "normální")
obce_obvody_vsechny_volby(router, '/:obec/:obvod/ucast', "účast")
obce_obvody_vsechny_volby(router, '/:obec/:obvod/samostatn%C3%A9/', "samostatné")

const legenda = express.Router({mergeParams: true})
legenda.get(["/vysledky_cr.json", "/vysledky_cr2.json"], (req, res, next) => {
    let info = pomocnefunkce.nacistJSON(req.params.volby) // existují volby v seznamu?

    pomocnefunkce.overeni(req, res, next, info)

    let verze
    switch (info["druh"]) {
        case "sněmovní":
        case "krajské":
            verze = "kraje a sněmovna"
            break;
        case "prezidentské":
            if(req.params.kolo == "první kolo") {
                verze = "prezident/první kolo"
            } else if(req.params.kolo == "druhé kolo") {
                verze = "prezident/druhé kolo"
            }
            break;
        default:
            console.log(info["druh"])
            throw new AppError("Neznámý druh voleb.", 500)
    }

    var filtrovanalegenda

    if(req.params.obvod == undefined) {
        if(req.originalUrl.endsWith("vysledky_cr.json")){
            try {
                filtrovanalegenda = execFileSync("python3", [`${cwd()}/../${verze}/legenda.py`, `--volby`, `${req.params.volby}`, `--kodobec`, `${req.params.obec}`])
            }
            catch(error) {
                throw new AppError("Nepodařilo se získat data k legendě.", 500)
            }
        } else {
            try {
                filtrovanalegenda = execFileSync("python3", [`${cwd()}/../${verze}/legenda.py`, `--volby`, `${req.params.volby}`, `--koalice`, `ano`, `--kodobec`, `${req.params.obec}`])
            }
            catch(error) {
                throw new AppError("Nepodařilo se získat data k legendě.", 500)
            }
        }
    } else {
        if(req.originalUrl.endsWith("vysledky_cr2.json")) {
            try{
                filtrovanalegenda = execFileSync("python3", [`${cwd()}/../${verze}/legenda.py`, `--volby`, `${req.params.volby}`, `--kodobec`, `${req.params.obvod}`])
            }
            catch(error) {
                throw new AppError("Nepodařilo se získat data k legendě.", 500)
            }
        } else {
            try {
                filtrovanalegenda = execFileSync("python3", [`${cwd()}/../${verze}/legenda.py`, `--volby`, `${req.params.volby}`, `--koalice`, `ano`, `--kodobec`, `${req.params.obvod}`])
            }
            catch(error) {
                throw new AppError("Nepodařilo se získat data k legendě.", 500)
            }
        }
    }

    return res.send(filtrovanalegenda)
})

const seznam = express.Router({mergeParams: true})

seznam.get("/seznam_obvodu.js", (req, res, next) => {
    let info = pomocnefunkce.nacistJSON(req.params.volby)
    pomocnefunkce.overeni(req, res, next, info)

    let seznam
    try {
        seznam = execFileSync("python3", [`${cwd()}/../obce/seznam_obvodů.py`, `--obec`, `${req.params.obec}`, `--vypsat`, `vše`])
    }
    catch(error) {
        throw new AppError("Nepodařilo se získat seznam obvodů.", 500)
    }

    seznam = JSON.parse(seznam)

    seznam_obvodu = seznam["kód"]

    seznam_nazvu_obvodu = seznam["název"]

    return res.type("text/javascript").render(`${cwd()}/společné/mapy/vykreslení/obvody.ejs`, {seznam_obvodu, seznam_nazvu_obvodu})
})

router.use("/:obec/", pomocnefunkce.prehled)
router.use("/:obec/", legenda)
router.use('/:obec/', seznam)
router.use("/:obec/:obvod/", pomocnefunkce.prehled)
router.use("/:obec/:obvod/", legenda)

obce.use("/obce/", router)

module.exports = obce;