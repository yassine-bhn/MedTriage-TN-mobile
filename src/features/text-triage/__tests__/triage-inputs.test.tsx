import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { TextTriageForm } from '@/features/text-triage';
import { TranscriptConfirmCard } from '@/features/transcript-confirm';

describe('features/text-triage & features/transcript-confirm', () => {
  it('submits synthetic text symptoms + follow-up answers', async () => {
    const onSubmit = jest.fn(async () => undefined);
    const { getByPlaceholderText, getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <TextTriageForm onSubmit={onSubmit} />
      </I18nProvider>
    );

    await fireEvent.changeText(
      getByPlaceholderText(/Describe synthetic symptoms/i),
      'Synthetic cough and fever for 2 days'
    );
    await fireEvent.press(getByText(/Fever/i));
    await fireEvent.press(getByRole('button', { name: /Submit for Triage/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          transcript: expect.stringContaining('Synthetic cough and fever for 2 days'),
        })
      );
    });
  });

  it('requires non-empty transcript confirmation before dispatching ConfirmTranscript', async () => {
    const onConfirm = jest.fn(async () => undefined);
    const { getByLabelText, getByRole, findByText } = await render(
      <I18nProvider initialLocale="en">
        <TranscriptConfirmCard
          initialTranscript="Synthetic ASR draft"
          onConfirm={onConfirm}
        />
      </I18nProvider>
    );

    const input = getByLabelText(/Confirm or Edit Transcript/i);
    expect(input.props.value).toBe('Synthetic ASR draft');
    await fireEvent.changeText(input, '   ');
    await fireEvent.press(getByRole('button', { name: /Confirm Transcript/i }));
    expect(await findByText(/required/i)).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.changeText(input, 'Confirmed synthetic transcript');
    await fireEvent.press(getByRole('button', { name: /Confirm Transcript/i }));
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith('Confirmed synthetic transcript');
    });
  });
});
