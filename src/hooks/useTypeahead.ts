import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
} from 'react';

import {
  useLatestRef,
} from './useLatestRef';

import {
  useTimeout,
} from './useTimeout';

import type {
  NavigationItem,
} from '../types/navigation';

export interface UseTypeaheadOptions {
  items: readonly NavigationItem[];

  activeId?: string | null;

  onMatch: (
    id: string,
    item: NavigationItem,
  ) => void;

  timeout?: number;

  enabled?: boolean;

  allowSpace?: boolean;

  allowBackspace?: boolean;

  locale?: string | string[];

  ignoreDiacritics?: boolean;
}

export interface UseTypeaheadResult {
  handleKeyDown: (
    event: KeyboardEvent<HTMLElement>,
  ) => boolean;

  search: (
    character: string,
  ) => string | null;

  clear: () => void;

  getBuffer: () => string;
}

/**
 * Normalizes text for case-insensitive
 * prefix matching.
 */
function normalizeText(
  text: string,

  locale?: string | string[],

  ignoreDiacritics = true,
): string {
  let normalized =
    text.toLocaleLowerCase(locale);

  if (ignoreDiacritics) {
    normalized = normalized
      .normalize('NFD')
      .replace(/\p{M}/gu, '');
  }

  return normalized;
}

/**
 * Prevents collection typeahead from
 * intercepting text input.
 */
function isEditableTarget(
  target: EventTarget | null,
): boolean {
  if (!(target instanceof Element)) {
    return false;
  }

  return (
    target.closest(
      [
        'input',
        'textarea',
        'select',
        '[contenteditable]:not([contenteditable="false"])',
      ].join(','),
    ) !== null
  );
}

/**
 * Implements buffered prefix navigation
 * for non-editable collections.
 *
 * Repeated characters cycle through
 * items beginning with that character.
 */
