# vybrání shp souboru podle data voleb
# z json souboru se vytáhne rok voleb
# zjistí se, zda existuje v "databázi" zdroj odpovídající příslušnému roku
# pokud hledání selže, vybere se zdroj z předcházejícího roku
# pokud opět selže, vybere se nejstarší dostupný zdroj

import argparse
import json
import re

parser = argparse.ArgumentParser()
parser.add_argument("--volby", action="store", dest="volby", required=True)
argumenty = parser.parse_args()

info = open(f"../sada/{argumenty.volby}/info.json", "r")
databaze = open("../public/shp.json")

jsonreadinfo = json.load(info)
datum = jsonreadinfo["datum"]
rok = re.findall(r"\d{4}", datum)[0]

navrat = {}

jsonreaddatabaze = json.load(databaze)
for polozka in jsonreaddatabaze:
    if polozka["rok"] == rok:
        navrat["rok"] = polozka["rok"]
        navrat["url"] = polozka["url"]
    if not "url" in navrat and int(polozka["rok"]) + 1 == rok:
        navrat["rok"] = polozka["rok"]
        navrat["url"] = polozka["url"]
    else:
        roky = [x["rok"] for x in jsonreaddatabaze]
        if polozka["rok"] == min(roky):
            navrat["rok"] = polozka["rok"]
            navrat["url"] = polozka["url"]

print(json.dumps(navrat))