#!/bin/bash

# Nápověda

adresar_instalace="$(dirname "$0")"

source "$adresar_instalace/nápověda.sh"

#############################
# Ověření existence souborů #
#############################

Overeni() {
   local sada="$1"
   if [ "$sada" == "" ]; then
      echo "Nezadali jste žádné volby."
      exit 1
   fi
   eval local seznam_souboru=$(python3 "$adresar_instalace/soubory.py" --volby "$sada")
   for i in "${seznam_souboru[@]}"; do
      if ! test -f "$adresar_instalace/../sada/$sada/$i"; then
         echo "Soubor $i neexistuje. Program nemůže pokračovat."
         exit 1
      fi
   done
   adresar_voleb="$adresar_instalace/../public/volby/$sada"
   adresar_okrsku="$adresar_instalace/../okrsky"
}

# Přidružené scripty
# URL

source "$adresar_instalace/../společné/urlencode.sh"

# Informace

source "$adresar_instalace/../společné/info.sh"

# Pomocné funkce

source "$adresar_instalace/pomocne.sh"

############################################################
# Hlavní program                                           #
############################################################

source "$adresar_instalace/../společné/kraje sněmovna prezident/volebni_mapy/možnosti.sh"

source "$adresar_instalace)/../společné/kraje sněmovna prezident/volebni_mapy/společný základ.sh"