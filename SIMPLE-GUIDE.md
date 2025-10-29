# Your Payment Tracker App - Simple Visual Guide

## What You Have Now

A mobile-friendly website that shows your students and lets you track payments!

## How to Test It RIGHT NOW

### Option 1: On Your Computer
```
1. Open Chrome or Safari
2. Type in the address bar: localhost:3000
3. Press Enter
```

You should see something like this:
```
┌────────────────────────────┐
│    My Students             │
├────────────────────────────┤
│  ELLE                      │
│  Age: 6 • $50/hour        │
│  Mon 3:00 PM              │
├────────────────────────────┤
│  BELINDA                   │
│  Age: 9 • $60/hour        │
│  Wed 5:00 PM              │
├────────────────────────────┤
│  JACE                      │
│  Age: 7 • $35/hour        │
│  Wed 3:00 PM              │
└────────────────────────────┘
```

### Option 2: On Your iPhone
```
1. Make sure iPhone is on same WiFi as your computer
2. Open Safari (the blue compass icon)
3. Type: 192.168.1.203:3000
4. Press Go
```

## How to Use the App

### Step 1: Pick a Student
Tap on any student name

### Step 2: Choose the Month
You'll see buttons for each month (AUG, SEP, OCT, etc.)
Tap the month you want to record payment for

### Step 3: See What's Paid
The app shows you:
- Total paid for the whole month (if they paid monthly)
- OR what's paid for each week (Week 1, 2, 3, 4, 5)

### Step 4: Record a Payment
Two big buttons:
- "Record Weekly Payment" - for students who pay per lesson
- "Pay Whole Month" - for students who pay monthly

Tap one, then:
1. Pick the week (if weekly)
2. Type the amount (like 50 or 60)
3. Choose Cash or Venmo
4. Tap Save

Done!

## What Happens Next?

Right now, the app is using **sample/demo data**. It works perfectly, but changes won't be saved.

To connect it to your real Google Sheet, you need to:
1. Set up a Google Cloud account (free)
2. Get a special key
3. Share your Google Sheet with that key
4. Add the key to a file called `.env`

**This sounds complicated, but the detailed instructions in README.md walk you through it step-by-step.**

## Make It Feel Like a Real App on iPhone

1. Open the app in Safari on your iPhone
2. Tap the Share button (square with up arrow) at the bottom
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add"
5. Now there's an icon on your home screen!
6. Tap it to open the app like any other app

## Important Notes

**About the demo data:**
- The students you see (ELLE, BELINDA, JACE) are examples
- Try recording a payment - it will show on screen but not save
- This is perfect for testing the app works!

**When you connect your real sheet:**
- You'll see YOUR students
- Payments WILL be saved to your Google Sheet
- Everything will update in real-time

## Files You Should Know About

- `QUICKSTART.md` - Quick instructions to get started
- `README.md` - Detailed step-by-step setup guide
- `.env.example` - Shows what the config file should look like

## Need Help?

1. First, try the app in demo mode (it's running now!)
2. Read QUICKSTART.md for next steps
3. Read README.md for detailed Google Sheets setup

## What's Next?

**For Testing (Now):**
✓ Server is running
✓ Open localhost:3000 in your browser
✓ Play with the demo data

**To Use Your Real Data:**
1. Follow README.md to set up Google Cloud
2. Create a `.env` file with your credentials
3. Restart the server
4. All your real students will appear!

**To Use From Anywhere:**
1. Deploy to Vercel (free)
2. Get a permanent URL
3. Access from your iPhone anywhere, not just home WiFi

---

The app is ready to test right now at: **http://localhost:3000**
