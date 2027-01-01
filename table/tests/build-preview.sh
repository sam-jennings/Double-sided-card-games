#!/bin/sh
# Builds a private preview of the online table: sh table/tests/build-preview.sh OUTPUT_FOLDER (from the repo root).
# A private page can't reach the database, so the preview only has "Try it alone". Links go to the live site.
set -e
D=$1; [ -n "$D" ] || { echo "Say where to build it"; exit 1; }
SITE=https://sam-jennings.github.io/Double-sided-card-games
mkdir -p "$D/assets/fonts" "$D/table"
cp assets/deck.css assets/deck.js "$D/assets/"; cp assets/fonts/*.woff2 "$D/assets/fonts/"
cp table/app.js table/bots.js table/core.js table/games.js table/log.js table/net.js table/table.css "$D/table/"
sed 's#\.\./assets#assets#; s#href="table.css"#href="table/table.css"#; s#src="app.js"#src="table/app.js"#; s#<title>.*</title>#<title>Online table preview</title><meta name="claude:search" content="A card table for a deck of two-sided cards. One person plays every seat to try a game, or plays BLIGHT against the computer: tap cards to turn, play and claim them. Dark felt, ivory cards.">#' table/index.html > "$D/index.html"
sed -i "s#\.\./games.html#$SITE/games.html#g; s#\.\./walkthrough.html#$SITE/walkthrough.html#g; s#\.\./index.html#$SITE/#g; s#^const fromHash = .*#const fromHash = () => PRACTICE;#; s#, button('Back', () => enter(null), 'btn line'))#)#; s#^    button('Leave the table', .*#    null);#" "$D/table/app.js"
node --check "$D/table/app.js"
