<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import homeIcon from "@/assets/img/icon/home.svg";
import rankingIcon from "@/assets/img/icon/ranking.svg";
import profileIcon from "@/assets/img/icon/profile.svg";

const route = useRoute();
const tabs = [
  { key: "home", label: "首页", to: "/setup", icon: homeIcon },
  { key: "leaderboard", label: "排行", to: "/leaderboard", icon: rankingIcon },
  { key: "profile", label: "我的", to: "/profile", icon: profileIcon },
];

// 个人中心详情页与答题流程分别归入“我的”和“首页”。
const active = computed(() => {
  if (route.path.startsWith("/leaderboard")) return "leaderboard";
  if (route.path.startsWith("/profile")) return "profile";
  if (
    route.path === "/" ||
    route.path.startsWith("/setup") ||
    route.path.startsWith("/quiz")
  )
    return "home";
  return "";
});
</script>

<template>
  <nav class="bottom-tabs" aria-label="主导航">
    <router-link
      v-for="tab in tabs"
      :key="tab.key"
      :to="tab.to"
      class="tab"
      :class="{ active: active === tab.key }"
      :aria-label="tab.label"
      :title="tab.label"
    >
      <img class="tab-icon" :src="tab.icon" :alt="tab.label" />
      <span class="tab-label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<style scoped lang="scss">
@use "../styles/variables" as *;

.bottom-tabs {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  width: 100%;
  border-top: 0.02rem solid rgba(255, 255, 255, 0.9);
  border-radius: 0.24rem 0.24rem 0 0;
  background: rgba(255, 254, 251, 0.94);
  backdrop-filter: blur(16px);
  box-shadow: 0 -0.06rem 0.2rem rgba(119, 94, 58, 0.08);
}

.tab {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.01rem;
  padding: 0.07rem 0 0.06rem;
  text-decoration: none;
  color: $text-muted;
}

.tab-icon {
  display: block;
  box-sizing: content-box;
  width: 0.26rem;
  height: 0.26rem;
  padding: 0.05rem;
  border-radius: 50%;
  opacity: 0.45;
  transition: opacity 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
}

.tab-label {
  font-size: 0.09rem;
  font-weight: 700;
}

.tab.active .tab-icon {
  background: var(--m-primary-light);
  opacity: 1;
  transform: translateY(-0.02rem);
}

.tab.active {
  color: $primary;
}

@media (min-width: 520px) {
  .bottom-tabs {
    max-width: 4.3rem;
  }
}
</style>
