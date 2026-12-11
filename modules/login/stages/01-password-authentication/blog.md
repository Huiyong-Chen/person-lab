# 登录的本质

有一天，小黑卷的老婆小白卷正准备下楼买菜，在两人的聊天记录里翻了半天。她问小黑卷：“昨天说家里缺什么来着？我记得你发过，后来聊了几句，我就找不到那条消息了。”

小黑卷也翻了一遍，才找到那条夹在几张照片中间的购物清单。小白卷问：“能不能找个地方专门记这些？下次我到超市，打开就能看。”

“我给咱俩做个小网页吧。想起要买什么就补一条，买完了就删掉。”小黑卷当天就做了个记事本，把网址发给她。

## 从一个不需要登录的系统开始

第一版打开就能写、看和删笔记。小白卷想起家里快没牛奶了，就加了一条。小黑卷买完洗衣液，顺手删掉了那条提醒。两个人看的是同一份清单，买东西时刚好用得上。

后来，小白卷顺手把周五的会议安排也记了进去。等她想再看一眼开会时间，打开网页，发现会议安排已经被新加的鸡蛋、米和洗发水挤到了下面。她又得往下翻。

```mermaid
flowchart LR
    Hei["小黑卷写购物清单"] --> Notes["同一份笔记列表"]
    Bai["小白卷记会议安排"] --> Notes
```

小白卷问：“能不能加个「我的笔记」？我想看开会时间，每次都要翻过一堆要买的东西。”

小黑卷打开代码看了看：“现在每条笔记只存了写了什么。要做「我的笔记」，我得先给每条笔记记上是谁写的。”

## 让系统区分用户

小黑卷给两人各建了一条账号记录。自己的编号是 `1001`，小白卷的是 `1002`。他又给每条笔记加了一个 `ownerId` 字段，用来记下笔记属于哪个账号。购物清单记在 `1001` 名下，会议安排记在 `1002` 名下。

```mermaid
flowchart LR
    Hei["小黑卷的账号 · 1001"] --> List["购物清单 · ownerId 为 1001"]
    Bai["小白卷的账号 · 1002"] --> Meeting["会议安排 · ownerId 为 1002"]
```

小白卷问：“那咱俩都写一条叫「明天要做的事」的笔记，会不会又混在一起？”

“标题一样也行。你的笔记记在 `1002` 名下，我的记在 `1001` 名下。查的时候看编号就能分开。”小黑卷指的这两个账号编号，就是系统里的**身份标识**。

小黑卷先用自己的编号试了试。点开「我的笔记」，页面上果然只剩下购物清单。他把网页发给小白卷，说：“你也试试，看看能不能找到周五的会议安排。”

过了一会儿，小白卷发来一张截图：“我点的也是『我的笔记』，怎么只看到你写的购物清单？”

小黑卷这才想起，刚才为了试页面，他把自己的编号 `1001` 写进了查询里。换成 `1002`，两个人又都会看到会议安排。他回了条消息：“我刚才把页面设成了只查我的笔记。等我加个输入框，你填自己的编号试试。”

## 从区分用户到识别使用者

小黑卷在首页加了输入框，告诉小白卷她的编号是 `1002`。小白卷照着填，终于看到了周五的会议安排。

第二天，小白卷一时记岔，输成了 `1001`。她问小黑卷：“我刚输错了一个数字，怎么又看到你的购物清单了？换成别人，只要填我的编号，也能看我的笔记吗？”

“现在确实可以。”小黑卷又试了一遍。服务端收到 `1001`，就去查 `1001` 名下的笔记。两个人填的是同一个编号，服务端就给了同一份结果。

```mermaid
flowchart LR
    Hei["小黑卷输入 1001"] --> Server["服务端收到 1001"]
    Bai["小白卷也输入 1001"] --> Server
    Server --> List["返回小黑卷的购物清单"]
```

“那能不能让它先确认一下是我，再把笔记打开？”小白卷问。

## 从身份标识引出身份认证

“可以，我给每个账号设一个密码。你输入用户名，我就知道要查哪个账号。再核对密码，看看你能不能提供这个账号事先设好的那一份。”小黑卷在纸上画了两个输入框，一个填用户名，一个填密码。笔记还是按原来的账号编号归档。

