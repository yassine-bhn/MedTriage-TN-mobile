import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useDispatch } from 'react-redux';
import { caseCreated, selectCreatedCaseIds } from '@/entities/case';
import { AppProviders } from '@/app/AppProviders';
import { makeStore, useAppSelector } from '@/app/model';

function Probe() {
  const dispatch = useDispatch();
  const createdCaseIds = useAppSelector(selectCreatedCaseIds);
  return (
    <>
      <Text testID="count">{String(createdCaseIds.length)}</Text>
      <Text testID="ids">{createdCaseIds.join(',')}</Text>
      <Text onPress={() => dispatch(caseCreated('case-A'))} testID="add">
        add
      </Text>
    </>
  );
}

describe('AppProviders Redux Toolkit integration', () => {
  it('wraps children in a Redux Provider backed by a per-instance Redux Toolkit store', async () => {
    const { getByTestId } = await render(
      <AppProviders initialLocale="en">
        <Probe />
      </AppProviders>
    );

    expect(getByTestId('count').props.children).toBe('0');
    await fireEvent.press(getByTestId('add'));
    await waitFor(() => expect(getByTestId('count').props.children).toBe('1'));
    expect(getByTestId('ids').props.children).toBe('case-A');
  });

  it('lets an explicit store override the per-instance default', async () => {
    const store = makeStore();
    const { getByTestId } = await render(
      <AppProviders initialLocale="en" store={store}>
        <Probe />
      </AppProviders>
    );
    await fireEvent.press(getByTestId('add'));
    await waitFor(() => expect(getByTestId('count').props.children).toBe('1'));
    expect(store.getState().caseActivity.createdCaseIds).toEqual(['case-A']);
  });
});
