import type { ReactNode } from 'react';

import './DemoSection.scss';

export interface DemoSectionProps {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function DemoSection({
  title,
  description,
  defaultOpen = false,
  children,
}: DemoSectionProps) {
  return (
    <details
      className="demo-section"
      open={defaultOpen || undefined}
    >
      <summary className="demo-section__header">
        <div className="demo-section__heading">
          <h2 className="demo-section__title">
            {title}
          </h2>

          {description && (
            <p className="demo-section__description">
              {description}
            </p>
          )}
        </div>

        <svg
          className="demo-section__chevron"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </summary>

      <div className="demo-section__content">
        {children}
      </div>
    </details>
  );
}