在这个过程中，**用户名**是登录时提供的身份标识，帮助服务端找到账号。**密码**是凭证，服务端拿它来核对这次身份声明。查找账号并验证凭证的过程，就是**身份认证**。

```mermaid
flowchart LR
    Form["提交用户名和密码"] --> Lookup["按用户名查找账号"]
    Lookup -->|找到| Verify{"密码匹配吗？"}
    Lookup -->|未找到| Failure["认证失败"]
    Verify -->|匹配| Success["认证通过，确认账号 ID"]
    Verify -->|不匹配| Failure
```

小白卷又问：“要是我知道你的密码，是不是还能进去？”

“能。谁填对了用户名和密码，服务端都会让这次验证通过。”小黑卷说。对服务端来说，密码匹配说明请求者掌握了这个账号的凭证。

小白卷指着纸上的两个输入框问：“那我只填你的用户名，密码随便写，还能认成你吗？”

小黑卷把之前那个直接输编号的页面关掉：“等我把这两个框接上服务端，你就拿这个试。密码写错，页面应该报错。填对了，才会显示账号 `1001`。”

# 代码实现

## 技术栈与阅读前提

- **前端**用 [Vue 3](https://cn.vuejs.org/ "Vue 中文官网") 写登录表单、展示验证结果，开发时由 [Vite](https://cn.vite.dev/ "Vite 中文官网") 启动页面并转发接口请求。
- **后端**在 [Node.js](https://nodejs.org/zh-cn "Node.js 中文官网") 上运行，用 [Hono](https://hono.dev/ "Hono 官网") 实现 `POST /api/login`，接收请求并核对凭证。
- **语言与工具**用 [TypeScript](https://www.typescriptlang.org/ "TypeScript 官网") 编写前后端代码，用 [pnpm](https://pnpm.io/zh/ "pnpm 中文官网") 安装依赖和运行项目脚本。

下文默认你熟悉这些工具的基本用法，也了解 HTTP 请求、响应和 JSON。遇到表单绑定、开发代理或路由挂载等细节，可以按正文里的链接查阅相应文档。

## 预置测试账号

下面的代码实现单次凭证验证。服务端预置了几条测试账号，页面侧栏展示其中一组，方便直接试用。

```ts
const users: User[] = [
  {
    id: "1001",
    username: "小黑卷",
    password: "pwd1001",
  },
  // ...其余测试账号
];
```

登录时按 `username` 找账号，验证通过后返回的 `id` 用于关联笔记。这里的明文密码是本地测试数据。

## 用 Vue 提交凭证

表单用 [v-model](https://cn.vuejs.org/guide/essentials/forms "Vue 文档 · 表单输入绑定") 绑定输入，通过 [提交事件](https://cn.vuejs.org/guide/essentials/event-handling "Vue 文档 · 事件处理与修饰符") 调用 `handleLogin`，等待响应时禁用按钮。

```vue
<form @submit.prevent="handleLogin">
  <!-- ...标签和字段提示 -->
  <input
    id="username"
    v-model.trim="username"
    autocomplete="username"
    required
  />
  <input
    id="password"
    v-model="password"
    type="password"
    autocomplete="current-password"
    required
  />
  <button type="submit" :disabled="loading">
    {{ loading ? "正在验证…" : "登录" }}
  </button>
</form>
```

[fetch](https://developer.mozilla.org/zh-CN/docs/Web/API/Fetch_API/Using_Fetch "MDN · 使用 Fetch 发送请求和读取响应") 把两个字段作为 JSON 提交。

```ts
if (loading.value) {
  return;
}
loading.value = true;
// ...清空上一次提交的提示和结果

const response = await fetch("/api/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    username: username.value,
    password: password.value,
  }),
});
```

## 用 Vite 转发开发请求

开发时，Vite 的 [server.proxy](https://cn.vite.dev/config/server-options#server-proxy "Vite 文档 · 开发服务器代理配置") 把 `/api` 请求转发给 Hono，前端直接使用相对路径 `/api/login`。

```ts
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.LOGIN_SERVER_PORT ?? "7890"}`,
        changeOrigin: true,
      },
    },
  },
});
```

```mermaid
sequenceDiagram
    actor User as 使用者
    participant Vue as Vue 页面
    participant Vite as Vite 开发服务器
    participant Hono as Hono 登录接口
    User->>Vue: 提交用户名和密码
    Vue->>Vue: 显示正在验证，禁用按钮
    Vue->>Vite: POST /api/login，提交 JSON
    Vite->>Hono: 转发到 7890 端口
    Hono-->>Vite: 返回 HTTP 状态和 JSON
    Vite-->>Vue: 转回响应
    Vue-->>User: 显示验证结果，恢复按钮
```

## 校验请求并核对密码

在 Hono 中，用 [route](https://hono.dev/docs/api/routing "Hono 文档 · 路由定义与分组") 把 `/api` 和 `/login` 两层前缀拼成接口地址。

```ts
// server/routers/index.ts
routers.route("/login", loginRoutes);

// server/index.ts
app.route("/api", routers);
```

客户端可以绕过表单直接调用接口。服务端通过 [ctx.req](https://hono.dev/docs/api/request "Hono 文档 · 读取请求头与请求体") 读取请求并检查格式，遇到无效输入就用 [ctx.json](https://hono.dev/docs/api/context "Hono 文档 · 构造 JSON 响应") 返回错误。

```ts
loginRouter.post("/", async (ctx) => {
  ctx.header("Cache-Control", "no-store");

  // ...检查媒体类型，类型不符时返回 415
  let body: unknown;
  try {
    body = await ctx.req.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    return ctx.json(
      { error: { code: "INVALID_JSON", message: "请求格式有误" } },
      400,
    );
  }

  // ...检查 JSON 结构和字段，校验失败时返回 422
  // ...查找账号并比较密码
});
```

用户名去掉首尾空格后用于查找，密码按原样比较。通过后只返回账号 ID 和用户名。

```ts
const user = users.find((u) => u.username === username);

if (!user || user.password !== password) {
  return ctx.json(
    { error: { code: "INVALID_CREDENTIALS", message: "账号或密码错误" } },
    422,
  );
}

return ctx.json({ data: { user: { id: user.id, username: user.username } } });
```

```mermaid
flowchart TD
    Start["收到登录请求"] --> Media{"媒体类型是 JSON？"}
    Media -->|否| Unsupported["415 · 媒体类型错误"]
    Media -->|是| Parse{"请求体能解析吗？"}
    Parse -->|否| Invalid["400 · JSON 格式错误"]
    Parse -->|是| Fields{"账号和密码字段有效吗？"}
    Fields -->|否| Validation["422 · 字段校验失败"]
    Fields -->|是| Lookup["按用户名查找账号"]
    Lookup --> Verify{"找到账号且密码匹配？"}
    Verify -->|否| Denied["422 · 凭证校验失败"]
    Verify -->|是| Success["200 · 返回账号 ID 和用户名"]
```

## 登录接口的请求与响应

`POST /api/login` 接收 `Content-Type: application/json`，请求体包含两个非空字符串。用户名去掉首尾空白后须非空，密码按原样核对。

```json
{"username":"小黑卷","password":"pwd1001"}
```

凭证正确时，接口返回 `200 OK`，正文只包含账号 ID 和用户名。

```json
{"data":{"user":{"id":"1001","username":"小黑卷"}}}
```

字段错误和凭证错误都返回 `422`，前端用 `error.code` 区分。未知账号和密码错误使用相同的响应，避免通过错误提示暴露账号是否存在。

```json
{"error":{"code":"INVALID_CREDENTIALS","message":"账号或密码错误"}}
```

字段校验失败时，可以在同一结构里附上 `error.fields`，供页面在对应输入框旁显示提示。例如，请求体缺少用户名时返回：

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请检查账号和密码",
    "fields": {"username":"请输入账号"}
  }
}
```

| 服务端遇到的情况 | HTTP 状态 | JSON 响应中的信息 |
|---|---|---|
| 账号和密码匹配 | `200` | `data.user` 包含 `id` 和 `username` |
| 缺少媒体类型或类型不受支持 | `415` | `UNSUPPORTED_MEDIA_TYPE` |
| 请求体为空或 JSON 无法解析 | `400` | `INVALID_JSON` |
| JSON 结构或字段不符合要求 | `422` | `VALIDATION_ERROR`，可附带 `error.fields` |
| 账号不存在或密码错误 | `422` | `INVALID_CREDENTIALS`，统一提示「账号或密码错误」 |
| 服务端遇到意外异常 | `500` | `INTERNAL_ERROR`，提示稍后重试 |

登录接口返回 JSON，并加上 `Cache-Control: no-store`，告诉缓存别保存这次验证的响应。成功响应没有 `Set-Cookie`。发生服务端异常时，页面收到通用提示，服务端仅记录失败事件。

## 显示结果并恢复表单

收到成功响应后，先确认账号 ID 和用户名都是字符串，再显示账号信息。失败时保留用户名、清空密码，方便重试。

```ts
try {
  // ...用 fetch 提交表单，拿到 response
  const res: LoginResponse | null = await response.json().catch(() => null);
  if (!response.ok) {
    errorMessage.value = res?.error?.message ?? "服务器响应异常，请稍后重试";
    if (res?.error?.code === "VALIDATION_ERROR") {
      fieldErrors.value = res.error.fields ?? {};
    }
    return;
  }
  const account = res?.data?.user;
  if (typeof account?.id !== "string" || typeof account.username !== "string") {
    errorMessage.value = "服务器响应格式异常";
    return;
  }
  user.value = account;
} catch {
  errorMessage.value = "网络请求失败，请稍后重试";
} finally {
  if (!user.value) {
    password.value = "";
  }
  loading.value = false;
}
```

凭证错误时，可以通过 [response.ok](https://developer.mozilla.org/zh-CN/docs/Web/API/Response/ok "MDN · 判断响应状态是否为 2xx") 判断请求结果。断网时，`fetch` 会抛出异常，由 `catch` 处理。

## 本地验证

本章快照基于源码提交 `b4d762b`，并支持用 `LOGIN_SERVER_PORT` 指定后端端口。

从仓库根目录进入第一章的快照目录，按章内锁文件安装依赖，然后启动服务端。

```sh
cd modules/login/stages/01-password-authentication
pnpm install --frozen-lockfile
pnpm server:dev
```

在另一个终端从仓库根目录进入同一目录，启动前端。

```sh
cd modules/login/stages/01-password-authentication
pnpm client:dev
```

快照的后端默认监听 `7890`。如果该端口已被主项目占用，两个终端分别运行 `LOGIN_SERVER_PORT=7891 pnpm server:dev` 和 `LOGIN_SERVER_PORT=7891 pnpm client:dev`，让 Vite 把请求转发到快照自己的服务端。

打开 Vite 打印的地址，在浏览器开发者工具的「网络」面板找到 `POST /api/login`，对照表单提示和响应。

| 账号 | 密码 | 在页面和网络面板里能看到什么 |
|---|---|---|
| 小黑卷 | `pwd1001` | 「账号密码验证通过」，响应是 `200`，账号 ID 是 `1001` |
| 小黑卷 | `wrong` | 「账号或密码错误」，响应是 `422 INVALID_CREDENTIALS` |
| 不存在的账号 | `pwd1001` | 提示、状态码和响应正文都与上一行相同 |

验证通过后刷新页面，成功提示会消失。这次验证的结果只存在当前组件里，刷新时会被清空。

## 小结

| 概念 | 在这次登录里做了什么 |
|---|---|
| 身份标识 | 用户名帮助服务端找到账号。记事本可以用账号 ID 记录笔记归属。 |
| 凭证 | 密码是事先与账号关联、可以由服务端核对的证据。 |
| 请求校验 | 检查请求能否按约定处理，包括 JSON 格式、字段类型和必填值。 |
| 身份认证 | 按用户名查找账号，再核对密码。验证通过后，接口返回这次认证对应的账号 ID。 |
| 登录状态 | 让服务端在后续请求中继续识别这个账号。本章只在当前页面展示验证结果，刷新后结果就会消失。 |

## 下一步

**让下一次请求认出同一个人**

认证成功后，服务端建立会话，并在响应中设置包含会话 ID 的 Cookie。下一次请求同一站点的接口时，浏览器会带上这个 Cookie，服务端就能找到已登录的账号。
