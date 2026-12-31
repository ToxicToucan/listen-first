#!/bin/bash
# Checks a built app before it goes anywhere: bash scripts/check-app.sh "Alter Vox.app"
set -e
inside=$1
# It has to carry its own code, or it can't start offline.
test -s "$inside/main.jsbundle"
read_plist() { /usr/libexec/PlistBuddy -c "Print :$1" "$2/Info.plist"; }
# Without its reason, iOS closes the app the moment it asks for one of these.
for reason in Camera PhotoLibrary LocalNetwork; do read_plist "NS${reason}UsageDescription" "$inside"; done
read_plist UIBackgroundModes "$inside" | grep -q audio
# Alter Vox in the share sheet of other apps. iOS refuses an extension with another version.
share="$inside/PlugIns/ShareSheet.appex"
test -s "$share/ShareSheet"
for key in CFBundleShortVersionString CFBundleVersion; do
  test "$(read_plist $key "$share")" = "$(read_plist $key "$inside")"
done
# The voice Pokka comes as a framework, and the app doesn't even open without it.
test -s "$inside/Frameworks/Pokka.framework/Pokka"
echo "id $(read_plist CFBundleIdentifier "$inside"), needs iOS $(read_plist MinimumOSVersion "$inside")"
