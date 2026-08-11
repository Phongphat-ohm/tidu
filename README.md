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

## LINE image upload to S3 (SeaweedFS)

Set these environment variables before running the bot:

```env
CHANNEL_SECRET=
CHANNEL_ACCESS_TOKEN=
LINE_PUSH_TO_ID=
S3_ENDPOINT=http://<seaweedfs-s3-host>:8333
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=
S3_PUBLIC_URL=http://<seaweedfs-filer-host>:8888/buckets/<bucket-name>
S3_REGION=us-east-1
```

`S3_ENDPOINT` is the SeaweedFS S3 gateway address (default port `8333`). Files are uploaded into `S3_BUCKET_NAME` with the AWS SDK v3 (`forcePathStyle`).

`S3_PUBLIC_URL` is the base URL used for the permanent download link shown in the LINE Flex Message. For SeaweedFS, bucket files are served by the filer (default port `8888`) under `/buckets/<bucket-name>/`, so the base URL should be:

```text
http://<filer-host>:8888/buckets/<bucket-name>
```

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
    line/
      line.client.ts
      line.handlers.ts
      line.routes.ts
    storage/
      s3.service.ts
```

- `src/config/env.ts` centralizes environment variables.
- `src/features/line` handles LINE webhook events and replies.
- `src/features/storage` handles S3 uploads and image counting.

## Deploy to Vercel

This project is configured for Vercel with:

- `api/index.ts` as the serverless Express entry.
- `vercel.json` rewrites for `/line/*` and `/`.
- `public/` for static images used by LINE Flex Messages.

Set these environment variables in Vercel Project Settings:

```env
CHANNEL_SECRET=
CHANNEL_ACCESS_TOKEN=
LINE_PUSH_TO_ID=
S3_ENDPOINT=http://<seaweedfs-s3-host>:8333
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=
S3_PUBLIC_URL=http://<seaweedfs-filer-host>:8888/buckets/<bucket-name>
S3_REGION=us-east-1
SERVER_URL=https://your-vercel-domain.vercel.app
```

After deploy, update LINE webhook URL to:

```text
https://your-vercel-domain.vercel.app/line/webhook
```
