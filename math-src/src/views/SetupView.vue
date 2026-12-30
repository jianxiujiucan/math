<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import { useRouter } from "vue-router";
import PillGroup, { type PillOption } from "@/components/PillGroup.vue";
import { useAuthStore } from "@/stores/auth";
import { useQuizStore } from "@/stores/quiz";
import { opTypeOptions } from "@/utils/options";
import type {
  CountOption,
  OperandCount,
  OpType,
  QuizConfig,
  RangeLimit,
} from "@/types/quiz";

const router = useRouter();
const auth = useAuthStore();
const store = useQuizStore();

const countOptions: PillOption<CountOption>[] = [
  { label: "10题", value: 10 },
  { label: "20题", value: 20 },
  { label: "50题", value: 50 },
  { label: "100题", value: 100 },
];

const baseRangeOptions: PillOption<RangeLimit>[] = [
  { label: "10以内", value: 10 },
  { label: "20以内", value: 20 },
  { label: "100以内", value: 100 },
];

const baseOperandOptions: PillOption<OperandCount>[] = [
  { label: "两个数", value: 2 },
  { label: "三个数", value: 3 },
];

// 默认值与原版本一致：10题 / 仅加法 / 20以内 / 两个数
const form = reactive<{
  count: CountOption;
  opType: OpType;
  range: RangeLimit;
  operands: OperandCount;
  carry: boolean;
}>({
  count: 10,
  opType: "add",
  range: 20,
  operands: 2,
  carry: false,
});

const mulDivTypes: OpType[] = ["mul", "div", "muldiv"];

// 进位/退位只对加减法有意义，乘除类型时隐藏该选项
const isAddSub = computed(() => !mulDivTypes.includes(form.opType));
const isMulDiv = computed(() => mulDivTypes.includes(form.opType));
const isTwoOperandsOnly = computed(
  () => isMulDiv.value || form.opType === "mixed"
);
const rangeLabel = computed(() =>
  form.opType === "mixed" ? "加减题结果范围" : "计算结果范围"
);

// 乘除类固定为九九乘法表，整个范围选项组不可编辑
const rangeOptions = computed<PillOption<RangeLimit>[]>(() =>
  baseRangeOptions.map((opt) => ({
    ...opt,
    label: isMulDiv.value && opt.value === 100 ? "九九乘法表" : opt.label,
    disabled: isMulDiv.value,
  }))
);

const operandOptions = computed<PillOption<OperandCount>[]>(() =>
  baseOperandOptions.map((opt) => ({
    ...opt,
    disabled: isTwoOperandsOnly.value && opt.value === 3,
  }))
);

// 纯乘除固定九九乘法表；所有含乘除的模式均固定为两个数
watch(
  () => form.opType,
  () => {
    if (isMulDiv.value) {
      form.range = 100;
    }
    if (isTwoOperandsOnly.value) {
      form.operands = 2;
    }
  }
);

function start() {
  const config: QuizConfig = {
    count: form.count,
    opType: form.opType,
    range: isMulDiv.value ? 100 : form.range,
    operands: isTwoOperandsOnly.value ? 2 : form.operands,
    carry: form.carry && isAddSub.value,
  };
  store.startQuiz(config);
  router.push("/quiz");
}
</script>

<template>
  <header class="setup-hero">
    <div class="setup-brand"></div>
    <div class="setup-greeting">
      <!-- <div>
        <h2>今天也要加油呀！</h2>
        <p>选好规则，开始今天的计算小挑战</p>
      </div>
      <div class="setup-stickers" aria-hidden="true">
        <span class="sticker-multiply">×</span>
        <span class="sticker-number">8</span>
      </div> -->
    </div>
  </header>

  <div class="card setup-card">
    <PillGroup v-model="form.count" :options="countOptions" label="题目数量" />
    <PillGroup
      v-model="form.opType"
      :options="opTypeOptions"
      label="运算类型"
    />
    <PillGroup
      v-model="form.range"
      :options="rangeOptions"
      :label="rangeLabel"
      :disabled="isMulDiv"
    />
    <PillGroup
      v-model="form.operands"
      :options="operandOptions"
      label="运算项个数"
    />

    <div v-show="isAddSub" class="option-group">
      <label class="checkbox-label" for="carry-checkbox">
        <input
          id="carry-checkbox"
          v-model="form.carry"
          class="checkbox-input"
          type="checkbox"
        />
        <span class="checkbox-control" aria-hidden="true">
          <svg
            v-if="form.carry"
            class="checkbox-check"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M3.2 8.2 6.6 11.4 12.8 4.7"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <span>进位 / 退位练习（加大出题概率）</span>
      </label>
    </div>

    <button class="primary-btn start-btn" @click="start">
      <span>开始挑战</span>
    </button>
    <div v-if="!auth.state.token" class="guest-back">
      <button type="button" class="link-btn" @click="router.push('/')">
        返回登录页
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "../styles/variables" as *;

.setup-hero {
  background: url("@/assets/img/background2.png") no-repeat center;
  background-size: 100% auto;
  height: 1.2rem;
}

.setup-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;

  h1 {
    margin: 0;
    font-size: 0.22rem;
    text-align: left;
  }
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 0.1rem;
}

.brand-eyebrow {
  margin-bottom: 0.01rem;
  color: $primary;
  font-size: 0.08rem;
  font-weight: 800;
  letter-spacing: 0.1rem;
}

