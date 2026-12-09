export interface PreventableEvent {
  readonly defaultPrevented: boolean;
}

export type EventHandler<
  TEvent extends PreventableEvent,
> = (
  event: TEvent,
) => void;

export interface ComposeEventHandlersOptions {
  checkDefaultPrevented?: boolean;
}

/**
 * Combines a consumer event handler with
 * an internal event handler.
 *
 * The consumer handler runs first.
 *
 * By default, the internal handler is skipped
 * when the consumer calls preventDefault().
 */
export function composeEventHandlers<
  TEvent extends PreventableEvent,
>(
  consumerHandler:
    | EventHandler<TEvent>
    | undefined,

  internalHandler:
    | EventHandler<TEvent>
    | undefined,

  options:
    ComposeEventHandlersOptions = {},
): EventHandler<TEvent> {
  const {
    checkDefaultPrevented = true,
  } = options;

  return function composedHandler(
    event: TEvent,
  ): void {
    consumerHandler?.(event);

    if (
      checkDefaultPrevented &&
      event.defaultPrevented
    ) {
      return;
    }

    internalHandler?.(event);
  };
}