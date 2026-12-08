import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { ebookThemes, findTheme } from './generationOptions.js'
import { themePalettes } from './themePalettes.js'

const TEMPLATE_IDS = [
  'atlas',
  'mono',
  'prisma',
  'noir',
  'vetor',
  'fauve',
  'catedra',
  'folha',
]

const templateSource = readFileSync(
  new URL('./templates.ts', import.meta.url),
  'utf8',
)

describe('ebookThemes', () => {
  it('ships the same eight templates as the landing gallery', () => {
    assert.deepEqual(
      ebookThemes.map((theme) => theme.id),
      TEMPLATE_IDS,
    )
    assert.deepEqual(Object.keys(themePalettes).sort(), [...TEMPLATE_IDS].sort())

    const landingIds = [
      ...templateSource.matchAll(/^    id: '([a-z]+)',$/gm),
    ].map((match) => match[1])

    assert.deepEqual(landingIds, TEMPLATE_IDS)
  })

  it('keeps unique ids and a complete configuration', () => {
    assert.equal(new Set(ebookThemes.map((theme) => theme.id)).size, 8)

    for (const theme of ebookThemes) {
      assert.ok(theme.label, `${theme.id} is missing a label`)
      assert.ok(theme.description, `${theme.id} is missing a description`)
      assert.match(theme.prompt, /^[A-Z][^:]+: .+/, `${theme.id} prompt`)
      assert.ok(theme.variant, `${theme.id} is missing a cover variant`)

      for (const token of ['background', 'ink', 'muted', 'accent']) {
        assert.match(
          theme.theme[token],
          /^#[0-9A-F]{6}$/i,
          `${theme.id}.${token}`,
        )
      }
    }
  })

  it('uses the shared palette for every cover', () => {
    for (const theme of ebookThemes) {
      const palette = themePalettes[theme.id]

      assert.deepEqual(theme.theme, {
        background: palette.background,
        ink: palette.ink,
        muted: palette.muted,
        accent: palette.accent,
      })
    }
  })

  it('still resolves the legacy ids used by saved e-books', () => {
    assert.equal(findTheme('modern').variant, 'grid')
    assert.equal(findTheme('minimal').theme.accent, '#3F5D4A')
    assert.equal(findTheme('elegant').variant, 'luxe')
    assert.equal(findTheme('creative').label, 'Criativo')
    assert.equal(findTheme('unknown-theme').id, 'atlas')
  })
})
