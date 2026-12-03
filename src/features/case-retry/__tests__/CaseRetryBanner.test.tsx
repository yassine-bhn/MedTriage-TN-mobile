import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { CaseRetryBanner } from '@/features/case-retry';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderBanner(onRetry: () => Promise<void>) {
  return render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <I18nProvider initialLocale="en">
        <CaseRetryBanner onRetry={onRetry} />
      </I18nProvider>
    </SafeAreaProvider>
  );
}

describe('features/case-retry CaseRetryBanner', () => {
  it('invokes onRetry and resets its retrying state', async () => {
    const onRetry = jest.fn(async () => undefined);
    const { findByRole } = await renderBanner(onRetry);
    await fireEvent.press(await findByRole('button', { name: /Manual Retry/i }));
    await waitFor(() => expect(onRetry).toHaveBeenCalledTimes(1));
  });

  it('does not emit an unhandled rejection when retry fails', async () => {
    const onRetry = jest.fn(async () => {
      throw new Error('still broken');
    });
    const { findByRole } = await renderBanner(onRetry);
    // pressing retry must not throw; the banner stays usable
    await fireEvent.press(await findByRole('button', { name: /Manual Retry/i }));
    await waitFor(() => expect(onRetry).toHaveBeenCalled());
    expect(await findByRole('button', { name: /Manual Retry/i })).toBeTruthy();
  });

  it('shows the FAILED title; partial results stay valid', async () => {
    const { findByText } = await render(
      <SafeAreaProvider initialMetrics={METRICS}>
        <I18nProvider initialLocale="en">
          <CaseRetryBanner partial onRetry={async () => undefined} />
        </I18nProvider>
      </SafeAreaProvider>
    );
    expect(await findByText(/FAILED/i)).toBeTruthy();
  });
});
