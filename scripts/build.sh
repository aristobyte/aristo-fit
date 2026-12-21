#!/bin/sh
. "$(dirname "$0")/common.sh"
mobile "Building a standalone app"
mkdir -p dist

if [ "$DEVICE" = ios ]; then
  step "Building a signed preview IPA locally with EAS"
  eas build --local --platform "$DEVICE" --profile preview --output "$PWD/dist/aristo-fit.ipa"
  success "IPA ready at $PWD/dist/aristo-fit.ipa"
  exit 0
fi

export NODE_ENV=production
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}"
if [ ! -f "$ANDROID_HOME/platforms/android-36/android.jar" ]; then
  fail "Android SDK Platform 36 is missing. Check ANDROID_HOME and Android Studio → SDK Manager."
fi

expo prebuild --platform "$DEVICE" --no-install
./android/gradlew -p android :app:assembleRelease --max-workers=4 --console=plain \
  "-Dorg.gradle.jvmargs=-Xmx3072m -XX:MaxMetaspaceSize=1024m"

apk=android/app/build/outputs/apk/release/app-release.apk
"$ANDROID_HOME/build-tools/36.0.0/apksigner" verify "$apk"
cp "$apk" dist/aristo-fit.apk
success "Standalone APK ready at $PWD/dist/aristo-fit.apk"
