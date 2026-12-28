/**
 * @description Minimal shape of a keyboard event needed to decide whether a
 * key press should start a type-to-search.
 */
export interface TypeToSearchKeyEvent {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  isComposing?: boolean;
}

/**
 * @description Decide whether a key press on the focused search button
 * should open the search modal with that character as the initial query.
 *
 * Only a single alphanumeric character qualifies. Named keys such as
 * Enter, Tab, Escape, Shift or the arrow keys must keep their native
 * button and navigation behavior instead of being treated as typed
 * text, and modifier combinations (Ctrl/Cmd/Alt) belong to shortcuts
 * such as Ctrl/Cmd+K. Key presses during IME composition are ignored
 * so composing text does not trigger a search.
 *
 * @param {TypeToSearchKeyEvent} event - The keyboard event to classify
 * @returns {boolean} Whether the key press starts a type-to-search
 */
export function isTypeToSearchKey(event: TypeToSearchKeyEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
    return false;
  }

  return /^[a-zA-Z0-9]$/.test(event.key);
}
