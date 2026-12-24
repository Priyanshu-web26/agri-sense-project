# AgriSense

**Smart Farming. Better Decisions.**

AgriSense is a bilingual, static crop intelligence dashboard. It opens in Hindi. Use the language control in the header to switch to English.

## Run the dashboard

Extract the entire folder and open `index.html` in a modern browser. Keep the CSS, JavaScript and assets together. All fonts, photos and icons are local. No build or package installation is needed.

If your browser restricts local HTML files or local storage, serve the folder with any static web server. For example, with Python 3 installed, run this command from the AgriSense directory.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [AgriSense on this computer](http://127.0.0.1:3000/). Browser storage is specific to the page origin. Moving between a local file, a preview and a server can give you different saved plans.

## Try the demo

- Search for a crop, mandi, district or page in either language. Press `/` to open search and Escape to dismiss menus.
- Choose a crop name to see the price range, add it to a plan or compare it. In Crop Comparison, select a third crop before removing one of the two initially selected crops.
- In Mandi Prices, narrow the results by state, district, mandi, crop name and current price. Choose 7, 14 or 30 days on the trend chart.
- Select a forecast day to update the weather advice. Set a preferred mandi and farmer name in Settings.
- Add, edit or delete entries in My Plan. The bell lists upcoming reminders for the next week. Reminders appear inside the app while you use it.
- Use a crop’s speaker to hear its recommendation. Tap again to stop. Web Speech depends on available browser and device voices. Some voices require a network connection.

## Demo scope

The dashboard starts with an example farmer in Indore and two editable plans. All eight crops, sixteen mandis, market histories, weather values, suggested dates and advice are for demonstration. Verify conditions locally before making farming decisions. Demand, supply and profit potential use illustrative indices from 0 to 100. Prices are rupees per quintal.

The browser stores preferences, plans and notification state under keys beginning with `agrisense.`. There are no accounts, background notifications or backend calls.

## Source guide

| File | Responsibility |
| --- | --- |
| `index.html` | App shell, navigation, dialogs and loading order |
| `css/style.css` | Layout, typography, responsive states and focus styles |
| `js/app.js` | Views, hash navigation, filters, form validation, speech and storage |
| `js/data.js` | Sample records, date helpers and data access |
| `js/translations.js` | Hindi and English labels, messages and interpolation |
| `js/charts.js` | Responsive SVG and CSS charts |
| `js/icons.js` | Inline SVG controls and weather artwork |

For live integration, populate the data adapter in `js/data.js` from a validated API response before rendering. Keep stable crop and location IDs, oldest-first daily price histories ending at the displayed price, and local calendar dates in YYYY-MM-DD format. Escape remote strings before inserting them into HTML. Add loading, error, freshness and source indicators before replacing the demo labels.

The bundled Manrope and Noto Sans Devanagari fonts are distributed under the SIL Open Font License. License files are in `assets/fonts/`.

