export type ClassDictionary =
  Record<string, unknown>;

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassDictionary
  | ClassValue[];

export function classNames(
  ...values: ClassValue[]
): string {
  const classes: string[] = [];

  function append(value: ClassValue): void {
    if (!value) {
      return;
    }

    if (
      typeof value === 'string' ||
      typeof value === 'number'
    ) {
      classes.push(String(value));
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(append);
      return;
    }

    if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value)) {
        if (enabled) {
          classes.push(key);
        }
      }
    }
  }

  values.forEach(append);

  return classes.join(' ');
}