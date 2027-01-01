#!/bin/bash

adresar_instalace="$(dirname "$0")"

# Ověření
Overeni() {
   local volby="$1"
   if [ "$volby" == "" ]; then
      echo "Nezadali jste žádné volby."
      exit 1
   fi
   adresar_voleb="$(realpath "$adresar_instalace/../public/volby/$volby")"
}

# Přidružené scripty
# URL

source "$adresar_instalace/../společné/urlencode.sh"

# Informace

source "$adresar_instalace/../společné/info.sh"

# Pomocné funkce

source "$adresar_instalace/pomocne.sh"

# Nápověda

source "$adresar_instalace/nápověda.sh"

############################################################
# Hlavní program                                           #
############################################################

source "$adresar_instalace/../společné/kraje sněmovna prezident/samostatne/společný základ.sh"