import { describe, expect, it } from 'vitest';
import { buildBaseChartLayoutOptions, resolveChartTheme } from './chartTheme';

describe('buildBaseChartLayoutOptions', () => {
  it('passes fontSize through to the layout, for both axes and the crosshair labels', () => {
    const options = buildBaseChartLayoutOptions(resolveChartTheme({ fontSize: 10 }));
    expect(options.layout?.fontSize).toBe(10);
  });

  it('leaves the lightweight-charts default font size when fontSize is not set', () => {
    const options = buildBaseChartLayoutOptions(resolveChartTheme());
    expect(options.layout).not.toHaveProperty('fontSize');
  });
});
