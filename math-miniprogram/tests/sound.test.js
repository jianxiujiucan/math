const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')

const soundPath = path.resolve(__dirname, '../utils/sound.js')

test('正误提示音使用压缩后的 MP3 文件并复用播放器', (t) => {
  const players = []
  global.wx = {
    createInnerAudioContext() {
      const player = {
        src: '',
        stop() {},
        play() {},
      }
      players.push(player)
      return player
    },
  }

  delete require.cache[soundPath]
  const sound = require(soundPath)
  t.after(() => {
    delete require.cache[soundPath]
    delete global.wx
  })

  sound.play('correct')
  sound.play('error')
  sound.play('correct')

  assert.deepEqual(players.map((player) => player.src), [
    '/assets/media/correct.mp3',
    '/assets/media/error.mp3',
  ])
})
