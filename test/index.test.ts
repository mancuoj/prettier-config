import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import * as prettier from 'prettier'
import defaultConfig, { DEFAULT_TAILWIND_FUNCTIONS, defineConfig } from '../dist/index.js'
import tailwindConfig from '../dist/tailwind.js'

const execFileAsync = promisify(execFile)
const CLI_PATH = fileURLToPath(new URL('../dist/cli.js', import.meta.url))

describe('@mancuoj/prettier-config', () => {
  it('exports sensible base formatting options', () => {
    assert.equal(defaultConfig.semi, false)
    assert.equal(defaultConfig.singleQuote, true)
    assert.equal(defaultConfig.trailingComma, 'all')
    assert.equal(defaultConfig.printWidth, 100)
    assert.ok(Array.isArray(defaultConfig.plugins))
    assert.ok(
      defaultConfig.plugins.some(
        (plugin) => typeof plugin === 'string' && plugin.includes('@prettier/plugin-oxc'),
      ),
    )
  })

  it('formats TypeScript with @prettier/plugin-oxc', async () => {
    const input = 'const greet = (name: string): string => { return "hello " + name; };\n'
    const output = await prettier.format(input, {
      ...defaultConfig,
      filepath: 'example.ts',
    })
    assert.equal(output, "const greet = (name: string): string => {\n  return 'hello ' + name\n}\n")
  })

  it('sorts Tailwind classes with the /tailwind preset in JSX and utility functions', async () => {
    const input = `export function Button() {
  const cls = cn('px-4 py-2 text-white bg-blue-500 flex items-center')
  return <button className="p-4 flex items-center text-sm bg-black">{cls}</button>
}
`
    const output = await prettier.format(input, {
      ...tailwindConfig,
      filepath: 'Button.tsx',
    })

    assert.match(output, /cn\('flex items-center bg-blue-500 px-4 py-2 text-white'\)/)
    assert.match(output, /className="flex items-center bg-black p-4 text-sm"/)
  })

  it('always places prettier-plugin-tailwindcss last in plugins', () => {
    const customPlugin = 'prettier-plugin-custom'
    const config = defineConfig({
      tailwind: true,
      plugins: [customPlugin],
    })

    const plugins = config.plugins ?? []
    assert.equal(plugins.length, 3)
    assert.ok(typeof plugins[0] === 'string' && plugins[0].includes('@prettier/plugin-oxc'))
    assert.equal(plugins[1], customPlugin)
    assert.ok(typeof plugins[2] === 'string' && plugins[2].includes('prettier-plugin-tailwindcss'))
  })

  it('supports disabling oxc and tailwind and customizing tailwind options', () => {
    const minimal = defineConfig({ oxc: false, tailwind: false })
    assert.deepEqual(minimal.plugins, [])

    const customTw = defineConfig({
      tailwind: {
        stylesheet: './src/app.css',
        functions: [...DEFAULT_TAILWIND_FUNCTIONS, 'customCn'],
        preserveDuplicates: true,
      },
      overrides: [{ files: '*.md', options: { printWidth: 80 } }],
    })

    assert.equal(customTw.tailwindStylesheet, './src/app.css')
    assert.deepEqual(customTw.tailwindFunctions, [...DEFAULT_TAILWIND_FUNCTIONS, 'customCn'])
    assert.equal(customTw.tailwindPreserveDuplicates, true)
    assert.equal(customTw.overrides?.length, 2)
    assert.equal(customTw.overrides?.[1]?.files, '*.md')
  })

  it('supports CLI --help and --version flags', async () => {
    const help = await execFileAsync(process.execPath, [CLI_PATH, '--help'])
    assert.match(help.stdout, /--tailwind/)
    assert.match(help.stdout, /--config/)

    const version = await execFileAsync(process.execPath, [CLI_PATH, '--version'])
    assert.match(version.stdout.trim(), /^\d+\.\d+\.\d+/)
  })
})
