import os
import json

os.chdir("../sada")
seznam = os.listdir(".")
seznam = sorted(seznam)
volby = []
for adresar in seznam:
    if os.path.exists(f"{os.getcwd()}/{adresar}/info.json"):
        volby.append(adresar)
print(json.dumps(volby))