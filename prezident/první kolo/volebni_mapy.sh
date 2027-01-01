#!/bin/bash

DRUH_VOLEB="PREZIDENT"

# MarkO: program na vytváření volebních map - verze pro 1. kolo prezidentských voleb

#############################
# Ověření existence souborů #
#############################

adresar_instalace="$(dirname "$0")"

Overeni() {
  local sada="$1"
  if [ "$sada" == "" ]; then
    echo "Nezadali jste žádné volby."
    exit
  fi
  local seznam_souboru=("pecoco.csv" "perk.csv" "pet1.csv" "vysledky.xml")
  for i in "${seznam_souboru[@]}"; do
    if ! test -f "$adresar_instalace/../../sada/$sada/$i"; then
      echo "Soubor $i neexistuje. Program nemůže pokračovat."
      exit
    fi
  done
  adresar_voleb="$adresar_instalace/../../public/volby/$sada/první kolo"
  adresar_okrsku="$adresar_instalace/../../okrsky"
  cp "$adresar_instalace/../../sada/$sada/info.json" "$adresar_voleb/info.json"
}

# Přidružené scripty
# URL

source "$adresar_instalace../../společné/urlencode.sh"

# Informace

source "$adresar_instalace/../../společné/info.sh"

# Nápověda

source "$adresar_instalace/nápověda.sh"

#############################
# Hlavní program
#############################

source "$adresar_instalace/../../společné/kraje sněmovna prezident/volebni_mapy/možnosti.sh"

source "$adresar_instalace/../../společné/kraje sněmovna prezident/volebni_mapy/společný základ.sh"