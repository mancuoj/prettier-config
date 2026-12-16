# @mancuoj/prettier-config

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]

Modern, **ESM-only** [Prettier](https://prettier.io) configuration written in TypeScript — powered by [`@prettier/plugin-oxc`](https://github.com/oxc-project/oxc) and [`prettier-plugin-tailwindcss`](https://github.com/tailwindlabs/prettier-plugin-tailwindcss).

> **ESM-only** · Requires Node.js `>=22.18` · Prettier `>=3.8`

## Quick Start

Set up a project in one command (run in your project root):

```sh
pnpm dlx @mancuoj/prettier-config
```

Available CLI flags:

```sh
pnpm dlx @mancuoj/prettier-config --tailwind   # force-enable Tailwind CSS preset
pnpm dlx @mancuoj/prettier-config --config     # generate prettier.config.js using defineConfig()
pnpm dlx @mancuoj/prettier-config --help
```

It installs `prettier` and `@mancuoj/prettier-config` as dev dependencies, adds `"format": "prettier -w ."`, and wires up your Prettier config.

<details>
<summary>Manual install</summary>

```sh
pnpm i -D prettier @mancuoj/prettier-config
```

Add to `package.json`:

```json
{
  "scripts": {
    "format": "prettier -w ."
  },
  "prettier": "@mancuoj/prettier-config"
}
```

</details>

## Tailwind CSS

Tailwind CSS class sorting is **auto-enabled** whenever `tailwindcss` is installed in your project — no extra plugin install required. Utility helpers (`clsx`, `cn`, `cva`, `tv`, `tw`, `twMerge`) are sorted out of the box.

### Always-on preset (monorepos / root config)

```json
{
  "prettier": "@mancuoj/prettier-config/tailwind"
}
```

### Custom config & Tailwind v4 (`prettier.config.js` or `prettier.config.ts`)

```ts
import { defineConfig } from '@mancuoj/prettier-config'

export default defineConfig({
  tailwind: {
    // Point to your CSS entry file for Tailwind v4 custom @theme tokens
    stylesheet: './src/app/globals.css',
    functions: ['clsx', 'cn', 'cva', 'twMerge'],
  },
})
```

### Disabling plugins or adding your own

```ts
import { defineConfig } from '@mancuoj/prettier-config'

export default defineConfig({
  oxc: true,
  tailwind: false,
  plugins: ['prettier-plugin-astro'],
})
```

> When `tailwind` is enabled alongside custom `plugins`, `defineConfig()` automatically keeps `prettier-plugin-tailwindcss` **last** as required by Prettier, and merges your `overrides` after the built-in ignore rules.

## Defaults

| Option          | Value                            |
| --------------- | -------------------------------- |
| `semi`          | `false`                          |
| `singleQuote`   | `true`                           |
| `trailingComma` | `'all'`                          |
| `printWidth`    | `100`                            |
| JS/TS Parser    | `@prettier/plugin-oxc`           |
| Tailwind CSS    | Auto-detected (`tailwindcss`)    |
| Ignores         | Build outputs, caches, lockfiles |

## Development

```sh
pnpm build     # compile src/*.ts -> dist/ (ESM + .d.ts)
pnpm check     # build + oxlint + tsc + prettier --check + node --test + publint + attw
pnpm release   # bump version & tag via bumpp (npm publish runs in CI via Trusted Publishing)
```

## License

[MIT](https://github.com/mancuoj/prettier-config/blob/main/LICENSE) License © 2024-PRESENT [Mancuoj](https://github.com/mancuoj)

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@mancuoj/prettier-config?style=flat&colorA=18181b&colorB=1f6feb
[npm-version-href]: https://npmjs.com/package/@mancuoj/prettier-config
[npm-downloads-src]: https://img.shields.io/npm/dm/@mancuoj/prettier-config?style=flat&colorA=18181b&colorB=1f6feb
[npm-downloads-href]: https://npmjs.com/package/@mancuoj/prettier-config
[license-src]: https://img.shields.io/github/license/mancuoj/prettier-config.svg?style=flat&colorA=18181b&colorB=1f6feb
[license-href]: https://github.com/mancuoj/prettier-config/blob/main/LICENSE
