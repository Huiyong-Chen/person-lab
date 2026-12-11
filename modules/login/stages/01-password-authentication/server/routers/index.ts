import { Hono } from "hono";
import loginRoutes from "./login/index.ts";

const routers = new Hono();

// 登录模块
routers.route("/login", loginRoutes);

export default routers;
