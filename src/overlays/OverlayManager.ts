import type {
  OverlayDismissChannel,
  OverlayEntry,
  OverlayId,
  OverlayRegistration,
  OverlaySnapshot,
} from '../types/overlays';

// --------------------------------------------------
// DOM helpers
// --------------------------------------------------

/**
 * Determines whether a node is contained by
 * an element, including across shadow roots.
 */
function containsNode(
  element: HTMLElement,
  node: Node,
): boolean {
  let current: Node | null = node;

  const visited = new Set<Node>();

  while (
    current &&
    !visited.has(current)
  ) {
    visited.add(current);

    if (
      current === element ||
      element.contains(current)
    ) {
      return true;
    }

    const root = current.getRootNode();

    // Traverse through the shadow host
    // when the current node lives inside
    // a shadow tree.

    if ('host' in root) {
      current =
        (root as ShadowRoot).host;
    } else {
      current = null;
    }
  }

  return false;
}

/**
 * Checks whether an event originated within
 * an element.
 */
function containsEvent(
  element: HTMLElement,
  event: Event,
): boolean {
  const path =
    typeof event.composedPath === 'function'
      ? event.composedPath()
      : [];

  if (path.includes(element)) {
    return true;
  }

  const NodeConstructor =
    element.ownerDocument.defaultView?.Node;

  if (
    NodeConstructor &&
    event.target instanceof NodeConstructor
  ) {
    return containsNode(
      element,
      event.target,
    );
  }

  return false;
}

/**
 * Checks whether an element can currently
 * participate in this document's registry.
 */
function isConnectedElement(
  element: HTMLElement | null | undefined,
  ownerDocument: Document,
): element is HTMLElement {
  return (
    element != null &&
    element.isConnected &&
    element.ownerDocument === ownerDocument
  );
}

// --------------------------------------------------
// Dismissal helpers
// --------------------------------------------------

function supportsChannel(
  entry: OverlayEntry,
  channel: OverlayDismissChannel,
): boolean {
  switch (channel) {
    case 'escape':
      return entry.dismissPolicy.escape;

    case 'outside-pointer':
      return entry.dismissPolicy.outsidePointer;

    case 'outside-focus':
      return entry.dismissPolicy.outsideFocus;
  }
}



interface OverlayDismissEventRecord {
  channel: OverlayDismissChannel;

  targetId: OverlayId | null;

  claimed: boolean;
}

type OverlayManagerListener = () => void;



// --------------------------------------------------
// Overlay manager
// --------------------------------------------------

/**
 * Document-scoped registry for currently
 * mounted overlays.
 *
 * Responsibilities:
 *
 * - Registration and cleanup
 * - Logical opening order
 * - Parent/descendant relationships
 * - Protected element containment
 * - Dismissal eligibility
 *
 * The manager does not own React state,
 * attach global listeners, manipulate styles,
 * or directly close overlays.
 */
export class OverlayManager {
  private readonly entries =
    new Map<OverlayId, OverlayEntry>();

  private nextOrder = 0;

  private readonly dismissEvents =
    new WeakMap<
        Event,
        OverlayDismissEventRecord
    >();

  private readonly listeners =
    new Set<OverlayManagerListener>();

  private suppressOutsideFocus = false;

  private focusSuppressionTimer:
    | ReturnType<typeof setTimeout>
    | null = null;
    

  constructor(
    private readonly ownerDocument: Document,
  ) {}


  // ------------------------------------------------
  // Change subscriptions
  // ------------------------------------------------

  subscribe(
    listener: OverlayManagerListener,
    ): () => void {
    this.listeners.add(listener);

  return () => {
        this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of [...this.listeners]) {
        listener();
    }
  }

  // ------------------------------------------------
  // Registration
  // ------------------------------------------------

  register(
    registration: OverlayRegistration,
  ): () => void {
    const previous =
        this.entries.get(registration.id);

    const entry: OverlayEntry = {
        ...registration,

        order:
        previous?.order ??
        ++this.nextOrder,
    };

    this.entries.set(
        registration.id,
        entry,
    );

    this.notify();

    return () => {
        // Prevent stale cleanup from removing
        // a newer registration.

        if (
        this.entries.get(registration.id) ===
        entry
        ) {
        this.entries.delete(
            registration.id,
        );

        this.notify();
        }
    };
  }

