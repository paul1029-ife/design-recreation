import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Slug → demo component.
 *
 * Split out from `registry.ts` so that module stays metadata-only and
 * server-importable. Each demo is loaded with `next/dynamic`, so a page that
 * shows one pattern ships one pattern's JavaScript rather than the whole
 * library's.
 */
export const demos: Record<string, ComponentType> = {
  "splitting-accordion": dynamic(
    () => import("./splitting-accordion/SplittingAccordion.demo"),
  ),
  "inline-confirm": dynamic(
    () => import("./inline-confirm/InlineConfirm.demo"),
  ),
  "delete-with-undo": dynamic(
    () => import("./delete-with-undo/DeleteWithUndo.demo"),
  ),
  "split-actions": dynamic(() => import("./split-actions/SplitActions.demo")),
  "editable-label": dynamic(
    () => import("./editable-label/EditableLabel.demo"),
  ),
  "copy-feedback": dynamic(() => import("./copy-feedback/CopyFeedback.demo")),
  "expanding-segments": dynamic(
    () => import("./expanding-segments/ExpandingSegments.demo"),
  ),
  "create-menu": dynamic(() => import("./create-menu/CreateMenu.demo")),
  "speed-dial": dynamic(() => import("./speed-dial/SpeedDial.demo")),
  "inline-overflow": dynamic(
    () => import("./inline-overflow/InlineOverflow.demo"),
  ),
  "inline-search": dynamic(() => import("./inline-search/InlineSearch.demo")),
  "invite-card": dynamic(() => import("./invite-card/InviteCard.demo")),
  "contextual-toolbar": dynamic(
    () => import("./contextual-toolbar/ContextualToolbar.demo"),
  ),
  "order-status": dynamic(() => import("./order-status/OrderStatus.demo")),
  "mode-switcher": dynamic(() => import("./mode-switcher/ModeSwitcher.demo")),
  "quick-select": dynamic(() => import("./quick-select/QuickSelect.demo")),
  "voice-transcript": dynamic(
    () => import("./voice-transcript/VoiceTranscript.demo"),
  ),
  "mega-nav": dynamic(() => import("./mega-nav/MegaNav.demo")),
  "command-palette": dynamic(
    () => import("./command-palette/CommandPalette.demo"),
  ),
  "deals-reflow": dynamic(() => import("./deals-reflow/DealsReflow.demo")),
};

export function getDemo(slug: string): ComponentType | undefined {
  return demos[slug];
}
