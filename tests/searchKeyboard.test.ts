import { isTypeToSearchKey } from '../utils/searchKeyboard';

describe('isTypeToSearchKey', () => {
  describe('starts a type-to-search for single alphanumeric characters', () => {
    it.each(['k', 'a', 'z', 'K', 'A', 'Z', '2', '0', '9'])('returns true for %s', (key) => {
      expect(isTypeToSearchKey({ key })).toBe(true);
    });
  });

  describe('leaves named keys to their native button/navigation behavior', () => {
    it.each([
      'Enter',
      'Tab',
      'Escape',
      'Shift',
      'Alt',
      'Control',
      'Meta',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'Backspace',
      'Delete',
      'Home',
      'End',
      'PageUp',
      'PageDown',
      'CapsLock',
      'Dead',
      'Process',
      'Unidentified'
    ])('returns false for %s', (key) => {
      expect(isTypeToSearchKey({ key })).toBe(false);
    });

    it('returns false for Space so the button activates natively', () => {
      expect(isTypeToSearchKey({ key: ' ' })).toBe(false);
    });

    it('returns false for the slash shortcut key', () => {
      expect(isTypeToSearchKey({ key: '/' })).toBe(false);
    });

    it.each(['.', '-', '_', ',', '?', '!'])('returns false for punctuation %s', (key) => {
      expect(isTypeToSearchKey({ key })).toBe(false);
    });
  });

  describe('ignores modifier combinations and IME composition', () => {
    it('returns false for Ctrl+K (handled by the global shortcut)', () => {
      expect(isTypeToSearchKey({ key: 'k', ctrlKey: true })).toBe(false);
    });

    it('returns false for Cmd+K', () => {
      expect(isTypeToSearchKey({ key: 'k', metaKey: true })).toBe(false);
    });

    it('returns false for Alt combinations', () => {
      expect(isTypeToSearchKey({ key: 'a', altKey: true })).toBe(false);
    });

    it('returns false while composing text with an IME', () => {
      expect(isTypeToSearchKey({ key: 'k', isComposing: true })).toBe(false);
    });
  });
});
