const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')

const componentPath = path.resolve(__dirname, '../components/pill-group/index.js')

test('整组禁用和单项禁用都不会触发选择事件', (t) => {
  let definition
  global.Component = (value) => { definition = value }
  delete require.cache[componentPath]
  require(componentPath)
  t.after(() => {
    delete require.cache[componentPath]
    delete global.Component
  })

  const events = []
  const component = {
    data: { disabled: true },
    triggerEvent(...args) { events.push(args) },
  }
  definition.methods.onSelect.call(component, {
    currentTarget: { dataset: { value: 100, disabled: false } },
  })
  assert.equal(events.length, 0)

  component.data.disabled = false
  definition.methods.onSelect.call(component, {
    currentTarget: { dataset: { value: 3, disabled: true } },
  })
  assert.equal(events.length, 0)
})