.brand-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 0.46rem;
  height: 0.46rem;
  border: 0.04rem solid #fff;
  border-radius: 50%;
  background: $primary;
  color: #fff;
  font-family: "Arial Rounded MT Bold", Arial, sans-serif;
  font-size: 0.24rem;
  font-weight: 700;
  box-shadow: 0 0.04rem 0 #3689c1;
  transform: rotate(-8deg);
}

.brand-star {
  color: $yellow;
  font-size: 0.3rem;
  line-height: 1;
  text-shadow: 0 0.03rem 0 #e7b43c;
  transform: rotate(12deg);
}

.setup-greeting {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.26rem;

  h2 {
    color: $text-main;
    font-size: 0.25rem;
    line-height: 1.4;
  }

  p {
    margin-top: 0.05rem;
    color: $text-sub;
    font-size: 0.12rem;
  }
}

.setup-symbols {
  position: absolute;
  top: -0.02rem;
  right: 0.08rem;
  width: 0.86rem;
  height: 0.68rem;

  span {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-family: Inter, Arial, sans-serif;
    font-weight: 700;

    &:first-child {
      top: 0;
      right: 0;
      width: 0.44rem;
      height: 0.44rem;
      background: var(--m-cream);
      color: $primary;
      font-size: 0.22rem;
      transform: rotate(7deg);
    }

    &:last-child {
      bottom: 0;
      left: 0;
      width: 0.34rem;
      height: 0.34rem;
      background: #f7e7ed;
      color: #a5677e;
      font-size: 0.17rem;
      transform: rotate(-8deg);
    }
  }
}

.setup-stickers {
  position: relative;
  flex: none;
  width: 0.82rem;
  height: 0.66rem;

  span {
    position: absolute;
    display: grid;
    place-items: center;
    border: 0.04rem solid #fff;
    border-radius: 50%;
    font-family: "Arial Rounded MT Bold", Arial, sans-serif;
    font-weight: 800;
  }

  .sticker-multiply {
    top: 0;
    left: 0;
    width: 0.44rem;
    height: 0.44rem;
    background: $yellow;
    color: #fff;
    font-size: 0.26rem;
    box-shadow: 0 0.04rem 0 #e7b43c;
    transform: rotate(-10deg);
  }

  .sticker-number {
    right: 0;
    bottom: 0;
    width: 0.5rem;
    height: 0.5rem;
    background: $teal;
    color: #fff;
    font-size: 0.24rem;
    box-shadow: 0 0.04rem 0 #2c9e96;
    transform: rotate(8deg);
  }
}

.setup-card {
  padding: 0.2rem 0.22rem;
  border-radius: 0.24rem;

  :deep(.pill-group) {
    display: grid;
    gap: 0.07rem;
  }

  .option-group:nth-child(1) :deep(.pill-group) {
    grid-template-columns: repeat(4, 1fr);
  }

  .option-group:nth-child(2) :deep(.pill-group),
  .option-group:nth-child(3) :deep(.pill-group) {
    grid-template-columns: repeat(3, 1fr);
  }

  .option-group:nth-child(2) :deep(.pill:nth-child(7)) {
    grid-column: 1 / -1;
  }

  .option-group:nth-child(4) :deep(.pill-group) {
    grid-template-columns: repeat(2, 1fr);
  }

  :deep(.pill) {
    width: 100%;
    padding-right: 0.04rem;
    padding-left: 0.04rem;
    white-space: nowrap;
  }
}

.option-group {
  margin-bottom: 0.13rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.08rem;
  padding: 0.1rem 0.12rem;
  border: 0.01rem solid #f2e3b9;
  border-radius: 0.14rem;
  background: #fff9e8;
  font-size: 0.12rem;
  color: $text-main;
  cursor: pointer;
  user-select: none;
}

.checkbox-input {
  position: absolute;
  width: 0.01rem;
  height: 0.01rem;
  margin: 0;
  opacity: 0;
}

.checkbox-control {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 0.2rem;
  height: 0.2rem;
  border: 0.015rem solid #d9cdb8;
  border-radius: 0.055rem;
  background: #fff;
  color: $primary;
  transition: border-color 0.15s ease;
}

.checkbox-input:checked + .checkbox-control {
  border-color: $primary;
}

.checkbox-input:focus-visible + .checkbox-control {
  outline: 0.025rem solid #a9d5f5;
  outline-offset: 0.02rem;
}

.checkbox-check {
  width: 0.15rem;
  height: 0.15rem;
}

.start-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.12rem;
  margin-top: 0.06rem;
}

.guest-back {
  display: flex;
  justify-content: center;
  margin-top: 0.04rem;
  padding: 0.2rem 0 0;
  line-height: 1.4;

  .link-btn {
    min-height: 0;
    padding: 0;
    color: $text-muted;
    font-size: 0.12rem;
    line-height: 1.4;
  }
}

.setup-tip {
  align-self: center;
  margin-top: 0.2rem;
  padding: 0.08rem 0.16rem;
  border-radius: 0.18rem;
  background: #f7e7ed;
  color: #e45c94;
  font-size: 0.11rem;

  span {
    margin-right: 0.06rem;
    color: #a5677e;
    font-family: Inter, Arial, sans-serif;
    font-size: 0.13rem;
    font-weight: 700;
  }
}

@media (max-width: 360px) {
  .setup-greeting h2 {
    font-size: 0.22rem;
  }

  .setup-symbols {
    right: -0.04rem;
    transform: scale(0.84);
    transform-origin: right top;
  }
}
</style>
