# City Milano Tables

Live floor for City Milano. Enter tables, seats, dishes, wines, and weights on the computer. The same public page updates Even Realities G2 glasses.

## Run

```bash
npm install
npm run dev
```

Open the printed local address. The floor is stored in Postgres when `DATABASE_URL` is set, and in a local database otherwise.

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
