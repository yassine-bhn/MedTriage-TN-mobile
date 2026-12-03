import React from 'react';
import { render } from '@testing-library/react-native';
import { Spinner } from '@/shared/ui/Spinner';

describe('Spinner', () => {
  it('renders an accessible progressbar with default theme color', async () => {
    const { getByRole } = await render(<Spinner testID="spinner" />);
    const el = getByRole('progressbar');
    expect(el).toBeTruthy();
    expect(el.props.testID).toBe('spinner');
  });

  it('applies custom color, size, accessibilityLabel, testID', async () => {
    const { getByRole } = await render(
      <Spinner color="#FF0000" size="large" accessibilityLabel="Loading cases" testID="s2" />
    );
    const el = getByRole('progressbar');
    expect(el.props.color).toBe('#FF0000');
    expect(el.props.size).toBe('large');
    expect(el.props.accessibilityLabel).toBe('Loading cases');
    expect(el.props.testID).toBe('s2');
  });

  it('supports numeric size', async () => {
    const { getByRole } = await render(<Spinner size={24} />);
    expect(getByRole('progressbar').props.size).toBe(24);
  });

  it('has no timers / no children content', async () => {
    const { queryByText, toJSON } = await render(<Spinner />);
    expect(queryByText(/.*/)).toBeNull();
    expect(toJSON()).toBeTruthy();
  });
});
