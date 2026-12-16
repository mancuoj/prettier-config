#!/usr/bin/env node
import fsp from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { parseArgs, styleText } from 'node:util'
import { installPackage } from '@antfu/install-pkg'
import { isPackageExists } from 'local-pkg'

const PRETTIER_CONFIG_NAME = '@mancuoj/prettier-config'
const REQUIRED_PACKAGES = ['prettier', PRETTIER_CONFIG_NAME] as const

interface PackageJson {
  version?: string
  scripts?: Record<string, string>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  prettier?: string
}

async function readOwnVersion(): Promise<string> {
  const ownPkgPath = new URL('../package.json', import.meta.url)
  const pkg = JSON.parse(await fsp.readFile(ownPkgPath, 'utf-8')) as PackageJson
  return pkg.version ?? '0.0.0'
}

function buildHelpText(version: string): string {
  return `
${styleText('bold', `${PRETTIER_CONFIG_NAME} v${version}`)}

${styleText('cyan', 'Usage:')}
  pnpm dlx ${PRETTIER_CONFIG_NAME} [options]

${styleText('cyan', 'Options:')}
  -t, --tailwind   Force-enable Tailwind CSS class sorting
  -c, --config     Create a prettier.config.js using defineConfig()
  -v, --version    Show version number
  -h, --help       Show this help message
`.trim()
}

function buildConfigFile(tailwind: boolean): string {
  const options = tailwind ? '{ tailwind: true }' : ''
  return `import { defineConfig } from '${PRETTIER_CONFIG_NAME}'\n\nexport default defineConfig(${options})\n`
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      tailwind: { type: 'boolean', short: 't', default: false },
      config: { type: 'boolean', short: 'c', default: false },
      version: { type: 'boolean', short: 'v', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
  })

  if (values.help) {
    console.log(buildHelpText(await readOwnVersion()))
    return
  }

  if (values.version) {
    console.log(await readOwnVersion())
    return
  }

  const cwd = process.cwd()
  const pkgJsonPath = path.join(cwd, 'package.json')

  try {
    await fsp.access(pkgJsonPath)
  } catch {
    throw new Error('package.json not found in the current directory.')
  }

  const missingPkgs = REQUIRED_PACKAGES.filter((name) => !isPackageExists(name, { paths: [cwd] }))

  if (missingPkgs.length > 0) {
    console.log(styleText('cyan', `Installing dev dependencies: ${missingPkgs.join(', ')}`))
    await installPackage(missingPkgs, { dev: true, cwd })
    console.log(styleText('green', 'Packages installed.'))
  }

  const pkgContent = await fsp.readFile(pkgJsonPath, 'utf-8')
  const pkgJson = JSON.parse(pkgContent) as PackageJson
  const hasTailwind =
    values.tailwind ||
    Boolean(pkgJson.dependencies?.tailwindcss || pkgJson.devDependencies?.tailwindcss)

  pkgJson.scripts = pkgJson.scripts || {}
  pkgJson.scripts.format = 'prettier -w .'

  if (values.config) {
    const configPath = path.join(cwd, 'prettier.config.js')
    await fsp.writeFile(configPath, buildConfigFile(Boolean(values.tailwind)))
    console.log(styleText('cyan', 'Created prettier.config.js'))
  } else {
    pkgJson.prettier = values.tailwind ? `${PRETTIER_CONFIG_NAME}/tailwind` : PRETTIER_CONFIG_NAME
  }

  await fsp.writeFile(pkgJsonPath, `${JSON.stringify(pkgJson, null, 2)}\n`)
  console.log(styleText('green', 'Prettier setup complete!'))

  if (hasTailwind) {
    console.log(
      styleText(
        'dim',
        'Tailwind CSS detected — class sorting is enabled. For Tailwind v4 custom themes, pass tailwind: { stylesheet } via defineConfig().',
      ),
    )
  }
}

try {
  await main()
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(styleText('red', `\nError: ${message}`))
  process.exit(1)
}
