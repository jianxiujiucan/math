<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import LoginForm from "@/components/LoginForm.vue";
import RegisterForm from "@/components/RegisterForm.vue";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const tab = ref<"login" | "register">(
  route.query.tab === "register" ? "register" : "login"
);

// 已登录用户不再停留欢迎页，统一进入答题设置；保留成绩保存后的回跳。
watch(
  () => auth.state.user,
  (user) => {
    if (!user) return;
    const redirect =
      typeof route.query.redirect === "string"
        ? route.query.redirect
        : "/setup";
    void router.replace(redirect);
  },
  { immediate: true }
);

function switchTab(t: "login" | "register") {
  tab.value = t;
  router.replace({
    query: { ...route.query, tab: t === "login" ? undefined : "register" },
  });
}
</script>

<template>
  <header class="entry-hero">
    <div class="entry-kicker"><span></span>DAILY MATH CLUB</div>
    <h1 class="sr-only">速算挑战</h1>
    <div class="entry-art-wrap"></div>
  </header>

  <div v-if="!auth.state.user" class="login">
    <div class="auth-tabs">
      <button
        type="button"
        class="auth-tab"
        :class="{ active: tab === 'login' }"
        @click="switchTab('login')"
      >
        登录
      </button>
      <button
        type="button"
        class="auth-tab"
        :class="{ active: tab === 'register' }"
        @click="switchTab('register')"
      >
        注册
      </button>
    </div>
    <LoginForm v-if="tab === 'login'" @switch="switchTab('register')" />
    <RegisterForm v-else @switch="switchTab('login')" />
  </div>

  <div v-if="!auth.state.user" class="guest-row">
    <button class="guest-btn" @click="router.push('/setup')">
      <span>访客模式，先试一试</span><span aria-hidden="true">→</span>
    </button>
  </div>
  <p class="entry-footer">适合小学一、二年级 · 每天进步一点点</p>
</template>

<style scoped lang="scss">
@use "../styles/variables" as *;

.entry-hero {
  position: relative;
  padding-top: 0.04rem;
  display: flex;
  flex-direction: column;
}

.entry-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.07rem;
  margin: 0 0 0.1rem 0.06rem;
  color: $primary;
  font-family: "Arial Rounded MT Bold", Arial, sans-serif;
  font-size: 0.1rem;
  font-weight: 800;
  letter-spacing: 0.1rem;

  span {
    width: 0.09rem;
    height: 0.09rem;
    border-radius: 50%;
    background: $yellow;
    box-shadow: 0.12rem 0 0 $teal;
  }
}

.entry-art-wrap {
  background: url("@/assets/img/background.png") no-repeat center;
  height: 1.7rem;
  background-size: 100% auto;
}

.entry-art {
  display: block;
  width: 100%;
  height: auto;
}

.entry-intro {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.1rem;
  padding: 0.15rem 0.08rem 0.2rem;
}

.brand-slogan {
  color: $text-main;
  font-size: 0.15rem;
  font-weight: 700;
}

.entry-tags {
  display: flex;
  flex: none;
  gap: 0.06rem;

  span {
    padding: 0.04rem 0.08rem;
    border-radius: 0.12rem;
    font-size: 0.09rem;
    font-weight: 700;
  }

  .tag-blue {
    background: $primary-light;
    color: $primary;
  }

  .tag-yellow {
    background: #fff3ce;
    color: #a87913;
  }
}

.login {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  margin: -0.06rem 0.04rem 0;
  padding: 0.22rem;
  border: 0.03rem solid #fff;
  border-radius: 0.24rem;
  background: var(--m-cream);
  box-shadow: var(--m-card-shadow);
}

.entry-heading {
  position: relative;
  margin-bottom: 0.14rem;

  .eyebrow {
    margin-bottom: 0.02rem;
    color: $coral;
    font-size: 0.08rem;
    font-weight: 800;
    letter-spacing: 0.1rem;
  }

  h2 {
    color: $text-main;
    font-size: 0.24rem;
    line-height: 1.4;
  }

  p:last-child {
    margin-top: 0.03rem;
    color: $text-muted;
    font-size: 0.12rem;
    line-height: 1.6;
  }
}

.auth-tabs {
  display: flex;
  gap: 0.05rem;
  margin-bottom: 0.18rem;
  padding: 0.05rem;
  border-radius: 0.18rem;
  background: #f5f0e8;
}

.auth-tab {
  flex: 1;
  padding: 0.09rem 0;
  border: none;
  border-radius: 0.14rem;
  background: transparent;
  color: $text-muted;
  font-family: inherit;
  font-size: 0.14rem;
  font-weight: 600;
  cursor: pointer;

  &.active {
    background: #fff;
    color: $primary;
    font-weight: 800;
    box-shadow: 0 0.03rem 0.08rem rgba(119, 94, 58, 0.08);
  }
}

.guest-row {
  display: flex;
  justify-content: center;
  margin-top: 0.18rem;
}

.guest-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.16rem;
  padding: 0.1rem 0.18rem;
  border: 0.02rem solid #fff;
  border-radius: 0.22rem;
  background: rgba(255, 254, 251, 0.86);
  color: $primary;
  font-family: inherit;
  font-size: 0.12rem;
  font-weight: 700;
  box-shadow: 0 0.04rem 0 rgba(119, 94, 58, 0.06);
  cursor: pointer;

  span:last-child {
    color: $coral;
    font-size: 0.18rem;
    line-height: 1;
  }
}

.entry-footer {
  margin-top: auto;
  padding-top: 0.26rem;
  color: $text-muted;
  font-size: 0.1rem;
  text-align: center;
}

@media (max-width: 360px) {
  .entry-intro {
    align-items: flex-start;
    flex-direction: column;
  }

  .login {
    padding: 0.19rem;
  }
}
</style>
