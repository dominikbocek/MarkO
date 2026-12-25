// MarkO: webová verze



const express = require('express');
const router = express.Router();
const { chdir, cwd } = require('node:process');
const fs = require('fs');
const { exec, execSync } = require('child_process');
const multer = require("multer")
const chyby = require("./chyby.js")
const volby = require("./mapy-a-volby.js")
const pomocnefunkce = require("./pomocne.js")

const adresarNastaveni = `${cwd()}/centrum stahování/nastavení`
const adresar_sad = `${cwd()}/../sada`
const souboryNastaveni = [{sekce: "datove_sady", soubor: "sady.json"}, {sekce: "okrskove_mapy", soubor: "mapy.json"}, {sekce: "vrstvy", soubor: "vrstvy.json"}]

router.get('/vypsat-volby', (req, res, next) => {
    let nastaveni
    if(!fs.existsSync(`${adresarNastaveni}/sady.json`)) {
        nastaveni = JSON.parse(`{"data-na-vyzadani": "Jean Yioudalini", "smazat-po-pouziti": "Jean Yioudalini"}`)
    } else {
        nastaveni = JSON.parse(fs.readFileSync(`${adresarNastaveni}/sady.json`))
    }

    if(nastaveni["data-na-vyzadani"] == false) {
        exec(`python3 "${cwd()}/../společné/zobrazit_volby.py"`, (error, stdout, stderr) => {
            if (error) {
                chyby.chyba(error)
                throw new chyby.AppError("chyba seznamu voleb", 500)
            }
            if (stderr) {
                chyby.chyba(stderr)
                throw new chyby.AppError("chyba seznamu voleb", 500)
            }

            res.render(`${cwd()}/webMarkO/prvnifaze.ejs`, {seznamvoleb: stdout, nastaveni})
        });
    } else {
        let seznamvoleb = "{}"
        res.render(`${cwd()}/webMarkO/prvnifaze.ejs`, {seznamvoleb, nastaveni})
    }
});

router.get('/centrum-stahovani/', (req, res, next) => {
    let nastaveni = function() {if(req.query.sekce !== undefined) {
        let filter = souboryNastaveni.filter(function(element) {
        return element["sekce"] == req.query.sekce
    })[0]

        if(filter !== undefined) {
            return JSON.parse(fs.readFileSync(`${adresarNastaveni}/${filter["soubor"]}`))
        } else {return undefined}
    }}

    souboryNastaveni.forEach(element => {
        if(!fs.existsSync(adresarNastaveni)) {
            fs.mkdirSync(adresarNastaveni)
        }
        if(!fs.existsSync(`${adresarNastaveni}/${element["soubor"]}`)) {
            fs.writeFileSync(`${adresarNastaveni}/${element["soubor"]}`, `{"data-na-vyzadani": "Jean Yioudalini", "smazat-po-pouziti": "Jean Yioudalini"}`)
        }
    });

    res.render(`${cwd()}/centrum stahování/index.html`, {nastaveni: nastaveni(), sekce: req.query.sekce})
})

router.post('/nastaveni', (req, res, next) => {
    function nastaveniStahovani(soubor) {
        let podle_potreby
        let smazat

        if(req.body["podle-potreby"] == undefined) {
            podle_potreby = false
        } else {
            podle_potreby = true
        }

        if(req.body["smazat"] == undefined) {
            smazat = false
        } else {
            smazat = true
        }

        // u nastavení vrstev je klíč smazat-po-pouziti nadbytečný

        fs.writeFileSync(soubor, `{"data-na-vyzadani": ${podle_potreby}, "smazat-po-pouziti": ${smazat}}`)
        res.redirect(req.headers.referer)
    }

    polozka = souboryNastaveni.filter(function(element) {
        return element["sekce"] == req.query.nastaveni
    })

    if(polozka.length == 1) {
        nastaveniStahovani(`${adresarNastaveni}/${polozka[0]["soubor"]}`)
    } else {
        throw new chyby.AppError("Neznámé nastavení.", 500)
    }
})

