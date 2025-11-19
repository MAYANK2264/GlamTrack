# GlamTrack – Beauty Business Manager

A complete mobile app for beauticians to manage clients, appointments, services, expenses, profits, and gallery. Built with React Native, Expo, and Google Sheets/Drive.

## Features

- **Dashboard**: View daily income, expenses, net profit, monthly trends, and most booked services.
- **Clients**: Manage client list with search and edit capabilities.
- **Appointments**: Calendar view for scheduling and tracking appointments.
- **Services**: Manage service menu and pricing.
- **Expenses**: Track business expenses by category.
- **Feedback**: Collect and view client ratings and feedback.
- **Gallery**: Syncs with Google Drive to display and upload portfolio photos.
- **Google Integration**: All data is stored in your Google Sheets and Drive.

## Setup Instructions

### 1. Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the following APIs:
   - **Google Sheets API**
   - **Google Drive API**
4. Go to **Credentials** -> **Create Credentials** -> **OAuth client ID**.
   - **Application type**: Android
   - **Package name**: `com.glamtrack.mobile` (or whatever is in your `app.json`)
   - **SHA-1 certificate fingerprint**: Run `npx expo run:android` to generate a keystore or use `eas credentials`. For development in Expo Go, you might need to add the Expo Go SHA-1 or use the Web Client ID proxy.
   - **Create another Client ID** for **Web application** (for Expo Go proxy).
     - **Authorized redirect URIs**: `https://auth.expo.io/@your-username/glamtrack-mobile`

### 2. Google Sheets & Drive Setup

1. Create a new Google Sheet.
2. Create the following tabs (case-sensitive):
   - `Clients` (Headers: `uuid`, `name`, `phone`, `service`, `date`, `amount`)
   - `Services` (Headers: `uuid`, `serviceName`, `description`, `price`)
   - `Appointments` (Headers: `uuid`, `clientUuid`, `clientName`, `serviceUuid`, `serviceName`, `date`, `time`, `status`)
   - `Expenses` (Headers: `uuid`, `date`, `category`, `description`, `amount`)
   - `Feedback` (Headers: `uuid`, `clientName`, `phone`, `serviceName`, `rating`, `comments`, `date`)
3. Copy the **Sheet ID** from the URL (between `/d/` and `/edit`).
4. Create a folder in Google Drive for the gallery.
5. Copy the **Folder ID** from the URL.

### 3. App Configuration

1. Clone this repository.
2. Create a `.env` file in the root directory (copy from `.env.example`):
   ```
   EXPO_PUBLIC_ANDROID_CLIENT_ID=your_android_client_id
   EXPO_PUBLIC_WEB_CLIENT_ID=your_web_client_id
   EXPO_PUBLIC_SHEET_ID=your_sheet_id
   EXPO_PUBLIC_DRIVE_FOLDER_ID=your_folder_id
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### 4. Running the App

```bash
npx expo start
```
- Scan the QR code with Expo Go (Android) or Camera (iOS).
- Note: For Google Sign-In to work in Expo Go, ensure your `EXPO_PUBLIC_WEB_CLIENT_ID` is correctly configured with the redirect URI.

## Tech Stack

- **React Native** + **Expo**
- **NativeWind** (Tailwind CSS)
- **Google Sheets API** (Database)
- **Google Drive API** (Storage)
- **Expo AuthSession** (Authentication)
- **React Native Chart Kit** (Analytics)
