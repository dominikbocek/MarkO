import os
import re
import glob
import argparse

# zpracování argumentů
parser = argparse.ArgumentParser()
parser.add_argument("--slozka", action="store", dest="slozka", required=False)
argumenty = parser.parse_args()
slozka = argumenty.slozka

if(slozka != None):
    soubory = glob.glob(f"{slozka}\\*.csv")
else:
    soubory = glob.glob("*.csv")

cisla = set()
for soubor in soubory:
    hledani = re.search(r"\d", os.path.basename(soubor)).group()
    cisla.add(hledani)

print("cisla = " + str(list(cisla)) + "\ncisla = cisla.map(Number)\ncisla.sort(function(a, b) {return a - b;});")