export interface GetOverlayRootOptions {
  container?: HTMLElement | null;
  ownerDocument?: Document | null;
}

/**
 * Traverses an element's parent hierarchy,
 * including shadow hosts.
 */
function getComposedParent(
  element: Element,
): Element | null {
  if (element.assignedSlot) {
    return element.assignedSlot;
  }

  if (element.parentElement) {
    return element.parentElement;
  }

  const root = element.getRootNode();

  if ('host' in root) {
    return (root as ShadowRoot).host;
  }

  return null;
}

/**
 * Finds the nearest matching ancestor,
 * including the element itself.
 */
function findAncestor(
  element: Element | null | undefined,
  predicate: (element: Element) => boolean,
): Element | null {
  let current = element ?? null;

  const visited = new Set<Element>();

  while (current && !visited.has(current)) {
    visited.add(current);

    if (predicate(current)) {
      return current;
    }

    current = getComposedParent(current);
  }

  return null;
}

/**
 * Checks whether an element belongs to
 * another element's composed tree.
 */
function isWithin(
  element: Element,
  ancestor: Element,
): boolean {
  return (
    findAncestor(
      element,
      (candidate) => candidate === ancestor,
    ) !== null
  );
}

/**
 * Performs an HTMLElement check using
 * the element's own document realm.
 */
function isHTMLElement(
  element: Element | null | undefined,
): element is HTMLElement {
  const constructor =
    element?.ownerDocument.defaultView
      ?.HTMLElement;

  return (
    constructor !== undefined &&
    element instanceof constructor
  );
}

/**
 * Resolves an anchor's nearest open
 * native dialog.
 */
export function getOpenDialogAncestor(
  anchor: Element | null | undefined,
): HTMLDialogElement | null {
  const dialog = findAncestor(
    anchor,
    (element) =>
      element.tagName === 'DIALOG' &&
      element.hasAttribute('open'),
  );

  return dialog as HTMLDialogElement | null;
}

/**
 * Resolves the document associated with
 * an overlay and its anchor.
 */
function resolveDocument(
  anchor: HTMLElement | null | undefined,
  options: GetOverlayRootOptions,
): Document {
  const ownerDocument =
    anchor?.ownerDocument ??
    options.ownerDocument ??
    options.container?.ownerDocument ??
    (
      typeof document !== 'undefined'
        ? document
        : null
    );

  if (!ownerDocument) {
    throw new Error(
      'Cannot resolve an overlay root without a document.',
    );
  }

  return ownerDocument;
}

/**
 * Resolves an appropriate portal container.
 *
 * Existing getOverlayRoot(anchor) calls
 * remain supported.
 *
 * Call this only in a browser environment,
 * normally during a layout effect.
 */
export function getOverlayRoot(
  anchor?: HTMLElement | null,
  options: GetOverlayRootOptions = {},
): HTMLElement {
  const ownerDocument =
    resolveDocument(anchor, options);

  const dialog =
    getOpenDialogAncestor(anchor);

  const explicitContainer =
    options.container;

  // Honor explicit containers only when
  // they belong to the correct document
  // and remain within the active dialog scope.

  if (
    explicitContainer?.isConnected &&
    explicitContainer.ownerDocument === ownerDocument &&
    (
      dialog === null ||
      isWithin(explicitContainer, dialog)
    )
  ) {
    return explicitContainer;
  }

  // A product or application may designate
  // its own portal scope.

  const scopedRoot = findAncestor(
    anchor,
    (element) =>
      element.hasAttribute(
        'data-os-overlay-root',
      ),
  );

  if (
    isHTMLElement(scopedRoot) &&
    scopedRoot.isConnected &&
    scopedRoot.ownerDocument === ownerDocument &&
    (
      dialog === null ||
      isWithin(scopedRoot, dialog)
    )
  ) {
    return scopedRoot;
  }

  // Native dialog top-layer containment.

  if (
    dialog?.isConnected &&
    dialog.ownerDocument === ownerDocument
  ) {
    return dialog;
  }

  // Standard document-level portal.

  const body = ownerDocument.body;

  if (!body) {
    throw new Error(
      'Cannot resolve an overlay root before document.body exists.',
    );
  }

  return body;
}