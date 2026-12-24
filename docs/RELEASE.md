# Getting it onto phones

**Android:** Actions → Android → Run workflow. It builds the APK, plays the first page on an emulator without internet permission, and makes a release with `step-step-hik.apk`.

**iPhone:** the project is in `ios/` and the workflow is ready, but this repository needs three secrets first, the same as in `majidkabir/hik` (`docs/RELEASE.md` there says where they are): `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, and the variable `APPLE_TEAM_ID` as a secret. Then make the app in App Store Connect with the bundle id `com.majidkabir.stepstephik` and run TestFlight.

The version is the one in `package.json`. The build number is the number of the run.
