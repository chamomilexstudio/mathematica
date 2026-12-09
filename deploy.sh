#!/bin/sh
# Publish the last pushed commit to chamomile.studio/mathematica/.
# Same pattern as the other sites; only SITE differs.
set -e
SERVER="opera-vps"                                # SSH key login (see ~/.ssh/config)
SITE="/var/www/chamomile.studio/mathematica"

cd "$(dirname "$0")"
# Only publish what is committed and pushed, so GitHub and the live site always match.
if [ -n "$(git status --porcelain)" ]; then echo "Commit your changes first."; exit 1; fi
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then echo "Run git push (or git pull) first."; exit 1; fi
python3 tools/build_atlas.py --check
rm -rf /tmp/mathematica-release && mkdir /tmp/mathematica-release
git archive HEAD | tar -x -C /tmp/mathematica-release
ssh "$SERVER" "mkdir -p '$SITE'"
rsync -av --delete --exclude='*.md' --exclude='*.sh' --exclude='tests/' --exclude='tools/' \
  --exclude='test-workshop.js' --exclude='.git*' /tmp/mathematica-release/ "$SERVER":"$SITE"/
echo "Done. Check https://chamomile.studio/mathematica/"
