import { caseCreated } from '@/entities/case';
import { AppDispatch, RootState, makeStore } from '@/app/model';

describe('app/store Redux Toolkit', () => {
  it('configures a Redux Toolkit store with the caseActivity reducer', () => {
    const store = makeStore();
    const state = store.getState();
    expect(state.caseActivity).toEqual({
      createdCaseIds: [],
      recentCaseIds: [],
      lastActiveCaseId: null,
    });
  });

  it('exposes typed dispatch + RootState and reacts to caseCreated', () => {
    const store = makeStore();
    const dispatch: AppDispatch = store.dispatch;
    dispatch(caseCreated('case-A'));
    const state: RootState = store.getState();
    expect(state.caseActivity.createdCaseIds).toEqual(['case-A']);
    expect(state.caseActivity.lastActiveCaseId).toBe('case-A');
  });

  it('returns isolated stores (no shared singleton state)', () => {
    const a = makeStore();
    const b = makeStore();
    a.dispatch(caseCreated('case-A'));
    expect(b.getState().caseActivity.createdCaseIds).toEqual([]);
  });

  it('supports runtime reducer injection shape used by RTK', () => {
    const store = makeStore();
    expect(typeof store.replaceReducer).toBe('function');
    expect(typeof store.subscribe).toBe('function');
  });
});
