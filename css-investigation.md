# CSS Source Map Investigation

## Chosen Element

The first `<article class="card">` element ("SCSS Variables" card) gets styling from multiple sources: scoped component styles in `App.vue`, a global reset in `main.scss`, inherited properties from `body`, and vendor prefixes injected by Autoprefixer. Its final computed styles result from SCSS variable resolution, nesting compilation, mixin expansion, autoprefixer injection, and Vue scoped-selector rewriting

The investigation was performed using Chrome DevTools on the dev build (`pnpm run dev`), where `css.devSourcemap: true` brings inline source maps with full VLQ mappings. The production build is also used, for example in Breakdown Case 3

To verify per-declaration source mappings (which DevTools does not expose in the Styles panel), the inline base64-encoded source map was decoded using the `source-map` npm library with `originalPositionFor()` for each line of generated CSS

---

## Property 1: `background-color`

**Computed value (DevTools Computed tab):** `rgb(30, 41, 59)`

**Styles panel:** The matching rule is:

```css
.card[data-v-7a7a37b1] {
  background: #1e293b;
}
```

**Generated CSS location:** Compiled CSS, line 24

**Source map trace:** In the Styles panel, the block `.card[data-v-...]` shows link `App.vue:60` in the top right corner. So since DevTools doesn't show per-property source locations in the Styles panel, I've also wrote a decoder based on source map npm package, so decoding the source map programmatically confirms that line 24 (`background: #1e293b`) maps to `App.vue:61:2`. The authored SCSS at that location is:

```scss
  background: $color-card;
```

The variable `$color-card` is defined in `_variables.scss` line 5 as `#1e293b`. The Sass compiler resolved the variable to its literal value. The source map points to `App.vue:61` (where `$color-card` is used), not to `_variables.scss:5` (where the value is).

---

## Property 2: `user-select`

**Computed value (DevTools Computed tab):** `none`

**Styles panel:** 3 declarations appear in the same block:

```css
.card[data-v-7a7a37b1] {
  -webkit-user-select: none;
     -moz-user-select: none;
          user-select: none;
}
```

**Generated CSS location:** Compiled CSS, lines 29–31

**Source map trace:** The block link in the Styles panel shows `App.vue:60`, and also decoding the source map reveals that all 3 lines map to the same source:

```
Line 29 | -webkit-user-select: none;  -> App.vue:66:2
Line 30 |    -moz-user-select: none;  -> App.vue:66:2
Line 31 |         user-select: none;  -> App.vue:66:2
```

Only `user-select: none` was authored at `App.vue:66`. The `-webkit-` and `-moz-` prefixed lines were injected by Autoprefixer, which copied the source mapping from the original declaration to the injected ones. More on that in the Breakdown Case 1 below.

---

## Property 3: `box-sizing`

**Computed value (DevTools Computed tab):** `border-box`

**Styles panel:** The matching rule is:

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

**Generated CSS location:** This property comes from the global reset in `main.scss`, served as a separate CSS module. Its source map is separate from the `App.vue` component styles

**Source map trace:** The block link in the Styles panel shows `main.scss:3`. Clicking it opens `main.scss` at the `*` selector, so basically this is a straightforward case: the authored and generated CSS are almost identical, no vars, nesting, or prefixing

---

## Property 4: `color`

**Computed value (DevTools Computed tab):** `rgb(241, 245, 249)`

**Styles panel:** No `color` property is set directly on `.card`. DevTools shows the value as **inherited from `body`**:

```css
body {
  color: #f1f5f9;
}
```

**Generated CSS location:** Part of the `main.scss` compiled module.

**Source map trace:** In the Styles panel, the inherited `body` rule shows the link `main.scss:11`. Clicking it opens `main.scss` at the `body {` selector. The authored SCSS is:

```scss
  color: $color-text;
```

The variable `$color-text` is defined in `_variables.scss` line 7 as `#f1f5f9`. The source map points to `main.scss` (where `$color-text` is used), not to `_variables.scss` (where this value is defined). More on that in Breakdown Case 2 below

---

## Property 5: `display`

**Computed value (DevTools Computed tab) for `.footer`:** `flex`