  update(
    id: OverlayId,
    changes: Partial<
        Omit<OverlayRegistration, 'id'>
    >,
  ): boolean {
    const entry = this.entries.get(id);

    if (!entry) {
        return false;
    }

    const previousKind = entry.kind;
    const previousParentId = entry.parentId;
    const previousModal = entry.modal;

    const previousElementGetter =
        entry.getElement;

    const previousAnchorGetter =
        entry.getAnchor;

    const previousProtectedElementsGetter =
        entry.getProtectedElements;

    const previousEscape =
        entry.dismissPolicy.escape;

    const previousOutsidePointer =
        entry.dismissPolicy.outsidePointer;

    const previousOutsideFocus =
        entry.dismissPolicy.outsideFocus;

    // Preserve registration identity
    // and opening order.

    Object.assign(entry, changes);

    const changed =
        previousKind !== entry.kind ||
        previousParentId !== entry.parentId ||
        previousModal !== entry.modal ||

        previousElementGetter !==
        entry.getElement ||

        previousAnchorGetter !==
        entry.getAnchor ||

        previousProtectedElementsGetter !==
        entry.getProtectedElements ||

        previousEscape !==
        entry.dismissPolicy.escape ||

        previousOutsidePointer !==
        entry.dismissPolicy.outsidePointer ||

        previousOutsideFocus !==
        entry.dismissPolicy.outsideFocus;

    if (changed) {
        this.notify();
    }

    return true;
  }

  unregister(id: OverlayId): boolean {
    const removed =
        this.entries.delete(id);

    if (removed) {
        this.notify();
    }

    return removed;
  }

  has(id: OverlayId): boolean {
    return this.entries.has(id);
  }

  get count(): number {
    return this.entries.size;
  }

  // ------------------------------------------------
  // Live registrations
  // ------------------------------------------------

  /**
   * Returns mounted overlays in opening order.
   *
   * Disconnected or not-yet-mounted elements
   * do not participate in interaction handling.
   */
  private getLiveEntries(): OverlayEntry[] {
    return Array.from(
      this.entries.values(),
    )
      .filter((entry) =>
        isConnectedElement(
          entry.getElement(),
          this.ownerDocument,
        ),
      )
      .sort(
        (a, b) =>
          a.order - b.order,
      );
  }

  private getLiveEntry(
    id: OverlayId,
  ): OverlayEntry | undefined {
    const entry =
      this.entries.get(id);

    if (
      !entry ||
      !isConnectedElement(
        entry.getElement(),
        this.ownerDocument,
      )
    ) {
      return undefined;
    }

    return entry;
  }

  // ------------------------------------------------
  // Parent relationships
  // ------------------------------------------------

  /**
   * Resolves the direct parent of an overlay.
   *
   * Explicit parent IDs take precedence.
   * Otherwise, the parent is inferred from
   * the anchor's location in the DOM.
   */
  private resolveDirectParentId(
    id: OverlayId,
  ): OverlayId | null {
    const entry =
      this.getLiveEntry(id);

    if (!entry) {
      return null;
    }

    // Explicit parent override.

    if (
      entry.parentId !== undefined
    ) {
      if (
        entry.parentId === null ||
        entry.parentId === id
      ) {
        return null;
      }

      return this.getLiveEntry(
        entry.parentId,
      )
        ? entry.parentId
        : null;
    }


    

    // Automatic parent discovery.

    const anchor =
      entry.getAnchor?.();

    const ownElement =
      entry.getElement();

    const reference =
      isConnectedElement(
        anchor,
        this.ownerDocument,
      )
        ? anchor
        : ownElement;

    if (
      !isConnectedElement(
        reference,
        this.ownerDocument,
      )
    ) {
      return null;
    }

    let bestParent:
      | OverlayEntry
      | undefined;

    for (
      const candidate
      of this.getLiveEntries()
    ) {
      if (candidate.id === id) {
        continue;
      }

      const candidateElement =
        candidate.getElement();

      if (
        !candidateElement ||
        candidateElement === reference ||
        !containsNode(
          candidateElement,
          reference,
        )
      ) {
        continue;
      }

      // Prevent accidentally treating one of
      // our own DOM descendants as a parent.

      if (
        ownElement &&
        containsNode(
          ownElement,
          candidateElement,
        )
      ) {
        continue;
      }

      if (!bestParent) {
        bestParent = candidate;

        continue;
      }

      const bestElement =
        bestParent.getElement();

      // Prefer the deepest containing overlay.

      if (
        bestElement &&
        bestElement !== candidateElement &&
        containsNode(
          bestElement,
          candidateElement,
        )
      ) {
        bestParent = candidate;

        continue;
      }

      // When multiple registrations use the
      // same root, prefer the newer one.

      if (
        bestElement === candidateElement &&
        candidate.order > bestParent.order
      ) {
        bestParent = candidate;
      }
    }

    return bestParent?.id ?? null;
  }


  /**
 * Returns the overlay's direct parent,
 * rejecting cyclic parent relationships.
 */
  getParentId(
    id: OverlayId,
  ): OverlayId | null {
    const parentId =
        this.resolveDirectParentId(id);

    if (parentId === null) {
        return null;
    }

    const visited =
        new Set<OverlayId>([id]);

    let current: OverlayId | null =
        parentId;

    while (current !== null) {
        if (visited.has(current)) {
        // Invalid cyclic ancestry.
        return null;
        }

        visited.add(current);

        current =
        this.resolveDirectParentId(current);
    }

    return parentId;
  }

