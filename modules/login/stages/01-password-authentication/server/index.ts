import { serve } from "@hono/node-server";
import { Hono } from "hono";
import routers from "./routers/index.ts";

const app = new Hono();

app.get("/", (c) => c.text("Hello Node.js!"));

app.route("/api", routers);

const port = Number(process.env.LOGIN_SERVER_PORT ?? "7890");

serve({ fetch: app.fetch, port }, () => {
  console.log("服务器已经启动");
});
