# 1. Purge the node_modules cache from Git tracking (does NOT delete local files)
git rm -r --cached client/node_modules
git rm -r --cached server/node_modules

# 2. Create a clean root .gitignore file to block them forever
New-Item -ItemType File -Path ".gitignore" -Force
Set-Content -Path ".gitignore" -Value "node_modules/`nclient/node_modules/`nserver/node_modules/`n.env`ndist/"

# 3. Commit the clean-up operation
git add .
git commit -m "chore: wipe tracking cache for node_modules and establish root .gitignore rules"

# 4. Push the pristine layout to your profile
git push origin main
