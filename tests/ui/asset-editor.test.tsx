import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { AssetEditor } from '../../src/review/asset-editor/AssetEditor';

const answer = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  history.replaceState(null, '', '/asset-editor.html');
  fetchMock = vi.fn((_url: string, init?: RequestInit) =>
    init?.method === 'POST'
      ? answer({ status: 'invalid', error: 'unerwartet' }, 400)
      : answer({ status: 'ready' }),
  );
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function lengthen(mm: number) {
  render(<AssetEditor />);
  fireEvent.click(screen.getByRole('button', { name: /cab-underplate/ }));
  const field = screen.getByLabelText(/Länge/);
  fireEvent.change(field, { target: { value: String(mm) } });
  fireEvent.blur(field);
}

it('edits the released underplate and sends only the changed value', async () => {
  lengthen(910);
  expect(screen.getByText('1 Änderung')).toBeTruthy();
  fetchMock.mockImplementationOnce(() =>
    answer(
      {
        status: 'conflict',
        file: 'src/rendering/pwpost.params.json',
        conflicts: [
          { change: 'cab-underplate.length', expected: 0.89, found: 0.9 },
        ],
      },
      409,
    ),
  );
  fireEvent.click(screen.getByRole('button', { name: /Lokal speichern/ }));
  await waitFor(() =>
    expect(screen.getByRole('alert').textContent).toContain(
      'Konflikt – nichts geschrieben',
    ),
  );
  const [, init] = fetchMock.mock.calls.find(([, i]) => i?.method === 'POST')!;
  expect(JSON.parse(init.body)).toEqual({
    asset: 'pwpost',
    variant: 'standard',
    changes: [
      {
        kind: 'part',
        id: 'cab-underplate',
        field: 'length',
        from: 0.89,
        to: 0.91,
      },
    ],
  });
});

it('resets a single part and undoes edits', () => {
  lengthen(930);
  fireEvent.click(screen.getByRole('button', { name: /Teil zurücksetzen/ }));
  expect(screen.getByText('0 Änderungen')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Rückgängig/ }));
  expect(screen.getByText('1 Änderung')).toBeTruthy();
  expect((screen.getByLabelText(/Länge/) as HTMLInputElement).value).toBe(
    '930',
  );
});

it('reports when no dev server can save', async () => {
  fetchMock.mockImplementation(() => Promise.reject(new Error('offline')));
  lengthen(900);
  fireEvent.click(screen.getByRole('button', { name: /Lokal speichern/ }));
  await waitFor(() =>
    expect(screen.getByRole('alert').textContent).toContain(
      'Speichern nicht verfügbar',
    ),
  );
});

it('edits any PwPost part as an override and keeps the inner edge when asked', async () => {
  render(<AssetEditor />);
  const frame = screen
    .getAllByRole('button')
    .find((b) => b.textContent === 'frame')!;
  expect(frame.dataset.locked).toBe('false');
  fireEvent.click(frame);
  expect(screen.getByText('Bearbeitbar')).toBeTruthy();
  const height = screen.getByLabelText(/Höhe/) as HTMLInputElement;
  fireEvent.change(height, {
    target: { value: String(Number(height.value) + 10) },
  });
  fireEvent.blur(height);
  expect(screen.getByText('1 Änderung')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Lokal speichern/ }));
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([, i]) => i?.method === 'POST')).toBe(
      true,
    ),
  );
  const [, init] = fetchMock.mock.calls.find(([, i]) => i?.method === 'POST')!;
  expect(JSON.parse(init.body).changes).toMatchObject([
    { kind: 'override', id: 'pwpost:frame', from: null },
  ]);
  fireEvent.click(screen.getByRole('button', { name: /Teil zurücksetzen/ }));
  fireEvent.click(screen.getByRole('button', { name: /cab-underplate/ }));
  fireEvent.click(screen.getByRole('radio', { name: 'Innen' }));
  const field = screen.getByLabelText(/Länge/);
  fireEvent.change(field, { target: { value: '910' } });
  fireEvent.blur(field);
  expect(
    (screen.getByRole('spinbutton', { name: /Position X/ }) as HTMLInputElement)
      .value,
  ).toBe('-5370');
});

it('opens the shortcut overview with the question mark', () => {
  render(<AssetEditor />);
  fireEvent.keyDown(window, { key: '?' });
  expect(screen.getByRole('dialog', { name: 'Tastenkürzel' })).toBeTruthy();
});