router.post('/github', (req, res, next) => {
    
    if(!fs.existsSync(adresar_sad)) {
        fs.mkdirSync(adresar_sad)
    }

    async function zjistit_soubory_ke_stazeni(slozka) {
        const github_api_json = await fetch(`https://api.github.com/repos/dominikbocek/marko_sada/contents/${slozka}`)
        if (!github_api_json.ok) {
            throw new Error(github_api_json.status);
        }

        const soubory = await github_api_json.json()

        if(!fs.existsSync(`${cwd()}/../sada/${slozka}`)) {
            fs.mkdirSync(`${cwd()}/../sada/${slozka}`)
        }

        for (let klic of soubory) {
            let lokalnicesta = `${cwd()}/../sada/${slozka}/${klic["name"]}`
            if (fs.existsSync(lokalnicesta)) {
                // zjistit, zda soubor již existuje; pokud ano, spočítat SHA a porovnat s GitHubem; pokud se nebudou shodovat, stáhnout požadovaný soubor
            if(pomocnefunkce.calculateGitBlobSHA1(lokalnicesta) !== klic["sha"]) {
                await pomocnefunkce.stahnout(klic["download_url"], `${cwd()}/../sada/${slozka}/${klic["name"]}`, res, klic["size"])
                }
            } else {
                await pomocnefunkce.stahnout(klic["download_url"], `${cwd()}/../sada/${slozka}/${klic["name"]}`, res, klic["size"])
            }
        }
    }

    (async () => {
        let volby = req.body.volby
        for (let polozka of volby) {
            try {await zjistit_soubory_ke_stazeni(polozka)}
            catch(error) {
                console.log("Vyskytla se chyba: ", error)
                res.setHeader("Content-type", "text/event-stream")
                return res.write("event: chyba\ndata: {\"hlášení\": \"Během stahování došlo k chybě: " + error + "\"}\n\n")
            }
        }

        if (!res.headersSent) {res.setHeader("Content-Type", "text/event-stream")}
        res.write("event: konec\ndata: {\"hlášení\": \"Proces stahování byl dokončen.\"}\n\n") // v případě chyby už klient tuto zprávu nepřijme, protože SSE ukončí spojení
    })()
})

router.post('/shp', (req, res, next) => {
    (async () => {
        let mapy = req.body.mapy
        let seznam_map = JSON.parse(fs.readFileSync(`${cwd()}/shp.json`))
        for (let mapa of mapy) {
            try{
                await pomocnefunkce.stahnout(seznam_map.filter(function(element) {return element["rok"] == mapa})[0]["url"], `${cwd()}/../okrsky/volební/${mapa}/${mapa}.zip`, res)
            }
            catch(error) {
                console.log("Vyskytla se chyba:", error)
                res.setHeader("Content-type", "text/event-stream")
                res.write("event: chyba\ndata: {\"hlášení\": \"Během stahování došlo k chybě: " + error + "\"}\n\n")
            }
        }

        if (!res.headersSent) {res.setHeader("Content-Type", "text/event-stream")}
        res.write("event: konec\ndata: {\"hlášení\": \"Proces stahování byl dokončen.\"}\n\n") // v případě chyby už klient tuto zprávu nepřijme, protože SSE ukončí spojení
    })()
})

router.post('/vrstvy', (req, res, next) => {
    (async () => {
        let vrstvy = req.body.vrstvy
        let zdroj = JSON.parse(fs.readFileSync(`${cwd()}/společné/mapy/vrstvy/vrstvy.json`))
        for (let vrstva of vrstvy) {
            let udaje = zdroj.filter(function(element) {return element["název"] == vrstva})[0]
            try{
                await pomocnefunkce.stahnout(udaje["puvodniurl"], `${cwd()}/${udaje["url"]}`, res)
            }
            catch(error) {
                console.log("Vyskytla se chyba:", error)
                res.setHeader("Content-type", "text/event-stream")
                res.write("event: chyba\ndata: {\"hlášení\": \"Během stahování došlo k chybě: " + error + "\"}\n\n")  
            }
        }

        if (!res.headersSent) {res.setHeader("Content-Type", "text/event-stream")}
        res.write("event: konec\ndata: {\"hlášení\": \"Proces stahování byl dokončen.\"}\n\n") // v případě chyby už klient tuto zprávu nepřijme, protože SSE ukončí spojení
    })()
})

/////////////////////////////////////
// SEKCE ZRACOVÁNÍ VÝSLEDKŮ VOLEB //
///////////////////////////////////

function vyberverzi(info) {
    let verzeprogramu
    switch (info["druh"]) {
        case "krajské":
        case "sněmovní":
            verzeprogramu = "kraje a sněmovna"
            break;
        case "prezidentské":
            verzeprogramu = "prezident"
            break;
        case "komunální":
            verzeprogramu = "obce"
            break;
        default:
            throw new chyby.AppError("Neznámý druh voleb.", 500)
    }

    return verzeprogramu
}

