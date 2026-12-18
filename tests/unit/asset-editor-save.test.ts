import { describe, expect, it } from 'vitest';
import text from '../../src/rendering/pwpost.params.json?raw';
import { applySave } from '../../src/review/asset-editor/editor-save';
import { saveToFile } from '../../src/review/asset-editor/editor-save-entry';
import { editTargets } from '../../src/review/asset-editor/editor-targets';
import { refusal } from '../../src/review/asset-editor/editor-service';

const FILE = 'src/rendering/pwpost.params.json';
const targets = editTargets();
const lengthChange = (from = 0.89, to = 0.91) => ({
  kind: 'part',
  id: 'cab-underplate',
  field: 'length',
  from,
  to,
});
const request = (changes: unknown[], extra = {}) => ({
  asset: 'pwpost',
  variant: 'standard',
  changes,
  ...extra,
});
const diffLines = (a: string, b: string) => {
  const left = a.split('\n'),
    right = b.split('\n');
  expect(right).toHaveLength(left.length);
  return right.filter((line, i) => line !== left[i]);
};

describe('asset editor save', () => {
  it('writes exactly one parameter for a 20 mm longer sheet', () => {
    const { result, text: written } = applySave(
      text,
      request([lengthChange()]),
      targets,
    );
    expect(result).toEqual({ status: 'saved', file: FILE, changed: 1 });
    expect(diffLines(text, written!)).toEqual(['          "length": 0.91,']);
  });
  it('writes both values when the outer edge moves', () => {
    const changes = [
      lengthChange(),
      {
        kind: 'part',
        id: 'cab-underplate',
        field: 'x',
        from: -5.35,
        to: -5.37,
      },
    ];
    const { text: written } = applySave(text, request(changes), targets);
    expect(diffLines(text, written!)).toEqual([
      '          "x": -5.37,',
      '          "length": 0.91,',
    ]);
  });
  it('reports a conflict and writes nothing when the file changed', () => {
    const { result, text: written } = applySave(
      text,
      request([lengthChange(0.88)]),
      targets,
    );
    expect(result).toMatchObject({
      status: 'conflict',
      conflicts: [
        { change: 'cab-underplate.length', expected: 0.88, found: 0.89 },
      ],
    });
    expect(written).toBeUndefined();
  });
  it('writes nothing when the values already match', () => {
    const { result, text: written } = applySave(
      text,
      request([lengthChange(0.89, 0.89)]),
      targets,
    );
    expect(result).toMatchObject({ status: 'saved', changed: 0 });
    expect(written).toBeUndefined();
  });
  it.each([
    ['unknown asset', request([lengthChange()], { asset: 'g10' })],
    ['unknown variant', request([lengthChange()], { variant: 'umbau' })],
    ['locked part', request([{ ...lengthChange(), id: 'cab' }])],
    ['unknown field', request([{ ...lengthChange(), field: 'color' }])],
    ['zero length', request([lengthChange(0.89, 0)])],
    [
      'huge position',
      request([{ ...lengthChange(), field: 'z', from: 1.25, to: 800 }]),
    ],
    ['text value', request([lengthChange(0.89, '0.9' as unknown as number)])],
    ['no changes', request([])],
    [
      'unknown anchor',
      request([
        { kind: 'anchor', id: 'nope', from: null, to: { x: 0, y: 0, z: 0 } },
      ]),
    ],
    [
      'unknown library part',
      request([
        {
          kind: 'added',
          from: [],
          to: [
            {
              id: 'a',
              label: 'A',
              origin: { x: 0, y: 0, z: 0 },
              source: { kind: 'link', ref: 'x:y' },
            },
          ],
        },
      ]),
    ],
  ])('rejects %s', (_, body) => {
    const { result, text: written } = applySave(text, body, targets);
    expect(result.status).toBe('invalid');
    expect(written).toBeUndefined();
  });
  it('stores and removes anchor overrides', () => {
    const to = { x: -5.6, y: 0.5, z: 0.4 };
    const set = applySave(
      text,
      request([{ kind: 'anchor', id: 'shunter:-1', from: null, to }]),
      targets,
    );
    expect(JSON.parse(set.text!).variants.standard.anchors).toEqual({
      'shunter:-1': to,
    });
    const removed = applySave(
      set.text!,
      request([{ kind: 'anchor', id: 'shunter:-1', from: to, to: null }]),
      targets,
    );
    expect(removed.text).toBe(text);
  });
  it('changes only the requested variant', () => {
    const doc = JSON.parse(text);
    doc.variants.umbau = structuredClone(doc.variants.standard);
    const twoVariants = `${JSON.stringify(doc, null, 2)}\n`;
    const local = {
      ...targets,
      asset: (id: string) => {
        const target = targets.asset(id);
        return target && { ...target, variants: ['standard', 'umbau'] };
      },
    };
    const { text: written } = applySave(
      twoVariants,
      request([lengthChange()], { variant: 'umbau' }),
      local,
    );
    const after = JSON.parse(written!);
    expect(after.variants.standard).toEqual(doc.variants.standard);
    expect(after.variants.umbau.parts['cab-underplate'].length).toBe(0.91);
  });
  it('resolves the file from the asset id and ignores paths from the client', async () => {
    const written: string[] = [];
    const files = {
      readFile: async (path: string) => (written.push(`read ${path}`), text),
      writeFile: async (path: string) => void written.push(`write ${path}`),
    };
    const body = request([lengthChange()], {
      file: '/etc/passwd',
      path: '../x',
    });
    await expect(saveToFile(body, '/repo', files)).resolves.toMatchObject({
      status: 'saved',
    });
    expect(written).toEqual([`read /repo/${FILE}`, `write /repo/${FILE}`]);
    await expect(
      saveToFile({ asset: '../../etc' }, '/repo', files),
    ).resolves.toMatchObject({ status: 'invalid' });
    expect(written).toHaveLength(2);
  });
  it('accepts only local JSON requests from its own page', () => {
    const req = (
      remoteAddress: string,
      headers: Record<string, string>,
      method = 'POST',
    ) =>
      ({
        method,
        headers: { host: 'localhost:5173', ...headers },
        socket: { remoteAddress },
      }) as unknown as Parameters<typeof refusal>[0];
    const json = { 'content-type': 'application/json' };
    expect(refusal(req('127.0.0.1', json))).toBeNull();
    expect(refusal(req('192.168.1.5', json))).toBe('Nur lokal erreichbar');
    expect(
      refusal(req('127.0.0.1', { ...json, origin: 'http://evil.test' })),
    ).toBe('Fremde Herkunft');
    expect(refusal(req('127.0.0.1', { 'content-type': 'text/plain' }))).toBe(
      'Nur JSON',
    );
    expect(refusal(req('::1', {}, 'PUT'))).toBe('Nur POST');
  });
});
