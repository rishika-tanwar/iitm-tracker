#!/bin/sh
# Rebuilds ../index.html from these parts.
cd "$(dirname "$0")"
# data/ and hooks/ are ES modules; everything shares one script here, so drop their import lines and export keywords.
modules() { sed -e '/^import /d' -e 's/^export //' "$@"; }
{ cat head.html body.html core.js ui.js; modules data/iitmSprintSeed.js hooks/planCatchUps.js hooks/useSprintTracker.js
  cat pages.js pages2.js sprint.js dayplan.js app.js; printf '</script>\n</body>\n</html>\n'; } > ../index.html
echo "Built ../index.html"
