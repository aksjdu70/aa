# NFC SiteCoin claims

A small Node.js/Express/MongoDB application for rewarding an NFC scan with ten
SiteCoins. An NFC tag is programmed with a URL such as
`https://your-domain.example/?token=UNIQUE_STRING`.

## Run locally

1. Install and start MongoDB locally, then copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies and start the web server:
   ```bash
   npm install
   npm start
   ```
3. In a second terminal, create a fresh single-use NFC token:
   ```bash
   npm run seed
   ```
   The command prints the URL to write to an NFC tag. Visit it once to claim
   ten SiteCoins. Refreshing it returns a conflict because the token was used.

## Replay protection

The claim endpoint atomically changes a matching token from `is_used: false`
to `is_used: true` using MongoDB's `findOneAndUpdate`. Only the first concurrent
request can satisfy that condition and receive the reward. The sample uses the
`MOCK_USERNAME` account solely to keep authentication out of the demonstration;
replace it with authenticated user identity before deploying.
