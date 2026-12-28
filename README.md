# TutorHub

## Project Overview

TutorHub is a mobile peer tutoring application
designed to help students find and book tutoring
sessions at USTP Villanueva Campus.

## Technologies Used

- React Native
- Expo
- TypeScript
- Supabase
- React Navigation
- Zustand
- TanStack Query
- React Context API

## Developers

- Justin G. Ihong

Section: BSIT 3B

## Application Features

- Student registration and login
- Browse available tutoring sessions
- Search by subject or tutor
- Filter sessions by category and day
- Session booking with topic validation
- Automatic available seat updates
- Duplicate booking prevention
- Booking cancellation
- GPS check-in within 200 meters
- Session reminder notifications
- Profile photo using camera and gallery
- Persistent local profile photo storage
- Bottom tab and stack navigation

## Installation and Setup

1. Clone the TutorHub GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Install the required dependencies:

   ```bash
   npm install
   ```

4. Configure the Supabase connection.
5. Start the Expo development server:

   ```bash
   npx expo start
   ```

6. Scan the QR code using Expo Go on Android.

## Application Architecture

- React Navigation handles bottom tab and stack navigation.
- Zustand manages search and booking states.
- TanStack Query handles database fetching and caching.
- AuthContext manages authentication and user sessions.
- Supabase provides authentication and database services.
- AsyncStorage and Expo FileSystem provide local profile photo storage.
- Expo Location supports GPS-based check-in.
- Expo Notifications handles session reminders.

## Testing Results

The application was tested on an Android device
using Expo Go.

| Feature | Status |
|---|---|
| Login and Registration | Passed |
| Search and Category Filter | Passed |
| Day Filter | Passed |
| Booking and Topic Validation | Passed |
| Automatic Seat Updates | Passed |
| Duplicate Booking Prevention | Passed |
| Booking Cancellation | Passed |
| GPS Check-in (Demo Location) | Passed |
| Notifications (5-second Demo) | Passed |
| Camera and Gallery | Passed |
| Profile Photo Persistence | Passed |
| Navigation and Logout | Passed |
| Keyboard Layout | Passed |

Final APK testing and production GPS coordinates
and reminder timing verification are pending.

## Android APK Build

Before building the Android APK, validate the project:

```bash
npm run typecheck
npm run doctor
```

Log in to your Expo account:

```bash
npx eas-cli login
```

Build the Android APK using EAS:

```bash
npx eas-cli build --platform android --profile preview
```

After a successful build, download and install
the APK on an Android device for final testing.

## Security and Privacy

- Supabase Authentication manages student accounts.
- Row Level Security policies control database access.
- The application uses a client-side publishable key.
- Private credentials and environment files must not
  be committed to the repository.
- GPS location is used for session check-in.
- Profile photos are stored locally on the device.