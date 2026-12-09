import React from 'react';
import './Div.scss';

export const Column = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => {
  return <div className={`column ${className ?? ''}`} {...props}>{children}</div>;
};