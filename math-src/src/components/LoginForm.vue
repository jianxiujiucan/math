<script setup lang="ts">
import { ref } from "vue";
import PasswordInput from "@/components/PasswordInput.vue";
import { useAuthStore } from "@/stores/auth";
import { ApiError } from "@/api/http";

// 切换到注册 tab（由父组件 EntryView 处理）
const emit = defineEmits<{ switch: [] }>();

const auth = useAuthStore();

const username = ref("");
const password = ref("");
const usernameErrorMsg = ref("");
const passwordErrorMsg = ref("");
const loading = ref(false);

async function submit() {
  usernameErrorMsg.value = username.value ? "" : "请输入用户名";
  passwordErrorMsg.value = password.value ? "" : "请输入密码";
  if (usernameErrorMsg.value || passwordErrorMsg.value) return;
  loading.value = true;
  try {
    await auth.login(username.value, password.value);
  } catch (e) {
    passwordErrorMsg.value =
      e instanceof ApiError ? e.message : "登录失败，请稍后再试";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="submit" class="login-form">
    <div class="form-item">
      <label class="form-label" for="login-username">用户名</label>
      <input
        id="login-username"
        v-model="username"
        class="text-input"
        :class="{ 'input-error': usernameErrorMsg }"
        type="text"
        autocomplete="username"
        placeholder="请输入用户名"
        @input="usernameErrorMsg = ''"
      />
      <div class="field-msg" role="alert">
        {{ usernameErrorMsg }}
      </div>
    </div>

    <div class="form-item">
      <label class="form-label" for="login-password">密码</label>
      <PasswordInput
        id="login-password"
        v-model="password"
        autocomplete="current-password"
        placeholder="请输入密码"
        :state="passwordErrorMsg ? 'error' : ''"
        @update:model-value="passwordErrorMsg = ''"
      />
      <div class="field-msg" role="alert">
        {{ passwordErrorMsg }}
      </div>
    </div>

    <button class="primary-btn" type="submit" :disabled="loading">
      {{ loading ? "登录中…" : "登 录" }}
    </button>
  </form>

  <p class="bottom-links">
    <button type="button" class="link-btn" @click="emit('switch')">
      没有账号？去注册
    </button>
    <router-link to="/forgot" class="link">忘记密码？</router-link>
  </p>
</template>

<style scoped lang="scss">
.bottom-links {
  display: flex;
  justify-content: space-between;
  margin-top: 0.16rem;
  font-size: 0.14rem;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.primary-btn {
  margin: 0.18rem 0 0;
}
</style>