  /**
   * Returns ancestors from immediate parent
   * through the root of the overlay tree.
   */
  getAncestorIds(
    id: OverlayId,
  ): OverlayId[] {
    const ancestors: OverlayId[] = [];

    const visited =
      new Set<OverlayId>([id]);

    let parentId =
      this.getParentId(id);

    while (
      parentId !== null &&
      !visited.has(parentId)
    ) {
      visited.add(parentId);

      ancestors.push(parentId);

      parentId =
        this.getParentId(parentId);
    }

    return ancestors;
  }

  /**
   * Determines whether one overlay is a
   * logical descendant of another.
   */
  isDescendant(
    id: OverlayId,
    ancestorId: OverlayId,
  ): boolean {
    if (id === ancestorId) {
      return false;
    }

    return this
      .getAncestorIds(id)
      .includes(ancestorId);
  }

  /**
   * Returns all currently mounted descendants
   * in their opening order.
   */
  getDescendantIds(
    id: OverlayId,
  ): OverlayId[] {
    return this
      .getLiveEntries()
      .filter(
        (entry) =>
          this.isDescendant(
            entry.id,
            id,
          ),
      )
      .map(
        (entry) => entry.id,
      );
  }

  // ------------------------------------------------
  // Event containment
  // ------------------------------------------------

  /**
   * Checks an overlay's own root, anchor,
   * and additional protected elements.
   */
  private isInsideEntry(
    entry: OverlayEntry,
    event: Event,
  ): boolean {
    const elements = [
      entry.getElement(),

      entry.getAnchor?.(),

      ...(
        entry.getProtectedElements?.() ??
        []
      ),
    ];

    return elements.some(
      (element) =>
        isConnectedElement(
          element,
          this.ownerDocument,
        ) &&
        containsEvent(
          element,
          event,
        ),
    );
  }

  /**
   * Includes logical descendants, even if
   * their content is rendered in a portal.
   */
  isEventInside(
    id: OverlayId,
    event: Event,
    includeDescendants = true,
  ): boolean {
    const entry =
      this.getLiveEntry(id);

    if (!entry) {
      return false;
    }

    if (
      this.isInsideEntry(
        entry,
        event,
      )
    ) {
      return true;
    }

    if (!includeDescendants) {
      return false;
    }

    for (
      const descendantId
      of this.getDescendantIds(id)
    ) {
      const descendant =
        this.getLiveEntry(descendantId);

      if (
        descendant &&
        this.isInsideEntry(
          descendant,
          event,
        )
      ) {
        return true;
      }
    }

    return false;
  }

  // ------------------------------------------------
  // Modal boundaries
  // ------------------------------------------------

  /**
     * Returns the active modal overlay.
     *
     * Prefer the deepest registered modal when
     * multiple modal overlays are logically nested.
     * Otherwise, prefer the most recently registered.
     */
  getActiveModalId(): OverlayId | null {
    const modals =
        this.getLiveEntries()
        .filter((entry) => entry.modal)
        .reverse();

    const active = modals.find(
        (entry) =>
        !modals.some(
            (candidate) =>
            candidate.id !== entry.id &&
            this.isDescendant(
                candidate.id,
                entry.id,
            ),
        ),
    );

    return active?.id ?? null;
  }

    /**
     * Returns the active modal's actual DOM element.
     */
  getActiveModalElement(): HTMLElement | null {
    const id = this.getActiveModalId();

    if (id === null) {
        return null;
    }

    return (
        this.getLiveEntry(id)?.getElement() ??
        null
    );
  }

  /**
   * Checks whether an overlay belongs to
   * the currently active modal scope.
   */
  isInActiveModalScope(
    id: OverlayId,
  ): boolean {
    if (!this.getLiveEntry(id)) {
      return false;
    }

    const modalId =
      this.getActiveModalId();

    if (modalId === null) {
      return true;
    }

    return (
      id === modalId ||
      this.isDescendant(
        id,
        modalId,
      )
    );
  }

  // ------------------------------------------------
  // Interaction order
  // ------------------------------------------------

