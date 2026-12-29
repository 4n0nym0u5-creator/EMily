# Day

Day is a phone-installable web app for a to-do list, a shopping list, and a fasting schedule. It stays on this device. There is no account.

This folder is the publishable app. A host can install, build, and serve `day/` on its own. The built site is `day/dist`.

The compact view is meant to open from the home screen icon. You can tick, edit, and add to-do and shopping items there without opening the full app. The cards are see-through, and you can change opacity, which lists show, wallpaper, text, and colour. A website cannot sit on the lock screen as a live widget; that needs a native iOS or Android app.

## Fasting rules

- Default eating window is 12:00pm to 8:00pm, an 8-hour window with 16 hours of fasting after it.
- Log every meal, including lunch, with **I ate now** or a time picker if you ate earlier.
- After the first meal of a window, the recommended stop time is that meal plus 8 hours. A first meal at 12:03pm means stop at 8:03pm.
- A meal logged after the day's eating window is a late meal. Day records it, starts the fast from that meal, and recommends the next meal 16 hours later. A meal at 9:15pm means eat next at 1:15pm the next day. It does not keep an eating window open until 5:15am.
- Recommended meal times follow the current window. After a late meal, Day shows that next eating time clearly.

## Build and serve

From this folder:

```bash
npm install
npm run build
npm run preview
```

`npm run preview` serves `dist` (usually http://localhost:4174). Any static host can serve that folder.

For local editing:

```bash
npm run dev
```

Open the local address Vite prints (usually http://localhost:5174).

## Add it to a phone

The built app needs to be served over HTTPS (or localhost) before a phone can install it.

- **iPhone:** open the page in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the page in Chrome, tap the menu, then **Install app** or **Add to Home screen**.

Lists, meals, and compact-view settings are saved in this browser with localStorage. Clearing site data deletes them.
