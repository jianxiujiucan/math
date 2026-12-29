const { generateQuestions } = require('../../utils/generator')
const { getToken } = require('../../utils/auth')
const { countOptions, opTypeOptions, operandOptions, rangeOptions } = require('../../utils/options')
const { saveQuizSession } = require('../../utils/quiz-session')

const mulDivTypes = ['mul', 'div', 'muldiv']
const twoOperandTypes = [...mulDivTypes, 'mixed']

Page({
  data: {
    countOptions,
    opTypeOptions,
    operandOptions,
    rangeOptions,
    rangeLabel: '计算结果范围',
    count: 10,
    opType: 'add',
    range: 20,
    operands: 2,
    carry: false,
    isAddSub: true,
    loggedIn: false,
  },

  onShow() {
    this.setData({ loggedIn: Boolean(getToken()) })
    const tabBar = this.getTabBar()
    if (tabBar) tabBar.refresh(this.route)
  },

  onCountChange(event) {
    this.setData({ count: Number(event.detail.value) })
  },

  onTypeChange(event) {
    const opType = event.detail.value
    const isAddSub = !mulDivTypes.includes(opType)
    const twoOperandsOnly = twoOperandTypes.includes(opType)
    const range = isAddSub ? this.data.range : 100
    this.setData({
      opType,
      isAddSub,
      range,
      rangeLabel: opType === 'mixed' ? '加减题结果范围' : '计算结果范围',
      operands: twoOperandsOnly ? 2 : this.data.operands,
      rangeOptions: rangeOptions.map((option) => ({
        ...option,
        label: !isAddSub && option.value === 100 ? '九九乘法表' : option.label,
        disabled: !isAddSub,
      })),
      operandOptions: operandOptions.map((option) => ({
        ...option,
        disabled: twoOperandsOnly && option.value === 3,
      })),
    })
  },

  onRangeChange(event) {
    if (mulDivTypes.includes(this.data.opType)) return
    this.setData({ range: Number(event.detail.value) })
  },

  onOperandsChange(event) {
    if (twoOperandTypes.includes(this.data.opType)) return
    this.setData({ operands: Number(event.detail.value) })
  },

  onCarryChange(event) {
    this.setData({ carry: event.detail.value.length > 0 })
  },

  start() {
    const isAddSub = !mulDivTypes.includes(this.data.opType)
    const twoOperandsOnly = twoOperandTypes.includes(this.data.opType)
    const config = {
      count: this.data.count,
      opType: this.data.opType,
      range: isAddSub ? this.data.range : 100,
      operands: twoOperandsOnly ? 2 : this.data.operands,
      carry: isAddSub && this.data.carry,
    }
    const questions = generateQuestions(config)
    if (!questions.length) {
      wx.showToast({ title: '当前条件无法出题，请调整设置', icon: 'none' })
      return
    }
    saveQuizSession({
      id: Date.now(),
      config,
      questions,
      current: 0,
      correct: 0,
      records: [],
      answer: '',
      answered: false,
      lastRight: false,
      wrong: false,
      mistakeMade: false,
      finished: false,
      durationMs: 0,
      saveState: 'guest',
    })
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  },

  goEntry() {
    wx.switchTab({ url: '/pages/entry/entry' })
  },
})