// lockfile: https://stackoverflow.com/a/185473

router.post('/okrskove-mapy', (req, res, next) => {
    // ověření řádného dokončení nefunguje
    let volby = req.body.volby;
    let kolo = req.body.kolo //pouze pro prezidentské volby
    let obec = req.body.obec // pouze pro komunální volby

    const info = pomocnefunkce.nacistJSON(volby)

    if((info["druh"] == "prezidentské" && kolo == undefined) || (info["druh"] == "komunální" && obec == undefined)) {
        return res.render(`${cwd()}/webMarkO/komunal_a_prezident.ejs`, {info, volby})
    }

    let verzeprogramu = vyberverzi(info)

    if(info["druh"] == "komunální") {
        if(fs.existsSync(`${cwd()}/volby/${volby}/obce/${obec}/volebni_okrsky-topo.json`)) {
            let zprava = `Mapa okrskových vítězů pro tyto volby už existuje. Pro zobrazení klikněte <a href="/volby/${volby}/obce/${obec}/vitez" target="_blank">sem</a>.`
            return res.render(`${cwd()}/webMarko/druhafaze.ejs`, {volby, info, zprava, obec, jizexistuje: true})
        }

        let command = `cd "${cwd()}/../obce/" && bash ./volebni_mapy.sh -n "${volby}" "" ${obec}`

        return exec(command, (error, stdout, stderr) => {
            if(error) {
                chyby.chyba(`${error}\n${command}`)
                return res.status(500).send(error)
            }
            if(stderr) {
                chyby.chyba(`${stderr}\n${command}`)
                return res.status(500).send(stderr)
            }

            let nastaveniSady = JSON.parse(fs.readFileSync(`${adresarNastaveni}/sady.json`))
            let nastaveniMapy = JSON.parse(fs.readFileSync(`${adresarNastaveni}/mapy.json`))

            if(nastaveniSady["smazat-po-pouziti"]) {
                fs.rmdirSync(`${cwd()}/../sada/${req.body.volby}`)
            }

            /*if(nastaveniMapy["smazat-po-pouziti"]) {
                fs.rmdirSync(`${cwd()}/../okrsky/`) // sem přijde proměnná obsahující mapu přiřazenou k zadaným volbám
            }*/

            let zprava = `<span>Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="/volby/${volby}/obce/${obec}/vitez" target="_blank">sem</a>.</span>`
            res.render(`${cwd()}/webMarko/druhafaze.ejs`, {volby, zprava, info, obec})
        })
    }

    let prezident //pouze pro prezidentské volby
    if (kolo == "1") {prezident = "první kolo"} else if (kolo == "2") {prezident = "druhé kolo"} else {prezident = ""}

    if(fs.existsSync(`${cwd()}/volby/${volby}/${prezident}/volebni_okrsky-simple-topo.json`)) {
        let zprava = `Mapa okrskových vítězů pro tyto volby už existuje. Pro zobrazení klikněte <a href="/volby/${volby}/${prezident}/" target="_blank">sem</a>.`
        return res.render(`${cwd()}/webMarko/druhafaze.ejs`, {volby, zprava, info, kolo, jizexistuje: true})
    }

    let command = `cd "${cwd()}/../${verzeprogramu}/${prezident}" && bash ./volebni_mapy.sh -n "${volby}"`
        
    return exec(command, (error, stdout, stderr) => {
        if (error) {
            chyby.chyba(`${error}\n${command}`)
            return res.status(500).send("chyba při vytváření mapy")
            //(function() {throw new chyby.AppError("Nepodařilo se vytvořit mapu", 500)})() shodí to celý program
        }
        if (stderr) {
            chyby.chyba(`${stderr}\n${command}`)
            return res.status(500).send("chyba při vytváření mapy")
            //(function() {throw new chyby.AppError("Nepodařilo se vytvořit mapu", 500)})()
        }

        console.log(`test: ${stdout} test`)

        let zprava = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/${prezident}/vitez" target="_blank">sem</a>.`
        res.render(`${cwd()}/webMarko/druhafaze.ejs`, {volby, zprava, info, kolo});
    });
});

const storage = multer.diskStorage({destination: `${cwd()}/společné/mapy/vrstvy`, filename: (req, file, cb) => {
      cb(null, `${Buffer.from(file.originalname, 'latin1').toString('utf8')}`);
    }})

