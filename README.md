# tidu

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.11. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## LINE image upload to Google Drive

Set these environment variables before running the bot:

```env
CHANNEL_SECRET=
CHANNEL_ACCESS_TOKEN=
LINE_PUSH_TO_ID=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3001/google/callback
GOOGLE_REFRESH_TOKEN=
GOOGLE_DRIVE_FOLDER_ID=
```

Create an OAuth client in Google Cloud Console, then open this route in your browser to connect your Google account:

```text
http://localhost:3001/google/auth
```

After approving access, copy the returned `GOOGLE_REFRESH_TOKEN` into `.env` and restart the server. Files will upload using your Google account quota.

Push the daily photo reminder Flex Message to `LINE_PUSH_TO_ID`:

```text
POST http://localhost:3001/line/push/photo-reminder
```

## Project structure

```text
api/
  index.ts
index.ts
src/
  app.ts
  config/
    env.ts
  features/
    google/
      google.routes.ts
      googleDrive.service.ts
    line/
      line.client.ts
      line.handlers.ts
      line.routes.ts
```

- `src/config/env.ts` centralizes environment variables.
- `src/features/line` handles LINE webhook events and replies.
- `src/features/google` handles Google OAuth and Drive uploads.

## Deploy to Vercel

This project is configured for Vercel with:

- `api/index.ts` as the serverless Express entry.
- `vercel.json` rewrites for `/line/*`, `/google/*`, and `/`.
- `public/` for static images used by LINE Flex Messages.

Set these environment variables in Vercel Project Settings:

```env
CHANNEL_SECRET=
CHANNEL_ACCESS_TOKEN=
LINE_PUSH_TO_ID=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=https://your-vercel-domain.vercel.app/google/callback
GOOGLE_REFRESH_TOKEN=
GOOGLE_DRIVE_FOLDER_ID=
SERVER_URL=https://your-vercel-domain.vercel.app
```

After deploy, update LINE webhook URL to:

```text
https://your-vercel-domain.vercel.app/line/webhook
```

Also add the production Google OAuth redirect URI in Google Cloud Console:

```text
https://your-vercel-domain.vercel.app/google/callback
```
