<script setup lang="ts">
import { ref } from "vue";

interface User {
  id: string;
  username: string;
}
interface LoginResponse {
  data?: { user: User };
  error?: {
    code: string;
    message: string;
    fields?: Partial<Record<"username" | "password", string>>;
  };
}

const username = ref("");
const password = ref("");

const loading = ref(false);
const errorMessage = ref("");
const fieldErrors = ref<
  NonNullable<NonNullable<LoginResponse["error"]>["fields"]>
>({});

const user = ref<User | null>(null);

async function handleLogin() {
  if (loading.value) {
    return;
  }
  loading.value = true;
  errorMessage.value = "";
  fieldErrors.value = {};
  user.value = null;

  try {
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
}
</script>

<template>
  <main class="login-page">
    <div class="login-layout">
      <aside class="demo-panel" aria-labelledby="demo-title">
        <p class="brand">Person Lab</p>
        <div class="demo-content">
          <h1 id="demo-title">登录演示</h1>
          <p>用这组测试凭证体验一次账号密码验证。</p>
          <dl class="demo-credentials">
            <div>
              <dt>测试账号</dt>
              <dd>小黑卷</dd>
            </div>
            <div>
              <dt>测试密码</dt>
              <dd><code>pwd1001</code></dd>
            </div>
          </dl>
        </div>
      </aside>

      <section class="form-panel" aria-labelledby="login-title">
        <h2 id="login-title">账号登录</h2>

        <form class="login-form" :aria-busy="loading" @submit.prevent="handleLogin">
          <div class="field">
            <label for="username">账号</label>
            <input
              id="username"
              v-model.trim="username"
              autocomplete="username"
              placeholder="输入账号"
              :aria-invalid="fieldErrors.username ? true : undefined"
              :aria-describedby="fieldErrors.username ? 'username-error' : undefined"
              required
            />
            <p v-if="fieldErrors.username" id="username-error" class="field-error">
              {{ fieldErrors.username }}
            </p>
          </div>

          <div class="field">
            <label for="password">密码</label>
            <input
              id="password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              placeholder="输入密码"
              :aria-invalid="fieldErrors.password ? true : undefined"
              :aria-describedby="fieldErrors.password ? 'password-error' : undefined"
              required
            />
            <p v-if="fieldErrors.password" id="password-error" class="field-error">
              {{ fieldErrors.password }}
            </p>
          </div>

          <button type="submit" :disabled="loading">
            {{ loading ? "正在验证…" : "登录" }}
          </button>
        </form>

        <p v-if="errorMessage" class="feedback feedback-error" role="alert">
          {{ errorMessage }}
        </p>

        <div v-if="user" class="feedback feedback-success" role="status">
          <p class="feedback-title">账号密码验证通过</p>
          <dl class="account-details">
            <div>
              <dt>用户 ID</dt>
              <dd>{{ user.id }}</dd>
            </div>
            <div>
              <dt>账号</dt>
              <dd>{{ user.username }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  </main>
</template>

<style>
:root {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC",
    "Microsoft YaHei", sans-serif;
  color: #172f29;
  background: #edf2eb;
  font-synthesis: none;
  line-height: 1.5;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
}

.login-page {
  display: grid;
  min-height: 100vh;
  min-height: 100svh;
  place-items: center;
  padding: clamp(16px, 5vw, 64px);
}

.login-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
  width: min(100%, 880px);
  overflow: hidden;
  border: 1px solid #d6e0d7;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 24px 64px rgb(23 47 41 / 10%);
}

.demo-panel {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 48px;
  padding: clamp(28px, 5vw, 56px);
  color: #f7fbf6;
  background: radial-gradient(ellipse at 100% 0%, #356452 0%, #183d33 72%);
}

.brand {
  margin: 0;
  color: #d3e6d9;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.demo-content h1 {
  margin: 0 0 12px;
  font-size: clamp(34px, 5vw, 56px);
  font-weight: 750;
  line-height: 1.1;
}

.demo-content > p {
  margin: 0;
  color: #d3e6d9;
}

.demo-credentials {
  display: grid;
  gap: 12px;
  margin: 28px 0 0;
  padding: 18px;
  border: 1px solid rgb(247 251 246 / 28%);
  border-radius: 14px;
  background: rgb(247 251 246 / 8%);
}

.demo-credentials div,
.account-details div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 12px;
}

.demo-credentials dt {
  color: #d3e6d9;
  font-size: 14px;
}

.demo-credentials dd,
.account-details dd {
  margin: 0;
  font-weight: 650;
}

.form-panel {
  padding: clamp(28px, 6vw, 64px);
}

.form-panel h2 {
  margin: 0 0 28px;
  font-size: clamp(26px, 4vw, 34px);
  line-height: 1.2;
}

.login-form,
.field {
  display: grid;
}

.login-form {
  gap: 20px;
}

.field {
  gap: 8px;
}

.field label {
  font-size: 14px;
  font-weight: 650;
}

.field input,
.login-form button {
  width: 100%;
  min-height: 48px;
  border-radius: 10px;
  font: inherit;
}

.field input {
  padding: 10px 14px;
  border: 1px solid #aebfb4;
  color: #172f29;
  background: #fcfdfb;
}

.field input::placeholder {
  color: #65796e;
}

.field input[aria-invalid="true"] {
  border-color: #aa382f;
}

.field input:focus-visible,
.login-form button:focus-visible {
  outline: 2px solid #2e745b;
  outline-offset: 3px;
}

.login-form button {
  margin-top: 4px;
  padding: 10px 16px;
  border: 0;
  color: #fff;
  background: #205743;
  cursor: pointer;
  font-weight: 700;
}

.login-form button:hover:not(:disabled) {
  background: #174433;
}

.login-form button:disabled {
  color: #f3faf5;
  background: #597468;
  cursor: wait;
}

.field-error {
  margin: 0;
  color: #942f27;
  font-size: 14px;
}

.feedback {
  margin: 20px 0 0;
  padding: 14px 16px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.feedback-error {
  border-color: #f0c3bc;
  color: #8d3029;
  background: #fff4f1;
}

.feedback-success {
  border-color: #b7d7c3;
  color: #1d5b3e;
  background: #edf8ef;
}

.feedback-title {
  margin: 0 0 8px;
  font-weight: 700;
}

.account-details {
  display: grid;
  gap: 4px;
  margin: 0;
}

@media (max-width: 700px) {
  .login-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .demo-panel {
    gap: 22px;
  }

  .demo-credentials {
    margin-top: 18px;
    padding: 12px 14px;
  }
}
</style>