(I've decided to analyze here the `<footer>` element instead of `.card`, because `.footer` uses the `flex-center` mixin which demonstrates a different tracing scenario)

**Styles panel:**

```css
.footer[data-v-7a7a37b1] {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

**Generated CSS location:** Compiled CSS, lines 46–48

**Source map trace:** The block link in the Styles panel shows `App.vue:84`, pointing to the `.footer {` selector. However, decoding the source map reveals something different for the individual properties:

```
Line 46 | display: flex;            -> _variables.scss:14:2
Line 47 | align-items: center;      -> _variables.scss:15:2
Line 48 | justify-content: center;  -> _variables.scss:16:2
Line 49 | margin-top: 2rem;         -> App.vue:86:2
```

The mixin-expanded properties (`display`, `align-items`, `justify-content`) map to the mixin definition in `_variables.scss` lines 14–16, while properties written directly in `.footer` (like `margin-top`) map to `App.vue`. The Sass compiler preserves where each property was actually defined, not where `@include` was called. More on that also in Breakdown Case 2 below

---

## 3 cases where source map tracing breaks down

### Breakdown Case 1: properties injected by autoprefixer are indistinguishable from authored ones

The generated CSS contains:

```
Line 29 | -webkit-user-select: none;  -> App.vue:66:2
Line 30 |    -moz-user-select: none;  -> App.vue:66:2
Line 31 |         user-select: none;  -> App.vue:66:2
```

All three lines map to `App.vue:66:2`. Only `user-select: none` was actually authored at that location, the `-webkit-` and `-moz-` prefixed lines were injected by Autoprefixer during the PostCSS stage, after Sass compilation. Autoprefixer copies the source mapping from the original declaration to the injected ones

**Why it breaks down:** The source map makes injected declarations look identical to authored ones - all 3 point to the same source line. If you look at the source map data, you cant tell which declaration was actually written and which was generated. The source map format has no way to mark a mapping as "generated by a plugin" for exmaple, and in DevTools this is even less visible since the Styles panel only shows one link per block

### Breakdown Case 2: variable resolution loses the value's origin

When DevTools shows `background: #1e293b` and the source map points to `App.vue:61`, the authored code at that location is `background: $color-card`. So if you want to understand why the value is `#1e293b`, you have to manually find the variable definition in `_variables.scss:5`. The source map cannot express this two-hop indirection: it maps the output to where the variable was used, not where the value was defined

This is a fundamental limitation: when `$color-card-hover` uses `color.adjust($color-card, $lightness: 5%)`, the computed value `rgb(38.59, 52.74, 75.90)` maps to `App.vue:69` where `background: $color-card-hover` is written, but the computation involved a function call on a variable defined in a different file. None of this chain is represented in the source map

**Why it breaks down:** Source maps are a position-to-position mapping format. They map a location in the output to a single location in the input. They cannot represent multi-step resolution — "this value came from a variable, which was computed by a function, both defined in a different file." The SCSS-to-CSS compilation collapses these indirections, and the source map only records the final usage site.

### Breakdown Case 3: production CSS source maps have empty mappings

The production build (`pnpm run build`) generates `dist/assets/index-*.css.map` with:

```json
{
  "version": 3,
  "sources": ["...main.scss", "...App.vue"],
  "mappings": ""
}
```

The `mappings` field is an empty string. The source map lists the correct source files but contains no actual mappings. This is because Vite does not natively produce CSS source maps for production builds, the `build.sourcemap: true` option only affects JS. The `vite-plugin-css-sourcemap` plugin adds the `sourceMappingURL` comment and `sources` + `sourcesContent` fields, but does not carry over the VLQ mappings from the Sass compilation stage

**Why it breaks down:** In dev mode, each CSS module is served individually with its own inline source map. In production, Vite concatenates all CSS modules into a single file, and this concatenation step removes the per module source maps. The community plugin can only partially reconstruct the output, it re-attaches source file references but not the positional mappings. As a result, opening the production build in DevTools shows the correct `.scss` source files in the Sources panel, but clicking a CSS rule in the Styles panel navigates to the bundled `.css` file rather than the original source
