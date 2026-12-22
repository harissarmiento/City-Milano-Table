# City Milano Tables

Live floor for City Milano. Enter tables, seats, dishes, wines, and weights on the computer. The same public page updates Even Realities G2 glasses.

## Run

```bash
npm install
npm run dev
```

Open the printed local address. The floor is stored in Postgres when `DATABASE_URL` is set, and in a local database otherwise.

The table and speech routes require the `APP_PASSCODE` server secret. Each device asks for it once and remembers it. The routes stay closed if that secret is missing.

## GitHub Pages

`npm run pages` writes a static copy to `docs/`. Asset paths are relative. On https://harissarmiento.github.io/City-Milano-Table/ the floor, orders, and search stay in the browser. The page syncs with https://city-milano-tables.apps.grok.bot when that server answers, and shows **Not syncing** when it does not.

GitHub Pages setting, if it is not already on: Settings → Pages → Deploy from a branch → Branch `main` → Folder `/docs`.

## Glasses

1. Deploy or open this site.
2. In the Even Realities app, scan the QR code on **Install on G2**. It points at this exact origin.
3. The G2 shows the 576×288 floor. Swipe up and down moves between tables or scrolls the order. One tap opens the order. A double tap returns to the table list.

The glasses draw a check as `√` because `✓` is not in the G2 font.

## Pack an `.ehpk`

```bash
npm run pack:ehpk
```

That writes `public/city-milano-tables.ehpk`. A sideloaded package should set its sync server to this site’s origin. The QR page is the usual install.
