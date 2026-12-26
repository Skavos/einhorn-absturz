#!/bin/sh
# Puts the pictures of tools/look.mjs together: landscape in shots/quer.png, portrait in shots/hoch.png
cd "$(dirname "$0")/../shots" || exit 1
ffmpeg -loglevel error -y -i landscape-1-start.png -i landscape-3.png -i landscape-4.png -i landscape-5-schweif.png -i landscape-7-abend.png -i landscape-8-ende.png -filter_complex "[0]scale=844:-1[a];[1]scale=844:-1[b];[2]scale=844:-1[c];[3]scale=844:-1[d];[4]scale=844:-1[e];[5]scale=844:-1[f];[a][b]hstack[x];[c][d]hstack[y];[e][f]hstack[z];[x][y][z]vstack=3" quer.png
ffmpeg -loglevel error -y -i portrait-1-start.png -i portrait-5-schweif.png -i portrait-7-abend.png -i portrait-8-ende.png -i portrait-9-einhoerner.png -filter_complex "[0]scale=390:-1[a];[1]scale=390:-1[b];[2]scale=390:-1[c];[3]scale=390:-1[d];[4]scale=390:-1[e];[a][b][c][d][e]hstack=5" hoch.png
