import {
  OverlayManager,
} from './OverlayManager';

/**
 * Each document has its own independent
 * overlay registry.
 *
 * WeakMap allows unused documents and
 * their managers to be garbage collected.
 */
const managers =
  new WeakMap<
    Document,
    OverlayManager
  >();

/**
 * Returns the overlay manager associated
 * with the supplied document.
 *
 * Creates one if it does not exist yet.
 */
export function getOverlayManager(
  ownerDocument?: Document | null,
): OverlayManager | null {
  const resolvedDocument =
    ownerDocument ??
    (
      typeof document !== 'undefined'
        ? document
        : null
    );

  if (!resolvedDocument) {
    return null;
  }

  const existing =
    managers.get(resolvedDocument);

  if (existing) {
    return existing;
  }

  const manager =
    new OverlayManager(
      resolvedDocument,
    );

  managers.set(
    resolvedDocument,
    manager,
  );

  return manager;
}