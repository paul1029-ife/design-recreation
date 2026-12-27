---
title: Deals Reflow
slug: deals-reflow
category: layout
status: stable
---

## The problem

A table squeezed into a narrower space usually scrolls sideways or snaps to a
different layout. Either way you lose the row you were reading. Here each value
travels from its old place to its new one, so you can follow it across.

## Use cases

- A pipeline or CRM list in a resizable split view
- A table that shares the screen with a detail panel

**Not for:** production use as it stands. This is a showcase: the deals live in
the component and there is no props API yet.

## Installation

```bash
npm install motion lucide-react
```

Then copy `DealsReflow.tsx`.

## Usage

```tsx
import DealsReflow from "@/patterns/deals-reflow/DealsReflow";

<DealsReflow />;
```

It fills its container, up to the width you drag it to.

## API

None yet. To change the content, edit `GROUPS` at the top of the file. The
breakpoints, spring and stagger sit beside it under **Tuning**.

## Keyboard

| Key                 | Action                  |
| ------------------- | ----------------------- |
| `Tab`               | Focus the resize handle |
| `←` / `→`           | Widen or narrow by 16px |
| `Shift` + `←` / `→` | Widen or narrow by 80px |

## Accessibility

The handle is a focusable `role="separator"` that reports its width. Values
hidden in the current layout are `visibility: hidden`, so a screen reader never
hears both price formats.

Under `prefers-reduced-motion` the values ease straight to their new places,
with no overshoot, stagger, scale or blur.

Known limits: the rows are not marked up as a table, and the handle is 24px wide
rather than 44px. Containers under 300px have no room for the date, so it is
dropped.

## Performance

**Text moves by transform, never by layout.** Column positions are calculated
from the card width. When CSS grid placed them, the browser rounded each one to
a whole device pixel, and a slow, steady drag visibly stuttered.

**Crossing a breakpoint renders nothing.** It is an event the cells subscribe
to, not React state. Rendering and measuring every row froze the table for up
to 54ms just as the springs were starting; the longest task is now about 10ms.

**Each value keeps hold of its own animation.** Motion can lose track of an
animation that is replaced at the instant it finishes, which left avatars stuck
on screen after sweeping back and forth across a breakpoint.

The card's width is still a layout property, because resizing it is the
interaction.

## Source

The full component is [`DealsReflow.tsx`](./DealsReflow.tsx).

## Technologies

|           |                            |
| --------- | -------------------------- |
| Framework | React 19                   |
| Motion    | Motion 12 (`motion/react`) |
| Styling   | Tailwind CSS v4            |
| Icons     | `lucide-react`             |
| Types     | TypeScript 5.9, strict     |

## Credits

A recreation. The original post has not been linked yet.
