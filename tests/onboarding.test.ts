import { describe, it, expect } from 'vitest';
import { MATH_TEMPLATES, getTemplateById } from '@/lib/templates/math-templates';

describe('Math Templates & Onboarding Preferences', () => {
  it('provides ready-to-use math educational templates', () => {
    expect(MATH_TEMPLATES.length).toBeGreaterThanOrEqual(3);

    const eqTemplate = getTemplateById('linear-equations');
    expect(eqTemplate).toBeDefined();
    expect(eqTemplate?.title).toContain('Równania');
    expect(eqTemplate?.category).toBe('Matematyka');
  });

  it('includes empty canvas template as default option', () => {
    const blank = getTemplateById('blank-canvas');
    expect(blank).toBeDefined();
    expect(blank?.title).toContain('Pusta tablica');
  });
});
