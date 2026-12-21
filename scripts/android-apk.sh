#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
export NODE_ENV=production
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}"
if [ ! -f "$ANDROID_HOME/platforms/android-36/android.jar" ]; then
  echo "Android SDK Platform 36 is missing. Check ANDROID_HOME and Android Studio → SDK Manager." >&2
  exit 1
fi

./node_modules/.bin/expo prebuild --platform android --no-install
./android/gradlew -p android :app:assembleRelease --max-workers=4 --console=plain \
  "-Dorg.gradle.jvmargs=-Xmx3072m -XX:MaxMetaspaceSize=1024m"

apk=android/app/build/outputs/apk/release/app-release.apk
"$ANDROID_HOME/build-tools/36.0.0/apksigner" verify "$apk"
mkdir -p dist
cp "$apk" dist/aristo-fit.apk
echo "Standalone APK ready at $PWD/dist/aristo-fit.apk"
