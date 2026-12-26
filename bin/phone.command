#!/bin/sh
# For a double click in the Finder on a Mac.
PATH="$PATH:/usr/local/bin:/opt/homebrew/bin" exec sh "$(dirname "$0")/phone.sh" "$@"
