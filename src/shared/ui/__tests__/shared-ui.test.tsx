import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { TouchButton } from '@/shared/ui/TouchButton';
import { AmenaHeader } from '@/shared/ui/AmenaHeader';
import { getTranslations, SUPPORTED_LOCALES } from '@/shared/i18n/translations';

describe('shared/i18n/translations', () => {
  it('supports French, Tunisian Derja/Arabic, and English with zero diagnosis claims', () => {
    expect(SUPPORTED_LOCALES).toEqual(['fr', 'ar-TN', 'en']);

    for (const locale of SUPPORTED_LOCALES) {
      const t = getTranslations(locale);
      expect(t.disclaimers.notMedicalDevice.length).toBeGreaterThan(10);
      expect(t.disclaimers.noDiagnosis.length).toBeGreaterThan(10);
      expect(t.emergency.samuLabel).toContain('190');
      expect(t.report.possibleCausesHeading.toLowerCase()).not.toContain('you have');
    }
  });
});

describe('shared/ui/TouchButton (mobile-design >= 48dp touch target + a11y)', () => {
  it('enforces minimum 48dp height and triggers onPress with accessibility role', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(
      <TouchButton label="Confirm transcript" onPress={onPress} />
    );

    const button = getByRole('button', { name: 'Confirm transcript' });
    const flattened = Array.isArray(button.props.style)
      ? Object.assign({}, ...button.props.style.filter(Boolean))
      : button.props.style;

    expect(flattened.minHeight).toBeGreaterThanOrEqual(48);
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('prevents double tap when loading', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(
      <TouchButton label="Submit case" onPress={onPress} loading />
    );

    const button = getByRole('button', { name: 'Submit case' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders AmenaHeader with optional back button action', async () => {
    const onBack = jest.fn();
    const { getByText, getByRole } = await render(
      <AmenaHeader title="Case Detail" onBack={onBack} backLabel="Go back" />
    );

    expect(getByText('Case Detail')).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Go back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
