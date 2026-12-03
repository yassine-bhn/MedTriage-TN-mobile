import {
  CaseActivityState,
  caseActivityReducer,
  caseCreated,
  caseOpened,
  clearCaseActivity,
  selectCreatedCaseIds,
  selectLastActiveCaseId,
  selectRecentCaseIds,
} from '@/entities/case';

const EMPTY: CaseActivityState = {
  createdCaseIds: [],
  recentCaseIds: [],
  lastActiveCaseId: null,
};

function root(state: CaseActivityState) {
  return { caseActivity: state };
}

describe('entities/case caseActivitySlice', () => {
  it('starts empty', () => {
    expect(caseActivityReducer(undefined, { type: 'unknown' })).toEqual(EMPTY);
  });

  it('records a created case once, most-recent first, and marks it active', () => {
    let s = caseActivityReducer(EMPTY, caseCreated('case-A'));
    s = caseActivityReducer(s, caseCreated('case-B'));
    s = caseActivityReducer(s, caseCreated('case-A')); // duplicate re-submit (idempotency-safe)
    expect(s.createdCaseIds).toEqual(['case-A', 'case-B']);
    expect(s.recentCaseIds).toEqual(['case-A', 'case-B']);
    expect(s.lastActiveCaseId).toBe('case-A');
  });

  it('ignores empty or whitespace case ids', () => {
    expect(caseActivityReducer(EMPTY, caseCreated(''))).toEqual(EMPTY);
    expect(caseActivityReducer(EMPTY, caseCreated('   '))).toEqual(EMPTY);
  });

  it('caseOpened bumps recent + active without adding to createdCaseIds', () => {
    let s = caseActivityReducer(EMPTY, caseCreated('case-A'));
    s = caseActivityReducer(s, caseOpened('case-synthetic-0001'));
    expect(s.createdCaseIds).toEqual(['case-A']);
    expect(s.recentCaseIds[0]).toBe('case-synthetic-0001');
    expect(s.lastActiveCaseId).toBe('case-synthetic-0001');
    // re-opening moves it to front, no duplicate
    s = caseActivityReducer(s, caseOpened('case-synthetic-0001'));
    expect(s.recentCaseIds.filter((id) => id === 'case-synthetic-0001')).toHaveLength(1);
  });

  it('caps tracked ids to a bounded length', () => {
    let s = EMPTY;
    for (let i = 0; i < 100; i += 1) s = caseActivityReducer(s, caseCreated(`case-${i}`));
    expect(s.createdCaseIds.length).toBeLessThanOrEqual(50);
    expect(s.recentCaseIds.length).toBeLessThanOrEqual(50);
    expect(s.createdCaseIds[0]).toBe('case-99');
  });

  it('clearCaseActivity resets to empty', () => {
    let s = caseActivityReducer(EMPTY, caseCreated('case-A'));
    s = caseActivityReducer(s, clearCaseActivity());
    expect(s).toEqual(EMPTY);
  });

  it('selectors read slice state', () => {
    const s = caseActivityReducer(EMPTY, caseCreated('case-A'));
    expect(selectCreatedCaseIds(root(s))).toEqual(['case-A']);
    expect(selectRecentCaseIds(root(s))).toEqual(['case-A']);
    expect(selectLastActiveCaseId(root(s))).toBe('case-A');
  });
});
