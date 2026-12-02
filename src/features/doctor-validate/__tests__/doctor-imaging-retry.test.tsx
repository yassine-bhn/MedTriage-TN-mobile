import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { I18nProvider } from '@/shared/i18n';
import { ImagingUploadCard } from '@/features/imaging-upload';
import { DoctorValidationCard } from '@/features/doctor-validate';
import { CaseRetryBanner } from '@/features/case-retry';

describe('features/imaging-upload, doctor-validate, case-retry', () => {
  it('handles imaging selection, NEEDS_REUPLOAD reason, and S5-08 note', async () => {
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'synthetic://mri-slice-check', width: 256, height: 256 }],
    });
    const onRequestReupload = jest.fn(async () => undefined);

    const { getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <ImagingUploadCard
          needsReupload
          reuploadReason="Blurred synthetic slice"
          onImageSelected={jest.fn()}
          onRequestReupload={onRequestReupload}
        />
      </I18nProvider>
    );

    expect(getByText(/Blurred synthetic slice/)).toBeTruthy();
    expect(getByText(/S5-08/)).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: /Select Synthetic Image/i }));
    expect(ImagePicker.requestMediaLibraryPermissionsAsync).toHaveBeenCalled();

    await fireEvent.press(getByRole('button', { name: /Request Re-upload/i }));
    await waitFor(() => {
      expect(onRequestReupload).toHaveBeenCalled();
    });
  });

  it('requires opaque signature and final label for doctor ValidateReport (DOCTOR_REVIEW -> VALIDATED)', async () => {
    const onValidate = jest.fn(async () => undefined);
    const onReject = jest.fn(async () => undefined);

    const { getByPlaceholderText, getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <DoctorValidationCard
          caseId="case-synthetic-0001"
          onValidate={onValidate}
          onReject={onReject}
        />
      </I18nProvider>
    );

    expect(getByText(/L5 scope viewer/i)).toBeTruthy();

    await fireEvent.changeText(
      getByPlaceholderText(/Doctor final review label/i),
      'Non-urgent outpatient follow-up'
    );
    await fireEvent.changeText(
      getByPlaceholderText(/Opaque synthetic signature token/i),
      'sig-synthetic-dr-0001'
    );

    await fireEvent.press(getByRole('button', { name: /Validate & Sign/i }));
    await waitFor(() => {
      expect(onValidate).toHaveBeenCalledWith({
        finalLabel: 'Non-urgent outpatient follow-up',
        signature: 'sig-synthetic-dr-0001',
      });
    });
  });

  it('validates missing doctor inputs and supports RejectReport with synthetic reason', async () => {
    const onValidate = jest.fn(async () => undefined);
    const onReject = jest.fn(async () => undefined);

    const { getByPlaceholderText, getByRole, findByText } = await render(
      <I18nProvider initialLocale="en">
        <DoctorValidationCard
          caseId="case-synthetic-0002"
          onValidate={onValidate}
          onReject={onReject}
        />
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: /Validate & Sign/i }));
    expect(await findByText(/required/i)).toBeTruthy();
    expect(onValidate).not.toHaveBeenCalled();

    await fireEvent.press(getByRole('button', { name: /Return for Follow-up/i }));
    expect(await findByText(/follow-up reason is required/i)).toBeTruthy();
    expect(onReject).not.toHaveBeenCalled();

    await fireEvent.changeText(
      getByPlaceholderText(/Synthetic rejection reason/i),
      'Need clearer imaging slice'
    );
    await fireEvent.press(getByRole('button', { name: /Return for Follow-up/i }));
    await waitFor(() => {
      expect(onReject).toHaveBeenCalledWith('Need clearer imaging slice');
    });
  });

  it('triggers manual retry on FAILED case while keeping partial results notice', async () => {
    const onRetry = jest.fn(async () => undefined);
    const { getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <CaseRetryBanner partial onRetry={onRetry} />
      </I18nProvider>
    );

    expect(getByText(/Partial result/i)).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: /Manual Retry/i }));
    await waitFor(() => {
      expect(onRetry).toHaveBeenCalledTimes(1);
    });
  });
});
