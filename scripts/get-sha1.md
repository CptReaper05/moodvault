# How to Get SHA-1 Fingerprint for Android APK

## Method 1: From EAS Build (Recommended)

1. Go to: https://expo.dev/accounts/ishanaditya368/projects/moodvault/builds
2. Find your completed Android build
3. Click on the build to see details
4. Look for "Keystore" or "Signing" section
5. Copy the SHA-1 fingerprint

## Method 2: From EAS CLI

```bash
eas credentials
```

Then select your Android app and view credentials. The SHA-1 will be shown there.

## Method 3: If You Have the Keystore

If EAS generated a keystore for you, you can download it and check:

```bash
# Download keystore from EAS (if available)
eas credentials

# Then check SHA-1
keytool -list -v -keystore path/to/keystore.jks -alias key-alias
```

## Method 4: From Google Play Console (If Published)

1. Go to Google Play Console
2. Your app → Setup → App integrity
3. Copy the SHA-1 certificate fingerprint

## What to Do Next

Once you have the SHA-1:

1. Go to Firebase Console: https://console.firebase.google.com/
2. Select project: **moodvault-234da**
3. Project Settings → Your apps → Android app (com.moodvault.app)
4. Add SHA-1 fingerprint
5. Rebuild APK
6. Test Google Sign-In

