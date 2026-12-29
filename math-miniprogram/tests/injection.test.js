const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const readJson = (relativePath) =>
  JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'))

test('开启按需注入，并为页面自定义组件配置用时注入占位组件', () => {
  const app = readJson('app.json')
  assert.equal(app.lazyCodeLoading, 'requiredComponents')

  const pages = [
    'pages/quiz/quiz.json',
    'pages/setup/setup.json',
    'pages/leaderboard/leaderboard.json',
  ]
  for (const pagePath of pages) {
    const page = readJson(pagePath)
    for (const componentName of Object.keys(page.usingComponents || {})) {
      assert.equal(
        page.componentPlaceholder?.[componentName],
        'view',
        `${pagePath} 缺少 ${componentName} 的占位组件`
      )
    }
  }
})
