import { Hono } from "hono";

interface User {
  id: string;
  username: string;
  password: string;
}
const users: User[] = [
  {
    id: "1001",
    username: "小黑卷",
    password: "pwd1001",
  },
  {
    id: "1002",
    username: "小白卷",
    password: "pwd1002",
  },
];

const loginRouter = new Hono();
// 异常处理
loginRouter.onError((_error, ctx) => {
  console.error("登录请求处理失败");
  return ctx.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "服务暂时不可用，请稍后重试",
      },
    },
    500,
    { "Cache-Control": "no-store" },
  );
});

loginRouter.post("/", async (ctx) => {
  ctx.header("Cache-Control", "no-store");

  const mediaType = ctx.req
    .header("Content-Type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  if (mediaType !== "application/json") {
    return ctx.json(
      {
        error: {
          code: "UNSUPPORTED_MEDIA_TYPE",
          message: "请求须使用 JSON",
        },
      },
      415,
    );
  }
  let body: unknown;
  try {
    body = await ctx.req.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    return ctx.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "请求格式有误",
        },
      },
      400,
    );
  }

  const validationError = {
    code: "VALIDATION_ERROR",
    message: "请检查账号和密码",
  };
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return ctx.json({ error: validationError }, 422);
  }
  const input = body as Record<string, unknown>;
  const username =
    typeof input.username === "string" ? input.username.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!username || !password) {
    const fields: Record<string, string> = {};
    if (!username) {
      fields.username = "请输入账号";
    }
    if (!password) {
      fields.password = "请输入密码";
    }
    return ctx.json(
      {
        error: {
          ...validationError,
          fields,
        },
      },
      422,
    );
  }
  const user = users.find((u) => u.username === username);

  if (!user || user.password !== password) {
    return ctx.json(
      {
        error: {
          code: "INVALID_CREDENTIALS",
          message: "账号或密码错误",
        },
      },
      422,
    );
  }

  return ctx.json({ data: { user: { id: user.id, username: user.username } } });
});
export default loginRouter;
