import os
import sys
import json
import pandas as pd
import argparse

sys.stdout.reconfigure(encoding='utf-8')

# seznam samosprávných obvodů, nikoliv všech obvodů

parser = argparse.ArgumentParser()
parser.add_argument('--obec', action="store", dest='obec', required=True)
parser.add_argument('--vypsat', action="store", dest='vypsat', required=False, default="kód")
argumenty = parser.parse_args()
obec = argumenty.obec
vypsat = argumenty.vypsat

obce = pd.read_csv(f"{os.path.dirname(os.path.realpath(__file__))}/../společné/kvcoco.csv", delimiter=";", encoding="cp1250")
obvody_df = obce[(obce["NADRZASTUP"] == int(obec)) & (obce["KODZASTUP"] != obce["NADRZASTUP"])]

if vypsat == "kód":
    print(obvody_df["KODZASTUP"].to_list())
if vypsat == "název":
    print(obvody_df["NAZEVZAST"].to_list())
elif vypsat == "vše":
    vystup = {}
    vystup["kód"] = obvody_df["KODZASTUP"].to_list()
    vystup["název"] = obvody_df["NAZEVZAST"].to_list()
    print(json.dumps(vystup))