router.post("/nahrat", multer({storage}).single('soubor'), (req, res, next) => {
    let vrstvy = JSON.parse(fs.readFileSync(`${cwd()}/společné/mapy/vrstvy/vrstvy.json`))

    let nova_vrstva = {}
    nova_vrstva["název"] = req.body.nazev
    nova_vrstva["volby"] = req.body.volby
    nova_vrstva["oblast"] = req.body.oblast
    nova_vrstva["selector"] = req.body.nazev
    nova_vrstva["url"] = `/společné/mapy/vrstvy/${Buffer.from(req.file.originalname, 'latin1').toString('utf8')}`
    nova_vrstva["puvodniurl"] = req.body.url

    vrstvy.push(nova_vrstva)

    fs.writeFileSync(`${cwd()}/společné/mapy/vrstvy/vrstvy.json`, JSON.stringify(vrstvy))

    res.redirect(req.headers.referer)
})

router.post('/kandidujici-subjekty', (req, res, next) => {
    let volby = req.body.volby;
    let seznam = req.body.seznam //???
    let vytvorit = req.body.vytvorit
    let druh_map = req.body.druh_map
    let kolo = req.body.kolo
    let obec = req.body.obec
    let prezident = "."

    const info = pomocnefunkce.nacistJSON(volby)

    let verzeprogramu = vyberverzi(info)

    let command

    if(info["druh"] == "komunální") {
        if(druh_map == "vítězné") {
            command = `cd "${cwd()}/../${verzeprogramu}/${prezident}" && bash ./volebni_mapy.sh -s "${volby}" ${obec} "základ+koalice" ano`
        } else if(druh_map == "samostatné") {
            command = `cd "${cwd()}/../${verzeprogramu}/${prezident}" && bash ./volebni_mapy.sh -s "${volby}" ${obec} "všechno" ano`
        }

        return exec(command, (error, stdout, stderr) => {
            if (error) {
                chyby.chyba(`${error}\n${command}`)
                return res.status(500).send(error)
            }
            if (stderr) {
                chyby.chyba(`${stderr}\n${command}`)
                return res.status(500).send(stderr)
            }
            res.render(`${cwd()}/webMarko/tretifaze.ejs`, {volby, subjekty: `${stdout}`, info, kolo, obec, vytvorit, druh_map});
        })
    }

    if (kolo == "1") {prezident = "první kolo"} else if (kolo == "2") {prezident = "druhé kolo"}
    if(druh_map == "vítězné") {
        command = `cd "${cwd()}/../${verzeprogramu}/${prezident}" && bash ./volebni_mapy.sh -s "${volby}" "základ+koalice" ano`
    } else if(druh_map == "samostatné") {
        command = `cd "${cwd()}/../${verzeprogramu}/${prezident}" && bash ./volebni_mapy.sh -s "${volby}" "všechno" ano`
    }

    exec(command, (error, stdout, stderr) => {
        if (error) {
            chyby.chyba(`${error}\n${command}`)
            return res.status(500).send(error)
        }
        if (stderr) {
            chyby.chyba(`${stderr}\n${command}`)
            return res.status(500).send(stderr)
        }

        res.render(`${cwd()}/webMarko/tretifaze.ejs`, {volby, subjekty: `${stdout}`, kolo, info, vytvorit, druh_map});
    });
});

router.post('/samostatne-mapy', (req, res, next) => {
    let volby = req.body.volby;
    let cisla = req.body.cisla
    let kolo = req.body.kolo
    let obec = req.body.obec
    let prezident = "."

    const info = pomocnefunkce.nacistJSON(volby)

    let command

    switch (info["druh"]) {
        case "prezidentské":
            if (kolo == "1") {prezident = "první kolo"} else if (kolo == "2") {prezident = "druhé kolo"}
            // opatření pro druhé kolo, protože verze programu je osekaná až na kost
            command = `cd "${cwd()}/../prezident/${prezident}" && bash ./samostatne.sh -n "${volby}"`
            break;
        case "sněmovní":
            command = `cd "${cwd()}/../kraje a sněmovna/" && bash ./samostatne.sh -n "${volby}"`
            break;
        case "komunální":
            command = `cd "${cwd()}/../obce/" && bash ./samostatne.sh -n "${volby}" "${cisla}" "${obec}"`
            break;
        default:
            throw new chyby.AppError("Neznámý druh voleb.", 500)
    }

    return exec(command, (error, stdout, stderr) => {
        if (error) {
            chyby.chyba(`${error}\n${command}`)
            return res.status(500).send(error)
        }
        if (stderr) {
            chyby.chyba(`${stderr}\n${command}`)
            return res.status(500).send(stderr)
        }
        res.send(`Vytvoření map dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/${prezident}/samostatné/" target="_blank">sem</a>.`);
    });
});

