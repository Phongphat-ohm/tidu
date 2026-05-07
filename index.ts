import "dotenv/config";
import { app } from "./src/app.js";
import { env } from "./src/config/env.js";

app.listen(env.port, () => {
    console.log(`listening on ${env.port}`);
});
