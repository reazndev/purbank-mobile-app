# Native Build Required

This app uses `react-native-rsa-native` which requires native code and **CANNOT** run in Expo Go.

## How to Build and Run

### For Android:

```bash
# 1. Make sure you have an Android device connected or emulator running
adb devices

# 2. Build and run the development build
npx expo run:android
```

### For iOS:

```bash
# 1. Make sure you have Xcode installed and a simulator or device connected
# 2. Build and run the development build
npx expo run:ios
```

## Why is this needed?

The app requires RSA key generation for secure authentication. This functionality requires native code that is not available in Expo Go. You must build a custom development build that includes the native modules.

## First Time Setup

If you haven't built the native code before:

```bash
# Clean and regenerate native folders
npx expo prebuild --clean

# Then build for your platform
npx expo run:android
# or
npx expo run:ios
```

## Development Workflow

After the first build, you can use the app like normal - Metro bundler will hot reload your JavaScript changes. You only need to rebuild when:
- You add new native dependencies
- You modify native code
- You run `npx expo prebuild` again