router.post('/koalice', (req, res, next) => {
    let cisla = req.body.cisla
    let druh_map = req.body.druh_map
    let volby = req.body.volby
    let nazev_koalice = req.body.nazev_koalice
    let zkratka_koalice = req.body.zkratka_koalice
    let obec = req.body.obec

    const info = pomocnefunkce.nacistJSON(volby)

    let command
    let odpoved

    switch (info["druh"]) {
        case "sněmovní":
        case "krajské":
            if(druh_map == "vítězné") {
                command = `cd "${cwd()}/../kraje a sněmovna/" && bash ./volebni_mapy.sh -k "${volby}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
                odpoved = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/vitez?koalice" target="_blank">sem</a>.`
            } else if (druh_map == "samostatné") {
                command = `cd "${cwd()}/../kraje a sněmovna/" && bash ./volebni_mapy.sh -koalice-samostatne "${volby}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
                odpoved = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/samostatné/" target="_blank">sem</a>.`
            }
            break;
        case "prezidentské":
            if(druh_map == "vítězné") {
                command = `cd "${cwd()}/../prezident/první kolo" && bash ./volebni_mapy.sh -k "${volby}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
            } else if(druh_map == "samostatné") {
                command = `cd "${cwd()}/../prezident/první kolo" && bash ./volebni_mapy.sh -koalice-samostatne "${volby}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
                odpoved = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/první kolo/samostatné/" target="_blank">sem</a>.`
            }
            break;
        case "komunální": // u odkazů neexistuje podpora pro samosprávné obvody
            if(druh_map == "vítězné") {
                command = `cd "${cwd()}/../obce/" && bash ./volebni_mapy.sh -k "${volby}" "${obec}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
                odpoved = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/obce/${obec}/vitez?koalice" target="_blank">sem</a>.`
            } else if(druh_map == "samostatné") {
                command = `cd "${cwd()}/../obce/" && bash ./volebni_mapy.sh -koalice-samostatne "${volby}" "${obec}" "${cisla}" "${nazev_koalice}" "${zkratka_koalice}"`
                odpoved = `Vytvoření mapy dokončeno. Pro zobrazení klikněte <a href="volby/${volby}/obce/${obec}/samostatné" target="_blank">sem</a>.`
            }
            break;
        default:
            throw new chyby.AppError("Neznámý druh voleb.", 500)
    }

    exec(command, (error, stdout, stderr) => {
        if (error) {
            chyby.chyba(`${error}\n${command}`)
            return res.status(500).send(error)
        }
        if (stderr) {
            chyby.chyba(`${stderr}\n${command}`)
            return res.status(500).send(stderr)
        }
        res.send(odpoved);
    });
});

router.get("/volby", (req, res, next) => {
    let command = `python3 "${cwd()}/zobrazit_zpracované_volby.py"`
    var seznam = execSync(`python3 "${cwd()}/zobrazit_zpracované_volby.py"`, (error, stdout, stderr) => {
            if (error) {
                chyby.chyba(`${error}\n${command}`)
                return res.status(500).send(error)
            }
            if (stderr) {
                chyby.chyba(`${stderr}\n${command}`)
                return res.status(500).send(stderr)
            }
        })

    command = `python3 "${cwd()}/zobrazit_zpracované_volby.py" --cesta ano`
    var cesty = execSync(`python3 "${cwd()}/zobrazit_zpracované_volby.py" --cesta ano`, (error, stdout, stderr) => {
        if (error) {
            chyby.chyba(`${error}\n${command}`)
            return res.status(500).send(error)
        }
        if (stderr) {
            chyby.chyba(`${stderr}\n${command}`)
            return res.status(500).send(stderr)
        }
    })

    seznam = eval(seznam.toString())
    cesty = eval(cesty.toString())

    res.render(`${cwd()}/společné/volby/tailadmin/seznam.html`, {seznam:seznam, cesty:cesty});
})

router.use("/volby", volby)

module.exports = router;