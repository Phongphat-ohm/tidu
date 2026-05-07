import "dotenv/config";
import { app } from "./src/app.ts";
import { env } from "./src/config/env.ts";

app.listen(env.port, () => {
    console.log(`listening on ${env.port}`);
});
