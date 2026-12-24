# Yum!

A pretty, phone-first app to track groceries, plan meals for each shopping trip, and waste less food.
Built from the approved "Juicy Pop" light pastel design.

It's a web app you install on your phone's home screen (a PWA). Everything you enter stays on your phone,
in the browser's storage. There is no account. If you connect the calorie tracker, your planned meals and pantry nutrition are encrypted on your phone
and passed through a small sync server that can't read them (see `server/` in the plate repo).

## What it does

- **Scan receipt**: take a photo of a receipt. The app reads it on your phone, lists the items and prices
  so you can fix anything it misread, then stocks your pantry and logs what you spent. The shopping list clears after each shop.
- **Pantry**: everything you have, soonest-to-go-bad first. "Use it or lose it" shows what's about to go bad
  and which of your recipes use it. Tap an item and the trash (or drag it there) to move it to **Went bad**,
  where you can put it back for 2 days. Best-by dates are guessed from the food name and can be edited.
  Scan an item's barcode (or tap Find nutrition) to keep its nutrition with it.
- **Shopping List**: add things anytime. "Plan meals for this trip" walks you through:
  1. **Plan**: how long until the next shop, and how many of each recipe (filter by type of meal or cooking method).
  2. **Calendar**: drag meals onto days (or tap a meal, then tap +). Tap a date to make it a prep day.
     Flags show which ingredients will go bad on which day.
  3. **Almost done**: what you already have, what will go bad first, and what's already on your list.
     Then the meal ingredients join your list in the green "For your meals" section.
- **Home**: next shopping trip, what to use soon, today's menu, and your recipes.
- **Recipes**: name, cost per serving, type of meal, cooking method, a kitchen-timer dial for time,
  ingredients, and nutrition (% daily value). Look up nutrition from USDA FoodData Central by name,
  or scan a package barcode to use its Nutrition Facts (Open Food Facts). Export a recipe as a PDF or share it.
- **Money**: spending this month by week, vs last month, a weekly budget, cost per meal, and how much went bad.
  "See all my months" shows each month and where the money went.

- **Connect Calorie Tracker** (Settings): link this app with Yum! - Calorie Tracker using a sync code. Planned meals show up in
  the tracker to log with one tap, and foods you log there use the nutrition saved on your pantry items. Yum! shows your calorie goal, allergies and disliked foods while you plan, and marks the
  meals you logged as eaten.

## Install it on your phone

Open the app's link in your phone's browser, then:

- **iPhone (Safari)**: tap Share, then **Add to Home Screen**.
- **Android (Chrome)**: tap the ⋮ menu, then **Install app** (or **Add to Home screen**).

After that it opens full screen like a normal app and works offline (receipt reading and nutrition lookups need internet).

## Run it on a computer

```bash
npm install
npm run dev      # local dev server
npm test         # unit tests
npm run build    # production build in dist/
```

## Notes

- Receipt reading uses [Tesseract.js](https://github.com/naptha/tesseract.js). The first scan downloads the reader (a few MB), then it's cached.
- Nutrition search uses the USDA `DEMO_KEY`, which allows about 30 searches an hour. For more, get a free key at
  https://fdc.nal.usda.gov/api-key-signup and build with `VITE_FDC_API_KEY=yourkey`.
- Your data lives in this browser on this phone. Deleting the app from your home screen or clearing browser data erases it.
