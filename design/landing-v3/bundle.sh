cd "$(dirname "$0")"; rm -rf dist
../../node_modules/.bin/rolldown app.js -d dist -f esm --minify 2>&1 | grep -vE 'setV|valueFor'; sed -i '' 's#"x-#"./x-#g' dist/*.js 2>/dev/null; for f in dist/*.js; do echo $f $(gzip -9c $f | wc -c); done
