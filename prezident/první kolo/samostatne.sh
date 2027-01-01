#!/bin/bash

############
# Nápověda #
############

adresar_instalace="$(dirname "$0")"

# Ověření
Overeni() {
   local volby="$1"
   if [ "$volby" == "" ]; then
      echo "Nezadali jste žádné volby."
      exit
   fi
   adresar_voleb="$adresar_instalace/../../public/volby/$volby/první kolo"
}

# Přidružené scripty
# URL

source "$adresar_instalace/../../společné/urlencode.sh"

# Informace

source "$adresar_instalace/../../společné/info.sh"

# Nápověda

source "$adresar_instalace/nápověda.sh"

############################################################
# Hlavní program                                           #
############################################################

source "$adresar_instalace/../../společné/kraje sněmovna prezident/samostatne/společný základ.sh"