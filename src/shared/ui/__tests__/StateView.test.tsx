import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { StateView } from '@/shared/ui/StateView';

describe('StateView (amena v1 unmocked states)', () => {
  it('loading', async () => {
    const { getByText, getByRole } = await render(<StateView state="loading" title="Loading" />);
    expect(getByText('Loading')).toBeTruthy();
    expect(getByRole('progressbar')).toBeTruthy(); // shared Spinner
  });

  it('empty', async () => {
    const { getByText } = await render(<StateView state="empty" title="No results" message="x" />);
    expect(getByText('No results')).toBeTruthy();
    expect(getByText('x')).toBeTruthy();
  });

  it('error + retry', async () => {
    const onRetry = jest.fn();
    const { getByText } = await render(
      <StateView state="error" title="Could not load" message="try" onRetry={onRetry} retryLabel="Retry" />
    );
    expect(getByText('Could not load')).toBeTruthy();
    fireEvent.press(getByText('Retry'));
    expect(onRetry).toHaveBeenCalled();
  });

  it('offline', async () => {
    const { getByText } = await render(<StateView state="offline" title="Offline" message="safe retry" />);
    expect(getByText('Offline')).toBeTruthy();
    expect(getByText('safe retry')).toBeTruthy();
  });
});
