const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')

const setupPath = path.resolve(__dirname, '../pages/setup/setup.js')

function loadSetup(t) {
  const storage = {}
  global.wx = {
    setStorageSync(key, value) { storage[key] = value },
    navigateTo() {},
    showToast() {},
  }
  let definition
  global.Page = (value) => { definition = value }

  delete require.cache[setupPath]
  require(setupPath)
  const page = {
    ...definition,
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(patch) { Object.assign(this.data, patch) },
  }
  t.after(() => {
    delete require.cache[setupPath]
    delete global.Page
    delete global.wx
  })
  return { page, storage }
}

for (const opType of ['mul', 'div', 'muldiv']) {
  test(`${opType} 固定九九乘法表和两个数，范围及三个数不可选`, (t) => {
    const { page, storage } = loadSetup(t)
    page.setData({ range: 20, operands: 3 })

    page.onTypeChange({ detail: { value: opType } })

    assert.equal(page.data.range, 100)
    assert.equal(page.data.operands, 2)
    assert.equal(page.data.rangeOptions[2].label, '九九乘法表')
    assert.ok(page.data.rangeOptions.every((option) => option.disabled))
    assert.equal(page.data.operandOptions[1].disabled, true)

    page.onRangeChange({ detail: { value: 20 } })
    page.onOperandsChange({ detail: { value: 3 } })
    assert.equal(page.data.range, 100)
    assert.equal(page.data.operands, 2)

    page.start()
    assert.equal(storage.math_current_quiz.config.range, 100)
    assert.equal(storage.math_current_quiz.config.operands, 2)
    assert.ok(storage.math_current_quiz.questions.every((question) => question.nums.length === 2))
  })
}

test('切回加减类型后恢复范围与三个数选项', (t) => {
  const { page } = loadSetup(t)
  page.onTypeChange({ detail: { value: 'mul' } })
  page.onTypeChange({ detail: { value: 'addsub' } })

  assert.ok(page.data.rangeOptions.every((option) => !option.disabled))
  assert.ok(page.data.operandOptions.every((option) => !option.disabled))
  page.onRangeChange({ detail: { value: 20 } })
  page.onOperandsChange({ detail: { value: 3 } })
  assert.equal(page.data.range, 20)
  assert.equal(page.data.operands, 3)
})

test('加减乘除混合保留范围和进位/退位，三个数置灰且固定两个数', (t) => {
  const { page, storage } = loadSetup(t)
  page.onTypeChange({ detail: { value: 'mixed' } })
  page.onRangeChange({ detail: { value: 20 } })
  page.onOperandsChange({ detail: { value: 3 } })
  page.onCarryChange({ detail: { value: ['carry'] } })
  page.start()

  assert.equal(page.data.isAddSub, true)
  assert.ok(page.data.rangeOptions.every((option) => !option.disabled))
  assert.equal(page.data.operandOptions[0].disabled, false)
  assert.equal(page.data.operandOptions[1].disabled, true)
  assert.equal(page.data.operands, 2)
  assert.equal(storage.math_current_quiz.config.opType, 'mixed')
  assert.equal(storage.math_current_quiz.config.range, 20)
  assert.equal(storage.math_current_quiz.config.operands, 2)
  assert.equal(storage.math_current_quiz.config.carry, true)
  assert.deepEqual(
    new Set(storage.math_current_quiz.questions.flatMap((question) => question.ops)),
    new Set(['+', '-', '×', '÷'])
  )
})
