import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { regionalCrew } from '../../src/levels/voices';
import { CHARACTERS } from '../../src/shared/characters';
import { RadioAvatar } from '../../src/ui/radio/RadioAvatar';

it('zeigt für jeden Streckenlokführer ein eigenes Funkporträt', () => {
  render(
    <>
      {regionalCrew.relief.map((speaker) => (
        <RadioAvatar key={speaker} kind="driver" speaker={speaker} />
      ))}
    </>,
  );
  const images = regionalCrew.relief.map((id) =>
    screen.getByRole('img', { name: CHARACTERS[id].name }).getAttribute('src'),
  );
  expect(images.every(Boolean)).toBe(true);
  expect(new Set(images).size).toBe(6);
});
