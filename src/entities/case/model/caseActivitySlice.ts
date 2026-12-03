import { PayloadAction, createSlice } from '@reduxjs/toolkit';

/**
 * Feature-Sliced `entities/case` Redux Toolkit slice.
 * Tracks which cases the current session created/opened so navigation
 * (tab switches, tablet-rail remounts) never loses the patient's case list.
 * Client-side session activity only — no PII, no server state, no clinical content.
 */
export interface CaseActivityState {
  /** Cases created in this session, most-recent first. */
  createdCaseIds: string[];
  /** Cases created or opened in this session, most-recent first. */
  recentCaseIds: string[];
  /** Last case the user created or opened. */
  lastActiveCaseId: string | null;
}

const MAX_TRACKED_CASES = 50;

const INITIAL_STATE: CaseActivityState = {
  createdCaseIds: [],
  recentCaseIds: [],
  lastActiveCaseId: null,
};

function pushFront(list: string[], id: string): string[] {
  return [id, ...list.filter((existing) => existing !== id)].slice(0, MAX_TRACKED_CASES);
}

function normalizeCaseId(raw: string): string | null {
  const id = raw.trim();
  return id.length > 0 ? id : null;
}

const caseActivitySlice = createSlice({
  name: 'caseActivity',
  initialState: INITIAL_STATE,
  reducers: {
    /** A new triage case was accepted by the backend. Idempotent on caseId. */
    caseCreated(state, action: PayloadAction<string>) {
      const id = normalizeCaseId(action.payload);
      if (!id) return;
      state.createdCaseIds = pushFront(state.createdCaseIds, id);
      state.recentCaseIds = pushFront(state.recentCaseIds, id);
      state.lastActiveCaseId = id;
    },
    /** An existing case was opened (from Cases list, queue, or re-open). */
    caseOpened(state, action: PayloadAction<string>) {
      const id = normalizeCaseId(action.payload);
      if (!id) return;
      state.recentCaseIds = pushFront(state.recentCaseIds, id);
      state.lastActiveCaseId = id;
    },
    clearCaseActivity() {
      return { ...INITIAL_STATE };
    },
  },
});

export const { caseCreated, caseOpened, clearCaseActivity } = caseActivitySlice.actions;
export const caseActivityReducer = caseActivitySlice.reducer;

interface WithCaseActivity {
  caseActivity: CaseActivityState;
}

export const selectCreatedCaseIds = (state: WithCaseActivity): string[] =>
  state.caseActivity.createdCaseIds;
export const selectRecentCaseIds = (state: WithCaseActivity): string[] =>
  state.caseActivity.recentCaseIds;
export const selectLastActiveCaseId = (state: WithCaseActivity): string | null =>
  state.caseActivity.lastActiveCaseId;
