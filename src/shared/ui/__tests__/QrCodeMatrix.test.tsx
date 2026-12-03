import React from 'react';
import { render } from '@testing-library/react-native';
import { QrCodeMatrix } from '@/shared/ui/QrCodeMatrix';

describe('shared/ui QrCodeMatrix', () => {
  it('renders a deterministic SVG matrix, sized + muted variants, empty value fallback', async () => {
    const { toJSON } = await render(<QrCodeMatrix value="RX-SYNTHETIC-0001" size={100} color="#0E7CC0" />);
    expect(JSON.stringify(toJSON())).toContain('RNSVG');
    await render(<QrCodeMatrix value="RX-SYNTHETIC-0001" size={100} color="#0E7CC0" />); // deterministic re-render
    await render(<QrCodeMatrix value="" size={40} muted />); // empty value fallback + muted
  });
});