export function useTypeahead({
  items,

  activeId = null,

  onMatch,

  timeout = 500,

  enabled = true,

  allowSpace = true,

  allowBackspace = true,

  locale,

  ignoreDiacritics = true,
}: UseTypeaheadOptions): UseTypeaheadResult {
  const bufferRef = useRef('');

  const itemsRef =
    useLatestRef(items);

  const activeIdRef =
    useLatestRef(activeId);

  const onMatchRef =
    useLatestRef(onMatch);

  const enabledRef =
    useLatestRef(enabled);

  const localeRef =
    useLatestRef(locale);

  const ignoreDiacriticsRef =
    useLatestRef(ignoreDiacritics);

  // Track the last match during an active
  // search, including before the next render.

  const lastMatchRef =
    useRef<string | null>(null);

  const resetBuffer = useCallback(() => {
    bufferRef.current = '';

    lastMatchRef.current = null;
  }, []);

  const expiration = useTimeout(
    resetBuffer,
    timeout,
  );

  // Clear both the buffer and pending timer.

  const clear = useCallback(() => {
    expiration.clear();

    resetBuffer();
  }, [
    expiration,
    resetBuffer,
  ]);

  // Match against the current collection.

  const findMatch = useCallback(
    (
      query: string,

      includeCurrent: boolean,
    ): string | null => {
      const enabledItems =
        itemsRef.current.filter(
          (item) =>
            !item.disabled &&
            Boolean(
              item.textValue?.trim(),
            ),
        );

      if (
        enabledItems.length === 0 ||
        query.length === 0
      ) {
        return null;
      }

      const currentId =
        lastMatchRef.current ??
        activeIdRef.current;

      const currentIndex =
        enabledItems.findIndex(
          (item) =>
            item.id === currentId,
        );

      let startIndex = 0;

      if (currentIndex >= 0) {
        startIndex = includeCurrent
          ? currentIndex
          : currentIndex + 1;
      }

      for (
        let offset = 0;
        offset < enabledItems.length;
        offset += 1
      ) {
        const index =
          (
            startIndex + offset
          ) % enabledItems.length;

        const item =
          enabledItems[index];

        const text = normalizeText(
          item.textValue!.trim(),

          localeRef.current,

          ignoreDiacriticsRef.current,
        );

        if (text.startsWith(query)) {
          lastMatchRef.current =
            item.id;

          onMatchRef.current(
            item.id,
            item,
          );

          return item.id;
        }
      }

      return null;
    },
    [
      itemsRef,
      activeIdRef,
      onMatchRef,
      localeRef,
      ignoreDiacriticsRef,
    ],
  );

  // Add a printable character to the search.

  const search = useCallback(
    (
      character: string,
    ): string | null => {
      if (
        !enabledRef.current ||
        Array.from(character).length !== 1
      ) {
        return null;
      }

      if (
        character === ' ' &&
        bufferRef.current.length === 0
      ) {
        return null;
      }

      const normalizedCharacter =
        normalizeText(
          character,

          localeRef.current,

          ignoreDiacriticsRef.current,
        );

      if (!normalizedCharacter) {
        return null;
      }

      const previousBuffer =
        bufferRef.current;

      if (previousBuffer.length === 0) {
        lastMatchRef.current = null;
      }

      const nextBuffer =
        previousBuffer +
        normalizedCharacter;

      bufferRef.current = nextBuffer;

      const characters =
        Array.from(nextBuffer);

      const isRepeatedCharacter =
        characters.length > 1 &&
        characters.every(
          (value) =>
            value === characters[0],
        );

      // Repeated characters cycle through
      // matching items instead of requiring
      // labels such as "ppp".

      const query =
        isRepeatedCharacter
          ? characters[0]
          : nextBuffer;

      // Continuing a multi-character search
      // should first consider the current match.

      const includeCurrent =
        previousBuffer.length > 0 &&
        !isRepeatedCharacter;

      expiration.start();

      return findMatch(
        query,
        includeCurrent,
      );
    },
    [
      enabledRef,
      localeRef,
      ignoreDiacriticsRef,
      expiration,
      findMatch,
    ],
  );

  // Remove the last character.

  const backspace = useCallback(() => {
    const characters =
      Array.from(bufferRef.current);

    characters.pop();

    bufferRef.current =
      characters.join('');

    if (bufferRef.current.length === 0) {
      clear();

      return;
    }

    const repeated =
      characters.length > 1 &&
      characters.every(
        (value) =>
          value === characters[0],
      );

    const query = repeated
      ? characters[0]
      : bufferRef.current;

    expiration.start();

    findMatch(query, true);
  }, [
    clear,
    expiration,
    findMatch,
  ]);

  // Keyboard event handling.

  const handleKeyDown = useCallback(
    (
      event: KeyboardEvent<HTMLElement>,
    ): boolean => {
      if (
        !enabledRef.current ||
        event.defaultPrevented ||
        event.nativeEvent.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isEditableTarget(event.target)
      ) {
        return false;
      }

      if (event.key === 'Backspace') {
        if (
          !allowBackspace ||
          bufferRef.current.length === 0
        ) {
          return false;
        }

        event.preventDefault();

        backspace();

        return true;
      }

      if (
        Array.from(event.key).length !== 1
      ) {
        return false;
      }

      if (
        event.key === ' ' &&
        (
          !allowSpace ||
          bufferRef.current.length === 0
        )
      ) {
        return false;
      }

      event.preventDefault();

      search(event.key);

      return true;
    },
    [
      enabledRef,
      allowBackspace,
      allowSpace,
      backspace,
      search,
    ],
  );

  // An imperative query avoids triggering
  // renders for every buffer change.

  const getBuffer = useCallback(
    (): string => {
      return bufferRef.current;
    },
    [],
  );

  // Disabling typeahead clears any
  // previously accumulated search text.

  useEffect(() => {
    if (!enabled) {
      clear();
    }
  }, [
    enabled,
    clear,
  ]);

  return useMemo(
    () => ({
      handleKeyDown,
      search,
      clear,
      getBuffer,
    }),
    [
      handleKeyDown,
      search,
      clear,
      getBuffer,
    ],
  );
}