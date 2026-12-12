# ASAPN UI

A premium, minimal UI framework monorepo. This first milestone contains the Next.js documentation website foundation and homepage.

## Workspace structure

```text
asapn-ui/
├── apps/
│   └── docs/          # Next.js App Router website
├── packages/
│   ├── core/          # CSS engine (planned)
│   ├── react/         # React components (planned)
│   ├── tokens/        # Design tokens (planned)
│   └── icons/         # Icons (planned)
└── examples/
```

## Run locally

From the repository root:

```bash
npm install
npm run dev
```

Open https://asapn.netlify.app/

## Included in this milestone
- Responsive ASAPN UI homepage
- Light and dark theme toggle with saved preference
- Premium minimal visual system using CSS variables
- Documentation shell with a left sidebar
- Introduction page starter

## Next milestones
1. Implement the design-token package.
2. Build the class-based CSS engine in `packages/core`.
3. Build accessible React components in `packages/react`.
4. Add component documentation, live previews and copyable examples.
