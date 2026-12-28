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