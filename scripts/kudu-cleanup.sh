#!/bin/bash
# Kudu Environment Reset Script
# Run this in the Kudu Bash Console (https://<app-name>.scm.azurewebsites.net/DebugConsole)

echo "Starting environment cleanup..."

echo "1. Checking disk space..."
df -h

echo "2. Removing stale zipdeploy, oryx, and SitePackages artifacts..."
rm -rf /home/data/SitePackages
rm -rf /tmp/zipdeploy* /tmp/oryx* /tmp/*extracted*

echo "3. Resetting site restart trigger..."
rm -f /home/site/restartTrigger.txt
touch /home/site/restartTrigger.txt

echo "Cleanup complete. The container will now recycle."
