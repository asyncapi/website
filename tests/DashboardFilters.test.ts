import React, { type RefObject, useEffect, useRef, useState } from 'react';

import Filters, { useOutsideAlerter } from '../components/dashboard/table/Filters';

jest.mock('react', () => ({
  ...jest.requireActual<typeof React>('react'),
  useEffect: jest.fn(),
  useRef: jest.fn(),
  useState: jest.fn()
}));

jest.mock('@floating-ui/react', () => ({
  flip: jest.fn(),
  offset: jest.fn(),
  shift: jest.fn(),
  useFloating: jest.fn(() => ({
    x: 10,
    y: 20,
    strategy: 'absolute',
    refs: {
      setReference: jest.fn(),
      setFloating: jest.fn(),
      domReference: { current: null as Element | null }
    }
  }))
}));

jest.mock('../components/form/Select', () => ({
  __esModule: true,
  default: () => null
}));

const fireEvent = {
  mouseDown: (element: EventTarget): boolean => element.dispatchEvent(new Event('mousedown', { bubbles: true })),
  click: (element: EventTarget): boolean => element.dispatchEvent(new Event('click', { bubbles: true }))
};

interface MockDocumentType extends EventTarget {
  defaultView: { MouseEvent: typeof Event; Event: typeof Event };
  dispatchBubbledEvent: (event: Event, originalTarget: EventTarget) => void;
}

interface IMockDOMElement extends EventTarget {
  name: string;
  nodeType: number;
  children: IMockDOMElement[];
  parentElement: IMockDOMElement | null;
  ownerDocument: MockDocumentType;
  setParent: (parent: IMockDOMElement) => void;
  appendChild: (child: IMockDOMElement) => void;
  contains: (target: unknown) => boolean;
  dispatchEvent: (event: Event) => boolean;
}

class MockDOMElement extends EventTarget implements IMockDOMElement {
  name: string;

  nodeType = 1;

  children: IMockDOMElement[] = [];

  parentElement: IMockDOMElement | null = null;

  ownerDocument: MockDocumentType;

  constructor(name: string, ownerDocument: MockDocumentType) {
    super();
    this.name = name;
    this.ownerDocument = ownerDocument;
  }

  setParent(parent: IMockDOMElement): void {
    this.parentElement = parent;
  }

  appendChild(child: IMockDOMElement): void {
    this.children.push(child);
    child.setParent(this);
  }

  contains(target: unknown): boolean {
    if (!target || !(target instanceof MockDOMElement)) {
      return false;
    }

    if (target === this) {
      return true;
    }

    return this.children.some((child) => child.contains(target));
  }

  dispatchEvent(event: Event): boolean {
    const originalTarget =
      event.target && event.target !== this.ownerDocument ? (event.target as EventTarget) : (this as EventTarget);

    Object.defineProperty(event, 'target', { value: originalTarget, configurable: true });
    const result = super.dispatchEvent(event);

    if (event.bubbles) {
      if (this.parentElement) {
        this.parentElement.dispatchEvent(event);
      } else {
        this.ownerDocument.dispatchBubbledEvent(event, originalTarget);
      }
    }

    return result;
  }
}

/**
 * Creates a mock document instance capable of receiving bubbled DOM events
 */
function createMockDocument(): MockDocumentType {
  const doc = new EventTarget() as MockDocumentType;

  doc.defaultView = { MouseEvent: Event, Event };
  doc.dispatchBubbledEvent = (event: Event, originalTarget: EventTarget) => {
    Object.defineProperty(event, 'target', { value: originalTarget, configurable: true });
    doc.dispatchEvent(event);
  };

  return doc;
}

