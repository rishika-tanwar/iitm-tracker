# IITM Tracker

A study tracker for the IIT Madras BS in Data Science & Applications (Foundation level). It's a single HTML file with nothing to install.

Pages: Home, Courses, Tasks, Notes, Planner, Timelines, Study, CGPA, Criteria and Degree. Grading and End Term eligibility follow IITM's Jan 2026 grading document.

## How to open it

**Easiest:** open https://rishika-tanwar.github.io/iitm-tracker/ in your browser.

**Or download it:**

1. On this page, click **index.html** in the file list.
2. Click the **Download raw file** button (the down-arrow icon at the top right of the file view).
3. Double-click the downloaded `index.html`. It opens in your browser (Chrome, Edge, Firefox or Safari).

Or click the green **Code** button, choose **Download ZIP**, unzip it and double-click `index.html`.

## Your data

- Everything you enter is saved in your own browser on your own computer. Nothing is uploaded anywhere.
- Use the same browser each time.
- On the **Degree** page, **Download backup** saves a copy of your data. **Choose files** restores it, for example on another computer.

## Editing the code

The app is built from the parts in `src/`. After editing them, run `sh src/build.sh` to rebuild `index.html`.

The day-by-day sprint on the Planner page comes from `src/data/iitmDayPlan.js`.

The exam sprint plan starts from `src/data/iitmSprintSeed.js`. If you change it, press **Reset to seed** on the Timelines page to load the new version; this clears your ticks.
