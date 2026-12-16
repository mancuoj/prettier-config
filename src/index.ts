import { fileURLToPath } from 'node:url'
import { isPackageExists } from 'local-pkg'
import type { Config } from 'prettier'
import type { PluginOptions as TailwindPluginOptions } from 'prettier-plugin-tailwindcss'

export type PrettierConfig = Config & TailwindPluginOptions

export interface TailwindOptions {
  /**
   * Path to the CSS stylesheet used by Tailwind CSS (v4+).
   */
  stylesheet?: string
  /**
   * Path to the Tailwind config file (v3).
   */
  config?: string
  /**
   * List of custom function and tag names that contain classes.
   *
   * @default ['clsx', 'cn', 'cva', 'tv', 'tw', 'twMerge']
   */
  functions?: string[]
  /**
   * List of custom attributes that contain classes.
   */
  attributes?: string[]
  /**
   * Preserve whitespace around Tailwind classes when sorting.
   *
   * @default false
   */
  preserveWhitespace?: boolean
  /**
   * Preserve duplicate classes inside a class list when sorting.
   *
   * @default false
   */
  preserveDuplicates?: boolean
}

export interface DefineConfigOptions extends PrettierConfig {
  /**
   * Enable `@prettier/plugin-oxc` for faster JS/TS parsing.
   *
   * @default true
   */
  oxc?: boolean
  /**
   * Enable `prettier-plugin-tailwindcss` class sorting.
   * Defaults to auto-detecting whether `tailwindcss` is installed in the project.
   */
  tailwind?: boolean | TailwindOptions
}

const OXC_PLUGIN = fileURLToPath(import.meta.resolve('@prettier/plugin-oxc'))
const TAILWIND_PLUGIN = fileURLToPath(import.meta.resolve('prettier-plugin-tailwindcss'))

export const DEFAULT_TAILWIND_FUNCTIONS: readonly string[] = [
  'clsx',
  'cn',
  'cva',
  'tv',
  'tw',
  'twMerge',
]

const DEFAULT_OVERRIDES: NonNullable<Config['overrides']> = [
  {
    files: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/temp/**',
      '**/.vitepress/cache/**',
      '**/.nuxt/**',
      '**/.next/**',
      '**/.turbo/**',
      '**/.react-router/**',
      '**/.vercel/**',
      '**/.changeset/**',
      '**/.idea/**',
      '**/.output/**',
      '**/.vite-inspect/**',
      '**/.svelte-kit/**',
      '**/.astro/**',
      '**/.wrangler/**',
      '**/.nx/**',
      '**/.parcel-cache/**',
      '**/.vinxi/**',
      '**/.nitro/**',
      '**/.tanstack/**',
      '**/.open-next/**',
      '**/storybook-static/**',

      // root directory
      'output/**',
      '__snapshots__/**',

      '**/CHANGELOG*.md',
      '**/*.min.*',
      '**/LICENSE*',
      '**/__snapshots__/**',
      '**/auto-import?(s).d.ts',
      '**/components.d.ts',
      '**/typed-router.d.ts',
      '**/package-lock.json',
      '**/pnpm-workspace.yaml',
      '**/pnpm-lock.yaml',
      '**/yarn.lock',
      '**/bun.lockb',
      '**/bun.lock',
      '**/deno.lock',
    ],
    options: {
      requirePragma: true,
    },
  },
]

/**
 * Create a Prettier configuration with optional Oxc parser and Tailwind CSS class sorting.
 */
export function defineConfig(options: DefineConfigOptions = {}): PrettierConfig {
  const {
    oxc = true,
    tailwind = isPackageExists('tailwindcss'),
    plugins: userPlugins = [],
    overrides: userOverrides = [],
    ...rest
  } = options

  const plugins: NonNullable<Config['plugins']> = []

  if (oxc) {
    plugins.push(OXC_PLUGIN)
  }

  for (const plugin of userPlugins) {
    if (plugin !== OXC_PLUGIN && plugin !== TAILWIND_PLUGIN) {
      plugins.push(plugin)
    }
  }

  const tailwindOptions: TailwindPluginOptions = {}

  if (tailwind) {
    // prettier-plugin-tailwindcss must always be loaded last
    plugins.push(TAILWIND_PLUGIN)
    tailwindOptions.tailwindFunctions = [...DEFAULT_TAILWIND_FUNCTIONS]

    if (typeof tailwind === 'object') {
      if (tailwind.stylesheet !== undefined) {
        tailwindOptions.tailwindStylesheet = tailwind.stylesheet
      }
      if (tailwind.config !== undefined) {
        tailwindOptions.tailwindConfig = tailwind.config
      }
      if (tailwind.functions !== undefined) {
        tailwindOptions.tailwindFunctions = tailwind.functions
      }
      if (tailwind.attributes !== undefined) {
        tailwindOptions.tailwindAttributes = tailwind.attributes
      }
      if (tailwind.preserveWhitespace !== undefined) {
        tailwindOptions.tailwindPreserveWhitespace = tailwind.preserveWhitespace
      }
      if (tailwind.preserveDuplicates !== undefined) {
        tailwindOptions.tailwindPreserveDuplicates = tailwind.preserveDuplicates
      }
    }
  }

  return {
    semi: false,
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 100,
    ...tailwindOptions,
    ...rest,
    overrides: [...DEFAULT_OVERRIDES, ...userOverrides],
    plugins,
  }
}

const config: PrettierConfig = defineConfig()
export default config
