# Quick Start Guide

## You're Almost Ready!

The app is built and ready to test. Follow these simple steps:

## Step 1: Test the App (RIGHT NOW)

The development server is already running!

### On Your Computer:
1. Open your web browser
2. Go to: **http://localhost:3000**
3. You should see a list of sample students

### On Your iPhone (same WiFi network):
1. Open Safari on your iPhone
2. Go to: **http://192.168.1.203:3000**
   (This is your computer's IP address on your network)
3. You should see the same student list!

**Try it out:**
- Tap on a student (like BELINDA)
- Select a month (like OCT)
- Tap "Record Weekly Payment"
- Choose a week and enter an amount
- Tap "Save"

Note: Right now it's using sample data, so changes won't be saved. That's okay for testing!

## Step 2: Add to iPhone Home Screen

1. While viewing the app in Safari on your iPhone
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **"Add"**
5. Now you have an app icon on your home screen!

## Step 3: Connect to Your Real Google Sheet

To connect to your actual student data:

### A. Set up Google Cloud (one-time setup)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable "Google Sheets API"
4. Create a Service Account
5. Download the JSON key file

### B. Share Your Sheet

1. Open the JSON key file
2. Copy the "client_email" (looks like: `payment-tracker@....iam.gserviceaccount.com`)
3. Open your Google Sheet
4. Click "Share"
5. Paste that email and give it "Editor" access

### C. Configure the App

1. Stop the server (press Ctrl+C in the terminal)
2. Create a file called `.env` in the project folder
3. Add these two lines:
   ```
   GOOGLE_SHEET_ID=your_sheet_id_here
   GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account",...entire JSON...}
   ```
4. Save the file
5. Run `npm run dev` again
6. Refresh the browser - you should see your real students!

**Need detailed instructions?** See the full [README.md](README.md) file.

## Step 4: Deploy to Access Anywhere

Once you're happy with how it works:

1. Install Vercel:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

3. You'll get a permanent URL like: `https://payment-tracker-xyz.vercel.app`
4. Use this URL from anywhere - no need to be on the same WiFi!

## Common Questions

**Q: Why can't I see my real students?**
A: The app is in demo mode until you connect your Google Sheet (Step 3)

**Q: The app won't load on my iPhone**
A: Make sure your iPhone and computer are on the same WiFi network

**Q: I made changes but they disappeared**
A: In demo mode, changes aren't saved. Once you connect your Google Sheet, all changes will be saved automatically!

**Q: How do I stop the server?**
A: Press `Ctrl+C` in the terminal window where it's running

## You're All Set!

The app is working right now in demo mode. Try it out, and when you're ready, follow Step 3 to connect your real data.

**Questions?** Check the full README.md for detailed troubleshooting.
