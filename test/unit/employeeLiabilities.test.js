// Accrued salaries and benefits are their own line on many balance sheets (SFM: "Accrued salaries and benefits",
// 96,017 next to "Accrued liabilities", 304,419 in its FY2025 10-K). accrued_liabilities takes the first tag it finds,
// so the salaries line was dropped whenever both are printed, and an invested-capital build that subtracts
// non-interest-bearing current liabilities came out too high. employee_related_liabilities carries it on its own;
// accrued_liabilities is unchanged, so every existing output and derived total stays the same.
import { describe, it, expect } from 'vitest';
import { extractSection, BALANCE_TAXONOMY } from '../../src/edgarFinancials.js';

const fact = (val, end = '2025-12-28', fy = 2025) =>
  ({ val, end, fy, fp: 'FY', form: '10-K', filed: '2026-02-20', accn: '0001575515-26-000010', frame: 'CY2025Q4I' });
const facts = (tags) => ({ facts: { 'us-gaap': Object.fromEntries(Object.entries(tags).map(([t, v]) =>
  [t, { units: { USD: [fact(v)] } }])) } });
const year = (section, field) => Object.values(section.fieldData[field] ?? {})[0];

describe('employee-related liabilities', () => {
  it('are their own field when both lines are printed, and accrued liabilities keep their own value', () => {
    const s = extractSection(facts({ AccruedLiabilitiesCurrent: 304419000, EmployeeRelatedLiabilitiesCurrent: 96017000 }),
      BALANCE_TAXONOMY);
    expect(year(s, 'accrued_liabilities')).toBe(304419000);
    expect(year(s, 'employee_related_liabilities')).toBe(96017000);
  });

  it('read AccruedSalariesCurrent when EmployeeRelatedLiabilitiesCurrent is absent', () => {
    const s = extractSection(facts({ AccruedSalariesCurrent: 5000000 }), BALANCE_TAXONOMY);
    expect(year(s, 'employee_related_liabilities')).toBe(5000000);
  });
});

describe('schema version', () => {
  it('is 11 since employee_related_liabilities, so files written before it can be told apart and refetched', async () => {
    const { SCHEMA_VERSION } = await import('../../src/edgarFinancials.js');
    expect(SCHEMA_VERSION).toBe(11);
  });
});
