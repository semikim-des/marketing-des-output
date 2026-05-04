#!/usr/bin/env bash
set -euo pipefail

label="com.semikim.marketing-des-output.autopush"
plist="$HOME/Library/LaunchAgents/$label.plist"
uid="$(id -u)"

launchctl bootout "gui/$uid" "$plist" >/dev/null 2>&1 || true
rm -f "$plist"

echo "Uninstalled $label"

