# Spanish Student Payment Tracker

A mobile-friendly web app to track student payments from your iPhone. Connects to Google Sheets to record cash and Venmo payments.

## Features

- View all your students in one place
- See payment history by month and week
- Easy buttons to record payments
- Works on iPhone (can be added to home screen)
- Automatically syncs with your Google Sheet

## Setup Instructions

### Step 1: Set up Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the Google Sheets API:
   - Click "Enable APIs and Services"
   - Search for "Google Sheets API"
   - Click "Enable"

### Step 2: Create Service Account

1. In Google Cloud Console, go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Name it "payment-tracker" and click "Create"
4. Skip the optional steps and click "Done"
5. Click on the service account you just created
6. Go to "Keys" tab
7. Click "Add Key" > "Create New Key"
8. Choose "JSON" and click "Create"
9. Save the downloaded JSON file safely

### Step 3: Share Google Sheet with Service Account

1. Open the JSON file you downloaded
2. Find the "client_email" field (looks like: `payment-tracker@your-project.iam.gserviceaccount.com`)
3. Open your Google Sheet
4. Click "Share" button
5. Paste the service account email
6. Give it "Editor" permission
7. Click "Send"

### Step 4: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in:
   - `GOOGLE_SHEET_ID`: Found in your sheet URL
     - Example URL: `https://docs.google.com/spreadsheets/d/ABC123xyz/edit`
     - Your ID is: `ABC123xyz`

   - `GOOGLE_SERVICE_ACCOUNT_KEY`: Paste the entire contents of the JSON file you downloaded
     - Should look like: `{"type":"service_account","project_id":"...","private_key":"..."}`

### Step 5: Install Dependencies

```bash
npm install
```

### Step 6: Run Locally

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Step 7: Test on Your Computer

1. Open `http://localhost:3000` in your browser
2. You should see your list of students
3. Click on a student to see their payments
4. Try recording a test payment

### Step 8: Access from iPhone (Local Network)

1. Find your computer's IP address:
   - Mac: System Preferences > Network (look for "IP Address")
   - Usually looks like: `192.168.1.X`

2. On your iPhone (connected to same WiFi):
   - Open Safari
   - Go to `http://YOUR_IP_ADDRESS:3000`
   - Example: `http://192.168.1.100:3000`

3. Add to home screen:
   - Tap the Share button
   - Scroll down and tap "Add to Home Screen"
   - Now you can open it like an app!

### Step 9: Deploy to Vercel (Access from Anywhere)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

3. Follow the prompts:
   - Link to your account (it will open a browser)
   - Accept the defaults
   - Set up environment variables when prompted

4. After deployment, you'll get a URL like: `https://payment-tracker-xyz.vercel.app`
5. You can access this from anywhere on your iPhone!

## Troubleshooting

### "Failed to fetch students"

- Check that your `.env` file has the correct values
- Make sure you shared the Google Sheet with the service account email
- Check that the Google Sheets API is enabled in Google Cloud Console

### "Permission denied" error

- Make sure the service account has "Editor" permission on your Google Sheet
- Try removing and re-sharing the sheet with the service account

### App doesn't load on iPhone

- Make sure your phone and computer are on the same WiFi network
- Check that the dev server is running (`npm run dev`)
- Try accessing from Safari (not Chrome) on iPhone

## Sheet Structure

The app expects your Google Sheet to have this structure:

- Column A: Student Name
- Column B: Age
- Columns C-G: MON, TUE, WED, THUR, FRI (lesson times)
- Columns H-P: Other info (contact, level, rate, etc.)
- Column Q onwards: Payment tracking (AUG, SEP, 1, 2, 3, 4, 5, OCT, 1, 2, 3, 4, 5, etc.)

## Support

If you run into issues, check:
1. Environment variables are set correctly
2. Google Sheet is shared with service account
3. Google Sheets API is enabled
4. Service account JSON is valid
