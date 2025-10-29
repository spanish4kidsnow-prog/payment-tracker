# Payment Tracker - Updated Structure Guide

## ✅ What Changed

Your payment tracking app has been updated to work with a new, better organized Google Sheets structure!

### Before (Old Structure)
- Single sheet with payments spread horizontally across many columns
- Hard to scale, hard to read
- Mixed data (X for paid, amounts, etc.)

### After (New Structure)
- **Two sheets**: Students and Payments
- Students grouped by household
- Payment schedule tracking (Weekly, Bi-Weekly, Monthly)
- Clean, scalable payment history

---

## 📊 New Google Sheets Structure

### Sheet 1: "Students"

**Columns:**
1. Name
2. Age
3. Household (groups students from same family)
4. Mon Time
5. Tue Time
6. Wed Time
7. Thu Time
8. Fri Time
9. Online
10. In Person
11. Contact Info
12. Spanish Level
13. $ Per Hour
14. Starting Date
15. Payment Schedule (Weekly/Bi-Weekly/Monthly)
16. Payment Method (Cash/Venmo)
17. Notes

### Sheet 2: "Payments"

**Columns:**
1. Student Name
2. Date
3. Month (AUG, SEP, OCT, etc.)
4. Week (1-5)
5. Payment Type (Weekly/Monthly)
6. Amount
7. Method (Cash/Venmo)
8. Session ID (for group lessons)
9. Status (Paid/Absent)
10. Notes

**Organization:**
- Sorted by Month, then Week (1-5)
- Month totals appear at bottom of each month
- Students alphabetically within each week

---

## 📥 How to Import Your Data

You have two CSV files ready to import:

### 1. Students-Import.csv
1. Open your Google Sheets file
2. Create or go to the "Students" tab
3. Click File → Import
4. Upload `Students-Import.csv`
5. Choose "Replace current sheet" and separator "Comma"

### 2. Payments-Import.csv
1. Create or go to the "Payments" tab
2. Click File → Import
3. Upload `Payments-Import.csv`
4. Choose "Replace current sheet" and separator "Comma"

---

## 🏠 Households

Students are grouped by household so you can see who lives together:

**Identified Households:**
- **Harper & Brooklyn Family**: BROOKLYN, HARPER, MIAH
- **Household 1**: ELLE
- **Household 2**: BELINDA
- **Household 3**: JACE
- **Household 4**: GAGE
- **Household 5**: ELIZABETH
- **Household 6**: BRIAR ROSE
- **Twins Family**: TWINS (Noah/Lea)

Students without household: KAYLA, WILLA (you can assign them manually)

---

## 💰 Payment Schedules

Three options available:

- **Weekly** - Student pays every week
- **Bi-Weekly** - Student pays every 2 weeks
- **Monthly** - Student pays once per month upfront

All students default to "Weekly". You can change this in the Google Sheet.

---

## 🎨 What the App Shows Now

### Student List View
Now displays:
- Student name
- Household badge (purple)
- Age, hourly rate, and payment schedule
- Class schedule (Mon-Fri times)

### Student Detail View
- Monthly payment summary
- Weekly breakdown
- Record weekly or monthly payments
- Payments save to the Payments sheet in Google Sheets

---

## 🔧 How Recording Payments Works

When you record a payment in the app:

1. **App adds a new row** to the Payments sheet
2. **Includes**: Student name, date, month, week, amount, method, status
3. **App reads** both sheets and aggregates payments by student/month
4. **Shows** totals and weekly breakdown in the app

**Note**: Payments are APPENDED to the Payments sheet, never modifying existing rows. This keeps a complete history!

---

## 📝 Next Steps

1. **Import both CSV files** into Google Sheets
2. **Review and adjust**:
   - Household assignments
   - Payment schedules (Weekly/Bi-Weekly/Monthly)
   - Payment methods
3. **Connect your Google Sheet** to the app (if not already done)
4. **Start recording payments** using the app!

---

## 🔌 Connecting Google Sheets (If Needed)

If you haven't connected your Google Sheets yet:

1. Get your Google Sheet ID from the URL
2. Set up a Google Service Account
3. Add credentials to `.env` file:
   ```
   GOOGLE_SHEET_ID=your_sheet_id_here
   GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
   ```

---

## 💡 Tips

- **Group lessons**: Use the same Session ID for students taking lessons together
- **Monthly totals**: Automatically calculated at the bottom of each month
- **Payment history**: Never deleted, always appended
- **Bi-weekly tracking**: Mark students as "Bi-Weekly" so you know who to expect payment from

---

## 📁 Files Generated

All in your project folder:
- `Students-Import.csv` - 12 students with updated structure
- `Payments-Import.csv` - 36 payment records organized by month
- `convert-data.js` - Conversion script (can run again if needed with `node convert-data.js`)

---

## 🎉 You're All Set!

Your app is now updated and ready to work with the new Google Sheets structure. Import the CSV files and start tracking payments!
