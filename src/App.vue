<script setup>
const items = [
  { title: 'SCSS Variables', desc: 'Colors and spacing are defined as SCSS variables, compiled to literal values' },
  { title: 'Nesting and Mixins', desc: 'Nested selectors and @include\'s are flattened into pCSS' },
  { title: 'Autoprefixer', desc: 'Prefixes like -webkit-user-select are added automatically with PostCSS' },
  { title: 'Source Maps', desc: 'Browser devtools trace compiled CSS back to the original .scss files' },
]
</script>

<template>
  <div class="page">
    <header class="header">
      <h1 class="header__title">JB WS App test demo</h1>
      <p class="header__sub">SCSS -> CSS -> Autoprefixed -> Bundled</p>
    </header>

    <main class="cards">
      <article v-for="item in items" :key="item.title" class="card">
        <h2 class="card__title">{{ item.title }}</h2>
        <p class="card__desc">{{ item.desc }}</p>
      </article>
    </main>

    <footer class="footer">
      Built with Vue 3, Vite, SCSS and PostCSS autoprefixer
    </footer>
  </div>
</template>

<style lang="scss" scoped>
@use './styles/variables' as *;

.page {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;

  &__title {
    font-size: 1.75rem;
    margin-bottom: 0.25rem;
  }

  &__sub {
    color: $color-muted;
    font-size: 0.875rem;
  }
}

.cards {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, 1fr);
}

.card {
  background: $color-card;
  border: 1px solid $color-border;
  border-radius: $radius;
  padding: 1.25rem;
  transition: background 200ms ease;
  user-select: none;

  &:hover {
    background: $color-card-hover;
  }

  &__title {
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }

  &__desc {
    font-size: 0.8125rem;
    color: $color-muted;
    line-height: 1.5;
  }
}

.footer {
  @include flex-center;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid $color-border;
  font-size: 0.75rem;
  color: $color-muted;
}
</style>
