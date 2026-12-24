#!/bin/sh
# Makes assets/oos3d.js from gallery.js and blocks.js. Needs Node. OGL (ogl@0.0.116, public domain) is the only library.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); cp *.js "$T"; (cd "$T" && npm init -y >/dev/null && npm i --silent ogl@0.0.116 esbuild)
"$T/node_modules/.bin/esbuild" "$T/index.js" --bundle --minify --format=iife --global-name=OOS3D --target=es2019 --outfile=../../assets/oos3d.js; rm -rf "$T"
