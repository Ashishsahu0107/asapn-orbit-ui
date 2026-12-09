# @asapn/react

Accessible and reusable React components for ASAPN UI, powered by `@asapn/core` styles and `@asapn/tokens`.

## Installation

```bash
npm install @asapn/react @asapn/core
```

Import the core stylesheet once in your application entry point (e.g. `globals.css` or `main.tsx`):

```tsx
import "@asapn/core/styles.css";
import { Button, Card, Input } from "@asapn/react";
```

## Subpath Imports

Every component can also be imported directly for granular bundling:

```tsx
import { Button } from "@asapn/react/button";
import { Modal, ModalHeader, ModalContent, ModalFooter } from "@asapn/react/modal";
import { DatePicker } from "@asapn/react/date-picker";
```

## React Server Components (RSC)

- **Server-compatible**: `Badge`, `Card` (non-interactive), `Progress`, `Skeleton`, `Spinner`.
- **Client Components (`"use client"`)**: Interactive stateful components including `Accordion`, `Alert`, `Avatar`, `Breadcrumb`, `Button`, `Calendar`, `Checkbox`, `CommandPalette`, `DatePicker`, `DropdownMenu`, `Input`, `Modal`, `NotificationCenter`, `Pagination`, `Popover`, `Radio`, `Select`, `Switch`, `Tabs`, `Textarea`, `TimePicker`, `Toast`/`Toaster`, and `Tooltip`.
