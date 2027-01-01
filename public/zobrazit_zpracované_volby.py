import os
import sys
import json

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')
path = "volby"
seznam = []
filtr_slozek = [f for f in sorted(os.listdir(path)) if os.path.isdir(os.path.join(path, f))]
for d in filtr_slozek:
    if(os.path.isfile(f"{path}/{d}/první kolo/statistics.csv")):
        polozka = {}
        polozka["název"] = f"{d} (první kolo)"
        polozka["cesta"] = f"{d}/první kolo"
        seznam.append(polozka)
    if(os.path.isfile(f"{path}/{d}/druhé kolo/statistics.csv")):
        polozka = {}
        polozka["název"] = f"{d} (druhé kolo)"
        polozka["cesta"] = f"{d}/druhé kolo"
        seznam.append(polozka)
    if(os.path.isfile(f"{path}/{d}/statistics.csv")):
        polozka = {}
        polozka["název"] = d
        polozka["cesta"] = d
        seznam.append(polozka)
    if(os.path.isfile(f"{path}/{d}/kvrzcoco.ndjson")):
        polozka = {}
        polozka["název"] = d
        polozka["cesta"] = d
        seznam.append(polozka)

print(json.dumps(seznam))