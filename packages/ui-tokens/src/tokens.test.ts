import { describe, expect, it } from 'vitest';
import { colors, statusColors, toCssVariables } from './index.js';

describe('ui-tokens', () => {
  it('has a colour for every booking status', () => {
    expect(Object.keys(statusColors).sort()).toEqual(
      ['assigned', 'cancelled', 'done', 'in_progress', 'requested'].sort(),
    );
  });

  it('emits CSS variables for the web', () => {
    const css = toCssVariables();
    expect(css).toContain(`--color-primary: ${colors.primary};`);
    expect(css).toContain('--space-lg: 16px;');
  });
});
