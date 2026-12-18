import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildEpubBytes, epubFileName } from './epub.js'
import { crc32, createZip } from './zip.js'

const decoder = new TextDecoder()

function includesBytes(haystack, needle) {
  const target = new TextEncoder().encode(needle)
  outer: for (let index = 0; index <= haystack.length - target.length; index += 1) {
    for (let offset = 0; offset < target.length; offset += 1) {
      if (haystack[index + offset] !== target[offset]) continue outer
    }
    return true
  }
  return false
}

describe('crc32', () => {
  it('matches the standard reference checksum', () => {
    assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926)
    assert.equal(crc32(new Uint8Array()), 0)
  })
})

describe('createZip', () => {
  it('writes a stored archive with the expected signature and file names', () => {
    const bytes = createZip(
      [
        { name: 'mimetype', data: 'application/epub+zip' },
        { name: 'META-INF/container.xml', data: '<container/>' },
      ],
      { date: new Date('2026-01-02T03:04:06Z') },
    )

    assert.ok(bytes instanceof Uint8Array)
    assert.equal(decoder.decode(bytes.slice(0, 4)), 'PK\x03\x04')
    assert.ok(includesBytes(bytes, 'mimetype'))
    assert.ok(includesBytes(bytes, 'META-INF/container.xml'))
    assert.ok(includesBytes(bytes, 'application/epub+zip'))
    assert.equal(decoder.decode(bytes.slice(-22, -18)), 'PK\x05\x06')
  })
})

describe('buildEpubBytes', () => {
  it('requires at least one chapter', () => {
    assert.throws(() => buildEpubBytes({ chapters: [] }), /at least one chapter/i)
  })

  it('builds an EPUB archive with nav, package document and chapters', () => {
    const result = buildEpubBytes({
      title: 'Foco em ação',
      author: 'Ana Lima',
      language: 'pt-BR',
      chapters: [
        { label: 'Capítulo 1', title: 'Comece pelo essencial', html: '<p>Olá mundo</p>' },
        { label: 'Capítulo 2', title: 'Ritmo sustentável', html: '<p>Segundo capítulo</p>' },
      ],
      identifier: 'urn:uuid:test-id',
      modified: '2026-01-02T03:04:05Z',
    })

    assert.ok(result.bytes instanceof Uint8Array)
    assert.equal(result.chapters, 2)
    assert.ok(includesBytes(result.bytes, 'application/epub+zip'))
    assert.ok(includesBytes(result.bytes, 'OEBPS/content.opf'))
    assert.ok(includesBytes(result.bytes, 'OEBPS/nav.xhtml'))
    assert.ok(includesBytes(result.bytes, 'OEBPS/chapter-2.xhtml'))
    assert.ok(includesBytes(result.bytes, 'Foco em ação'))
    assert.ok(includesBytes(result.bytes, 'Comece pelo essencial'))
    assert.ok(includesBytes(result.bytes, 'urn:uuid:test-id'))
  })
})

describe('epubFileName', () => {
  it('slugifies accents and punctuation', () => {
    assert.equal(epubFileName('Meu E-book: Ação & Reação'), 'meu-e-book-acao-reacao.epub')
    assert.equal(epubFileName(''), 'ebook.epub')
    assert.equal(epubFileName('   '), 'ebook.epub')
  })
})