describe('Dashboard Filters Outside Click & Toggle Close', () => {
  let doc: MockDocumentType;
  let root: MockDOMElement;
  let triggerButton: MockDOMElement;
  let triggerIcon: MockDOMElement;
  let wrapperDiv: MockDOMElement;
  let popoverMenu: MockDOMElement;
  let popoverCloseButton: MockDOMElement;
  let outsideElement: MockDOMElement;
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

  beforeEach(() => {
    jest.clearAllMocks();
    doc = createMockDocument();
    root = new MockDOMElement('root', doc);
    triggerButton = new MockDOMElement('triggerButton', doc);
    triggerIcon = new MockDOMElement('triggerIcon', doc);
    wrapperDiv = new MockDOMElement('wrapperDiv', doc);
    popoverMenu = new MockDOMElement('popoverMenu', doc);
    popoverCloseButton = new MockDOMElement('popoverCloseButton', doc);
    outsideElement = new MockDOMElement('outsideElement', doc);

    triggerButton.appendChild(triggerIcon);
    popoverMenu.appendChild(popoverCloseButton);
    wrapperDiv.appendChild(popoverMenu);

    root.appendChild(triggerButton);
    root.appendChild(wrapperDiv);
    root.appendChild(outsideElement);

    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: doc
    });

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        innerWidth: 1024,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
      }
    });
  });

  afterEach(() => {
    if (originalDocument) {
      Object.defineProperty(globalThis, 'document', originalDocument);
    } else {
      Reflect.deleteProperty(globalThis, 'document');
    }

    if (originalWindow) {
      Object.defineProperty(globalThis, 'window', originalWindow);
    } else {
      Reflect.deleteProperty(globalThis, 'window');
    }
  });

  describe('useOutsideAlerter Hook Isolated Unit Tests', () => {
    const useMountedOutsideAlerter = () => {
      const setOpen = jest.fn<void, [boolean]>();
      const wrapperRef = { current: wrapperDiv as unknown as HTMLElement };
      const triggerRef: RefObject<Element | null> = { current: triggerButton as unknown as Element };
      let cleanupEffect: (() => void) | undefined;

      jest.mocked(useEffect).mockImplementation((effect) => {
        cleanupEffect = effect() || undefined;
      });

      useOutsideAlerter(wrapperRef, setOpen, triggerRef);

      return { setOpen, cleanup: () => cleanupEffect?.() };
    };

    it('closes menu when clicking an outside element', () => {
      const { setOpen, cleanup } = useMountedOutsideAlerter();

      fireEvent.mouseDown(outsideElement);

      expect(setOpen).toHaveBeenCalledTimes(1);
      expect(setOpen).toHaveBeenCalledWith(false);
      cleanup();
    });

    it('does NOT close menu when clicking inside the popover wrapper or trigger', () => {
      const { setOpen, cleanup } = useMountedOutsideAlerter();

      fireEvent.mouseDown(popoverMenu);
      fireEvent.mouseDown(triggerIcon);
      fireEvent.mouseDown(triggerButton);

      expect(setOpen).not.toHaveBeenCalled();
      cleanup();
    });

    it('does NOT close menu when clicking deeply nested popover content (e.g. Select options)', () => {
      const selectDropdown = new MockDOMElement('selectDropdown', doc);
      const selectOption = new MockDOMElement('selectOption', doc);

      popoverMenu.appendChild(selectDropdown);
      selectDropdown.appendChild(selectOption);

      const { setOpen, cleanup } = useMountedOutsideAlerter();

      fireEvent.mouseDown(selectOption);
      fireEvent.mouseDown(selectDropdown);
      fireEvent.mouseDown(popoverCloseButton);

      expect(setOpen).not.toHaveBeenCalled();
      cleanup();
    });

    it('removes the document mousedown listener upon cleanup', () => {
      const { setOpen, cleanup } = useMountedOutsideAlerter();

      cleanup();
      fireEvent.mouseDown(outsideElement);

      expect(setOpen).not.toHaveBeenCalled();
    });
  });

  describe('Realistic User Interaction Lifecycle (MouseDown -> Click)', () => {
    it('verifies first click opens, second click (mouseDown + click) cleanly closes, and outside click closes', () => {
      let open = false;
      const setOpen = (action: boolean | ((prev: boolean) => boolean)) => {
        open = typeof action === 'function' ? action(open) : action;
      };

      const wrapperRef = { current: wrapperDiv as unknown as HTMLElement };
      const triggerRef: RefObject<Element | null> = { current: triggerButton as unknown as Element };

      let cleanupHook: (() => void) | undefined;

      jest.mocked(useEffect).mockImplementation((effect) => {
        cleanupHook = effect() || undefined;
      });

      useOutsideAlerter(wrapperRef, setOpen, triggerRef);

      triggerButton.addEventListener('click', () => {
        setOpen((prev) => !prev);
      });

      popoverCloseButton.addEventListener('click', () => {
        setOpen(false);
      });

      // 1. Initial state: closed
      expect(open).toBe(false);

      // 2. First click on trigger button (mouseDown + click):
      fireEvent.mouseDown(triggerButton);
      fireEvent.click(triggerButton);
      expect(open).toBe(true);

      // 3. Second click on trigger button:
      // Browser fires mousedown on the icon child inside the trigger button first:
      fireEvent.mouseDown(triggerIcon);
      // Because triggerRef is excluded in useOutsideAlerter, open remains true during mousedown
      expect(open).toBe(true);
      // Browser fires click event on the button:
      fireEvent.click(triggerButton);
      // onClick handler cleanly toggles open from true to false:
      expect(open).toBe(false);

      // 4. Reopen the menu:
      fireEvent.mouseDown(triggerButton);
      fireEvent.click(triggerButton);
      expect(open).toBe(true);

      // 5. Interacting inside the popover menu does not close it:
      fireEvent.mouseDown(popoverMenu);
      expect(open).toBe(true);

      // 5b. Clicking deeply nested content (e.g. Select option) inside the popover does not close it:
      const selectOption = new MockDOMElement('selectOption', doc);

      popoverMenu.appendChild(selectOption);
      fireEvent.mouseDown(selectOption);
      expect(open).toBe(true);

      // 6. Clicking outside the menu and trigger closes the menu:
      fireEvent.mouseDown(outsideElement);
      expect(open).toBe(false);

      // 7. Reopen and close via the close button (X):
      fireEvent.mouseDown(triggerButton);
      fireEvent.click(triggerButton);
      expect(open).toBe(true);
      fireEvent.click(popoverCloseButton);
      expect(open).toBe(false);

      if (cleanupHook) cleanupHook();
    });
  });

  describe('Filters Component Integration Tests', () => {
    type SetOpenAction = boolean | ((prev: boolean) => boolean);

    it('initializes wrapperRef and passes refs.domReference to useOutsideAlerter', () => {
      let openState = false;
      const setOpenMock = jest.fn((updater: SetOpenAction) => {
        openState = typeof updater === 'function' ? updater(openState) : updater;
      });

      jest.mocked(useState).mockImplementation(((
        initialValue?: unknown
      ): [boolean, typeof setOpenMock] | [unknown, jest.Mock] => {
        if (typeof initialValue === 'boolean') {
          return [openState, setOpenMock];
        }

        return [initialValue, jest.fn()];
      }) as typeof useState);

      const wrapperRefInstance = { current: null as HTMLDivElement | null };

      jest.mocked(useRef).mockReturnValueOnce(wrapperRefInstance);

      let outsideEffectCleanup: (() => void) | undefined;

      jest.mocked(useEffect).mockImplementation((effect) => {
        const cleanup = effect();

        if (cleanup) outsideEffectCleanup = cleanup;
      });

      const element = Filters({
        issues: [],
        allIssues: [],
        selectedRepo: 'All',
        selectedArea: 'All',
        setSelectedRepo: jest.fn(),
        setSelectedArea: jest.fn()
      });

      expect(element).not.toBeNull();
      const children = React.Children.toArray(element.props.children);
      const buttonElement = children[0] as React.ReactElement<{
        onClick: () => void;
        'data-testid': string;
        ref: ReturnType<typeof jest.fn>;
      }>;

      expect(buttonElement.props['data-testid']).toBe('Filters-img-container');

      // Button ref is now refs.setReference directly (stable, no inline callback)
      const buttonRef = (buttonElement as unknown as { ref: unknown }).ref;

      expect(typeof buttonRef).toBe('function');

      // Simulate first click to open
      buttonElement.props.onClick();
      expect(setOpenMock).toHaveBeenCalledTimes(1);
      expect(openState).toBe(true);

      // Simulate second click to close (when open is true)
      buttonElement.props.onClick();
      expect(setOpenMock).toHaveBeenCalledTimes(2);
      expect(openState).toBe(false);

      if (outsideEffectCleanup) outsideEffectCleanup();
    });
  });
});
