# @asapn/tokens

Centralized design tokens for ASAPN UI — available as CSS custom properties, TypeScript/JavaScript constants, and JSON.

## CSS Usage

```css
@import "@asapn/tokens/css";
```

```css
.asapn-button {
  background: var(--asapn-primary);
  color: var(--asapn-text-inverse);
  border-radius: var(--asapn-radius-md);
}
```

## TypeScript / JavaScript Usage

```ts
import { colors, spacing, typography, breakpoints, shadows } from "@asapn/tokens";
```

## JSON Usage

```ts
import tokensJson from "@asapn/tokens/tokens.json";
```
