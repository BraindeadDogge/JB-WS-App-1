# JB WS App test demo - CSS Transform

A minimal Vue 3 with Vite project demonstrating how authored SCSS is transformed into final browser CSS during build, with source maps

## Setup

```bash
pnpm install      # install dependencies
pnpm run dev      # dev server
```

```bash
pnpm install
pnpm run build    # production build
pnpm run preview    # view prod build
```

## How CSS is transformed

The project uses SCSS as the authoring language and PostCSS with autoprefixer as a post processing step. During build, CSS goes through 3 stages:

1. **SCSS -> CSS** (Sass compiler, integrated in Vite) — variables (`$color-primary`) are resolved to literal values, nesting (`&__title`) becomes `.header__title`, mixins (`@include flex-center`) become inline, and `color.adjust()` calls are computed as well

2. **CSS -> Autoprefixed CSS** (PostCSS + Autoprefixer) — vendor prefixes are added where needed, for example `user-select: none` becomes `-webkit-user-select: none; -moz-user-select: none; user-select: none`

3. **Bundled output** (Vite/Rollup) — global styles and scoped component styles (which get `[data-v-*]` attribute) are all go into a single CSS file

Source maps are generated so browser DevTools can trace any rule back to the original `.scss` source

## Where to find generated CSS and Source Maps

After `npm run build`, look in `dist/assets/`:

- `index-*.css` — the compiled, autoprefixed, bundled CSS (compare with `.scss` to see the transformations)
- `index-*.css.map` — source map linking the CSS with the original `.scss` and `.vue` files
