import React from 'react';
import { CaseState } from '@/shared/config';
import { StatusBadge } from '@/shared/ui';
import { getCaseStateTone } from '../model/caseState';

export const CaseStateBadge = React.memo(function CaseStateBadge({
  state,
}: {
  state: CaseState;
}) {
  return <StatusBadge label={state} tone={getCaseStateTone(state)} />;
});
