import React from 'react';
import { render } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n/useTranslation';
import { ModelVersionsList } from '@/entities/model-registry';

describe('entities/model-registry', () => {
  it('renders active registry slots including fixed imaging slot with no hard-coded model', async () => {
    const { getByText } = await render(
      <I18nProvider initialLocale="en">
        <ModelVersionsList
          models={[{ slot: 'imaging', adapter: 'mock', version: 'TBD' }]}
        />
      </I18nProvider>
    );

    expect(getByText(/imaging/i)).toBeTruthy();
    expect(getByText(/mock/i)).toBeTruthy();
    expect(getByText(/TBD/)).toBeTruthy();
    expect(getByText(/No hard-coded model/i)).toBeTruthy();
  });
});
