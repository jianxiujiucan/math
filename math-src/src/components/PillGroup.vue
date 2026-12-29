<script setup lang="ts" generic="T extends string | number">
export interface PillOption<T> {
  label: string;
  value: T;
  disabled?: boolean;
}

defineProps<{
  modelValue: T;
  options: PillOption<T>[];
  label?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: T];
}>();
</script>

<template>
  <div class="option-group" :class="{ 'is-disabled': disabled }">
    <div v-if="label" class="option-label">{{ label }}</div>
    <div class="pill-group">
      <button
        v-for="opt in options"
        :key="String(opt.value)"
        type="button"
        class="pill"
        :class="{
          active: opt.value === modelValue,
          'is-disabled': disabled || opt.disabled,
        }"
        :disabled="disabled || opt.disabled"
        @click="emit('update:modelValue', opt.value)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/variables" as *;

.option-group {
  margin-bottom: 0.13rem;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 0.06rem;
  font-size: 0.12rem;
  font-weight: 700;
  color: $text-main;
  margin-bottom: 0.08rem;
  transition: color 0.15s ease;

  &::before {
    content: "";
    width: 0.06rem;
    height: 0.06rem;
    border-radius: 50%;
    background: $yellow;
  }
}

.option-group.is-disabled .option-label {
  color: #9aa0a6;
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.07rem;
}

.pill {
  border: 0.02rem solid #ebe4d9;
  background: #fff;
  color: var(--m-text-sub);
  border-radius: 0.16rem;
  padding: 0.08rem 0.18rem;
  font-family: inherit;
  font-size: 0.13rem;
  font-weight: 600;
  box-shadow: 0 0.03rem 0 rgba(119, 94, 58, 0.07);
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;

  &:hover:not(:disabled):not(.active) {
    border-color: #b8dcef;
    color: $primary;
    transform: translateY(-0.01rem);
  }

  &:active {
    transform: scale(0.95);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;

    &:active {
      transform: none;
    }
  }

  &.active {
    border-color: $primary;
    background: $primary;
    color: #fff;
    font-weight: 800;
    box-shadow: 0 0.04rem 0 #3689c1;
  }

  &.is-disabled {
    border-color: #d0d4da;
    background: #e5e7eb;
    color: #9299a3;
    cursor: not-allowed;
    opacity: 1;
    font-weight: 400;

    &:active {
      transform: none;
    }
  }

  &.active.is-disabled {
    border-color: $primary;
    background: $primary;
    color: #fff;
    font-weight: 800;
    box-shadow: 0 0.04rem 0 #3689c1;
  }
}
</style>
