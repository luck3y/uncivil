#!/bin/sh
# Plays the game in the browser on this computer.
if ! command -v node >/dev/null 2>&1; then
  echo "The game needs Node.js. Get it at https://nodejs.org and start this again."
  exit 1
fi
exec node "$(dirname "$0")/launch.mjs" "$@"