  /**
   * Returns the currently eligible overlays,
   * prioritizing logical descendants over
   * their ancestors.
   */
  private getInteractionOrder(): OverlayEntry[] {
    const remaining =
      this
        .getLiveEntries()
        .filter(
          (entry) =>
            this.isInActiveModalScope(
              entry.id,
            ),
        )
        .reverse();

    const ordered: OverlayEntry[] = [];

    while (remaining.length > 0) {
      // An ancestor cannot be processed
      // before one of its descendants.

      const index =
        remaining.findIndex(
          (entry) =>
            !remaining.some(
              (candidate) =>
                candidate.id !== entry.id &&
                this.isDescendant(
                  candidate.id,
                  entry.id,
                ),
            ),
        );

      // The fallback prevents invalid explicit
      // parent cycles from creating an endless
      // ordering loop.

      const [entry] =
        remaining.splice(
          index === -1 ? 0 : index,
          1,
        );

      ordered.push(entry);
    }

    return ordered;
  }

  /**
   * Returns the logically topmost overlay,
   * independent of its dismissal policy.
   */
  getTopmostId(): OverlayId | null {
    return (
      this.getInteractionOrder()[0]?.id ??
      null
    );
  }

  isTopmost(id: OverlayId): boolean {
    return this.getTopmostId() === id;
  }

  /**
   * Returns the overlay eligible to handle
   * a particular type of dismissal request.
   *
   * Nonmodal overlays that don't support
   * the channel may be skipped.
   *
   * A modal overlay is a dismissal boundary.
   */
  getDismissTarget(
    channel: OverlayDismissChannel,
  ): OverlayId | null {
    for (
      const entry
      of this.getInteractionOrder()
    ) {
      if (
        supportsChannel(
          entry,
          channel,
        )
      ) {
        return entry.id;
      }

      if (entry.modal) {
        return null;
      }
    }

    return null;
  }

  canDismiss(
    id: OverlayId,
    channel: OverlayDismissChannel,
  ): boolean {
    return (
      this.getDismissTarget(channel) === id
    );
  }

  // ------------------------------------------------
    // Event arbitration
    // ------------------------------------------------

    /**
     * Resolves the dismissal target once for
     * each native event.
     *
     * Subsequent listeners receive the same
     * target even if another overlay closes
     * during event processing.
     */
    getEventDismissTarget(
    event: Event,

    channel: OverlayDismissChannel,
    ): OverlayId | null {
    const existing =
        this.dismissEvents.get(event);

    if (existing) {
        return existing.channel === channel
        ? existing.targetId
        : null;
    }

    const targetId =
        channel === 'outside-focus' &&
        this.suppressOutsideFocus
        ? null
        : this.getDismissTarget(channel);

    this.dismissEvents.set(event, {
        channel,

        targetId,

        claimed: false,
    });

    return targetId;
    }

    /**
     * Claims a dismissal event for one overlay.
     *
     * A native event can only be claimed once.
     */
    claimDismissal(
    id: OverlayId,

    channel: OverlayDismissChannel,

    event: Event,
    ): boolean {
    const targetId =
        this.getEventDismissTarget(
        event,
        channel,
        );

    if (targetId !== id) {
        return false;
    }

    const record =
        this.dismissEvents.get(event);

    if (
        !record ||
        record.claimed ||
        !this.getLiveEntry(id)
    ) {
        return false;
    }

    record.claimed = true;

    // Pointer dismissal may produce a
    // subsequent focusin event during
    // the same browser interaction.
    //
    // Suppress that immediate focus dismissal
    // so another layer doesn't close as well.

    if (channel === 'outside-pointer') {
        this.suppressFocusDismissal();
    }

    return true;
    }

    private suppressFocusDismissal(): void {
    this.suppressOutsideFocus = true;

    if (this.focusSuppressionTimer !== null) {
        clearTimeout(
        this.focusSuppressionTimer,
        );
    }

    this.focusSuppressionTimer =
        setTimeout(() => {
        this.suppressOutsideFocus = false;

        this.focusSuppressionTimer = null;
        }, 0);
    }

    // ------------------------------------------------
    // Visual stacking
    // ------------------------------------------------

    /**
     * Returns an overlay's logical stacking rank.
     *
     * Higher values represent overlays that
     * should appear above lower values.
     *
     * Unregistered overlays return -1.
     */
  getStackIndex(id: OverlayId): number {
    const ordered =
        this.getInteractionOrder();

    const index =
        ordered.findIndex(
        (entry) => entry.id === id,
        );

    if (index === -1) {
        return -1;
    }

    return ordered.length - index - 1;
  }

  // ------------------------------------------------
  // Debugging
  // ------------------------------------------------

  /**
   * Returns a serializable representation
   * of the current registry.
   *
   * Does not expose mutable internal entries.
   */
  getSnapshot(): OverlaySnapshot[] {
    return this
      .getLiveEntries()
      .map(
        (entry) => ({
          id: entry.id,

          kind: entry.kind,

          parentId:
            this.getParentId(entry.id),

          order: entry.order,

          modal:
            entry.modal ?? false,

          dismissPolicy: {
            ...entry.dismissPolicy,
          },
        }),
      );
  }
}