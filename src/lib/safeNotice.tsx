import React from 'react';
import { userFacingError } from './userFacingError';

/** Sanitize only notice text; ordinary page content and diagnostics remain untouched. */
export function safeNotice(value: React.ReactNode): React.ReactNode {
  if (typeof value === 'string') return userFacingError(value);
  if (Array.isArray(value)) return value.map(safeNotice);
  if (React.isValidElement<{ children?: React.ReactNode }>(value) && value.props.children !== undefined) {
    return React.cloneElement(value, {}, safeNotice(value.props.children));
  }
  return value;
}