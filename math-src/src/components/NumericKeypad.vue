<script setup lang="ts">
defineProps<{
  disabled: boolean;
  confirmDisabled: boolean;
  aboveTabs: boolean;
}>();

const emit = defineEmits<{
  digit: [digit: string];
  backspace: [];
  confirm: [];
}>();

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
</script>

<template>
  <div class="keypad-layout" :class="{ 'above-tabs': aboveTabs }">
    <div class="numeric-keypad" role="group" aria-label="数字小键盘">
      <button
        v-for="digit in digits"
        :key="digit"
        type="button"
        class="key"
        :disabled="disabled"
        @click="emit('digit', digit)"
      >
        {{ digit }}
      </button>
      <button
        type="button"
        class="key key-action"
        aria-label="删除一位"
        :disabled="disabled"
        @click="emit('backspace')"
      >
        删除
      </button>
      <button
        type="button"
        class="key"
        :disabled="disabled"
        @click="emit('digit', '0')"
      >
        0
      </button>
      <button
        type="button"
        class="key key-confirm"
        :disabled="disabled || confirmDisabled"
        @click="emit('confirm')"
      >
        确定
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/variables" as *;

.keypad-layout {
  --keypad-bottom: 0px;
  height: var(--m-keypad-height);
  flex-shrink: 0;

  &.above-tabs {
    --keypad-bottom: var(--m-bottom-tabs-space);
  }
}

.numeric-keypad {
  position: fixed;
  bottom: var(--keypad-bottom);
  left: 50%;
  transform: translateX(-50%);
  z-index: 15;
  width: 100%;
  max-width: 3.75rem;
  height: var(--m-keypad-height);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(4, 1fr);
  gap: 0.09rem;
  padding: 0.1rem 0.2rem 0.16rem;
  background: rgba(255, 248, 233, 0.86);
  backdrop-filter: blur(12px);
  box-shadow: none;
}

.key {
  min-width: 0;
  border: 0.03rem solid #fff;
  border-radius: 0.18rem;
  background: #fffefb;
  color: $text-main;
  font-family: "Arial Rounded MT Bold", "PingFang SC", sans-serif;
  font-size: 0.22rem;
  font-weight: 800;
  box-shadow: 0 0.05rem 0 #e8dfd1;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  transition: transform 0.1s ease, box-shadow 0.1s ease;

  &:nth-child(3n + 1) {
    color: $primary;
  }

  &:nth-child(3n + 2) {
    color: $teal;
  }

  &:nth-child(3n) {
    color: $purple;
  }

  &:active:not(:disabled) {
    transform: translateY(0.03rem);
    box-shadow: 0 0.02rem 0 #e8dfd1;
  }

  &:focus-visible {
    outline: 0.03rem solid $primary;
    outline-offset: -0.03rem;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.key-action {
  background: #fff0e9;
  color: $coral !important;
  font-size: 0.14rem;
  box-shadow: 0 0.05rem 0 #f1c9bb;
}

.key-confirm {
  background: $coral;
  color: #fff !important;
  font-size: 0.17rem;
  box-shadow: 0 0.05rem 0 #df6752;
}

@media (min-width: 520px) {
  .numeric-keypad {
    max-width: 4.3rem;
  }
}
</style>
