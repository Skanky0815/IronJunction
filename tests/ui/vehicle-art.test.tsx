import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderShell } from './harness';

describe('Fahrzeugportrait', () => {
  it('shows the side portrait of a selected wagon', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Fahrzeuge 7' }));
    fireEvent.click(screen.getByRole('button', { name: /Om 41201/ }));
    const image = document.querySelector('.vehicle-side-image');
    expect(image?.getAttribute('src')).toMatch(/open-side/);
  });
});
