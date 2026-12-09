#!/bin/sh
# Rebuilds ../index.html from these parts.
cd "$(dirname "$0")"
{ cat head.html body.html core.js ui.js pages.js pages2.js app.js; printf '</script>\n</body>\n</html>\n'; } > ../index.html
echo "Built ../index.html"
