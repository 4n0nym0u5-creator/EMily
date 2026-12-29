# Lists

Lists is a phone-installable web app for a to-do list and a shopping list. It stays on this device. There is no account.

This folder is the publishable app. A host can install, build, and serve `lists/` on its own. The built site is `lists/dist`.

The compact view is meant to open from the home screen icon. You can tick, edit, and add items there without opening the full app. The cards are see-through, and you can change opacity, which lists show, wallpaper, text, and colour. A website cannot sit on the lock screen as a live widget; that needs a native iOS or Android app.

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

The home screen icon opens the compact list. Use **Open full lists** for quantities, clearing checked items, and install help.

Lists are saved in this browser with localStorage. Clearing site data deletes them.
