import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { ImagingUploadCard } from '@/features/imaging-upload';

function wrap(ui: React.ReactElement) {
  return <I18nProvider initialLocale="en">{ui}</I18nProvider>;
}

describe('ImagingUploadCard progress', () => {
  it('shows indeterminate ProgressBar during async re-upload; no optimistic "uploaded"; awaits promise', async () => {
    let resolve!: () => void;
    const onRequestReupload = jest.fn(() => new Promise<void>((r) => { resolve = r; }));
    const { getByRole, queryByRole, queryByText, getAllByRole } = await render(
      wrap(<ImagingUploadCard onImageSelected={jest.fn()} onRequestReupload={onRequestReupload} />)
    );

    expect(queryByRole('progressbar')).toBeNull();
    await fireEvent.press(getByRole('button', { name: /Request Re-upload/i }));

    expect(getAllByRole('progressbar').length).toBeGreaterThanOrEqual(1); // indeterminate; no byte source (separate or in-button)
    expect(queryByText(/uploaded/i)).toBeNull(); // no optimistic clinical success
    expect(getByRole('button', { name: /Request Re-upload/i }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });

    resolve();
    await waitFor(() => expect(queryByRole('progressbar')).toBeNull());
    expect(onRequestReupload).toHaveBeenCalledTimes(1);
  });

  it('optional progress prop passthrough -> determinate accessibilityValue; no API change', async () => {
    const { getByRole } = await render(
      wrap(<ImagingUploadCard onImageSelected={jest.fn()} onRequestReupload={jest.fn(async () => undefined)} progress={0.5} />)
    );
    expect(getByRole('progressbar').props.accessibilityValue).toMatchObject({ min: 0, max: 100, now: 50 });
  });
});
