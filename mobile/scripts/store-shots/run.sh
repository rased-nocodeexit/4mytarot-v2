#!/bin/sh
# All store screenshot sets: raw captures (capture.cjs) and composition (compose.cjs).
#   sh scripts/store-shots/run.sh            (from mobile/; PLATFORMS="iphone" LANGS="en de" to narrow)
# Needs the local stack of docs/app/store/screenshots.md (local MongoDB with npm run seed:store,
# next dev, the CORS proxy and the web preview on :8082).
set -e
cd "$(dirname "$0")/../.."
RAW=${RAW:-../.data/store-raw}
for platform in ${PLATFORMS:-iphone ipad android}; do
  for lang in ${LANGS:-en de es fr it tr}; do
    node scripts/store-shots/capture.cjs --platform "$platform" --lang "$lang" --out "$RAW/$platform/$lang"
    node scripts/store-shots/compose.cjs --platform "$platform" --lang "$lang" --raw "$RAW/$platform/$lang" --out "store/screenshots/$platform/$lang"
  done
done
