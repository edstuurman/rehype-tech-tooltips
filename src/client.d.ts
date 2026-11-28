export interface InitTechTooltipsOptions {
  /**
   * CSS selector passed to `trigger.closest(...)` to constrain tooltip horizontal
   * placement within the reading container before clamping to the viewport.
   * Defaults to `'.border-beam-card, .prose, article, main'`.
   */
  containerSelector?: string;
}

/**
 * Initializes delegated interactive collision clamping, keyboard (`Tab` / `Escape`),
 * and touch tap-toggle handlers for `.tech-tooltip-wrapper` elements.
 * Automatically invoked when imported in a browser environment.
 */
export function initTechTooltips(options?: InitTechTooltipsOptions): void;

export default initTechTooltips;
