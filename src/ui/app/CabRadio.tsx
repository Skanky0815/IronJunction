import { useEffectEvent, useLayoutEffect, useState } from 'react';
import {
  cabOptions,
  type RadioOption,
} from '../../simulation/cab-destinations';
import type { CabAction } from '../../shared/protocol';
import type { Consist } from '../../shared/types';
import type { AppCtx } from './derive';
import { blocked } from './cab-keys';
import './cab-radio.css';

type Props = { ctx: AppCtx; c: Consist; send: (a: CabAction) => void };
type Row = { text: string; select: () => void };
type Menu = { options?: RadioOption[]; via?: RadioOption; page: number };
const size = 7;

function useRadioKeys(
  ctx: AppCtx,
  menu: Menu | null,
  toggle: () => void,
  rows: Row[],
  next: () => void,
) {
  const key = useEffectEvent((e: KeyboardEvent) => {
    if (blocked(ctx, e)) return;
    const k = e.key.toLowerCase();
    if (k !== 'f' && (!menu || !/^([0-9]|escape)$/.test(k))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (k === 'f' || k === 'escape') toggle();
    else if (k === '0') next();
    else rows[Number(k) - 1]?.select();
  });
  useLayoutEffect(() => {
    const press = (e: KeyboardEvent) => key(e);
    window.addEventListener('keydown', press, true);
    return () => window.removeEventListener('keydown', press, true);
  }, []);
}

function routeChoices({ id, routes }: RadioOption, send: Props['send']): Row[] {
  return [
    ...routes.map(([p]) => ({
      text: 'Über ' + p.label,
      select: () => send({ kind: 'request', id, via: p.edgeId }),
    })),
    {
      text: 'Wie es dir am besten passt',
      select: () => send({ kind: 'request', id }),
    },
  ];
}

function choices(
  menu: Menu | null,
  c: Consist,
  open: (menu: Menu) => void,
  choose: () => void,
  send: Props['send'],
): Row[] {
  if (!menu) return [];
  if (menu.via) return routeChoices(menu.via, send);
  if (menu.options)
    return menu.options.map((o) => ({
      text: o.phrase,
      select: () =>
        o.routes.length > 1
          ? open({ page: 0, via: o })
          : send({ kind: 'request', id: o.id }),
    }));
  return actions(c, choose, send);
}
function actions(c: Consist, choose: () => void, send: Props['send']): Row[] {
  const r = c.cab!.request;
  if (!r) return [];
  const rows: Row[] = [
    { text: 'Wie sieht’s aus?', select: () => send({ kind: 'ask' }) },
  ];
  if (c.speed || c.uncoupling) return rows;
  if (r.phase === 'clear')
    rows.unshift({
      text: 'Bin frei',
      select: () => send({ kind: 'reportFree' }),
    });
  return [
    ...rows,
    { text: 'Anderes Ziel', select: choose },
    { text: 'Hat sich erledigt', select: () => send({ kind: 'withdraw' }) },
  ];
}

type ListProps = {
  title: string;
  rows: Row[];
  page: number;
  pages: number;
  next: () => void;
  toggle: () => void;
};
function List({ title, rows, page, pages, next, toggle }: ListProps) {
  return (
    <section className="cab-radio" aria-label="Anfrage ans Stellwerk">
      <header>
        <b>Anfrage ans Stellwerk</b>
        <button onClick={toggle} aria-label="Anfrage schließen">
          Esc ×
        </button>
      </header>
      <span>{title}</span>
      {rows.map(({ text, select }, i) => (
        <button key={i} onClick={select}>
          <kbd>{i + 1}</kbd>
          {text}
        </button>
      ))}
      {pages > 1 && (
        <button onClick={next}>
          <kbd>0</kbd>Weitere Ziele · {page + 1} / {pages} →
        </button>
      )}
    </section>
  );
}

function prompt(c: Consist, menu: Menu) {
  if (menu.via) return menu.via.phrase + ' · Über welchen Weg?';
  if (!menu.options && c.cab!.request) return c.cab!.request.legs.at(-1)!.label;
  if (c.speed || c.uncoupling) return 'Zum Anfragen bitte anhalten.';
  if (c.target !== null && !c.cab!.request) return 'Zuerst den Fahrweg lösen.';
  return menu.options?.length
    ? 'Wohin möchtest du?'
    : 'Keine erreichbaren Ziele.';
}

function useMenu({ ctx, c, send }: Props) {
  const [menu, open] = useState<Menu | null>(null);
  const choose = () => open({ page: 0, options: cabOptions(ctx.state, c) });
  const toggle = () => {
    if (menu) open(null);
    else if (c.cab!.request || c.target !== null) open({ page: 0 });
    else choose();
  };
  const rows = choices(menu, c, open, choose, (a) => {
    open(null);
    send(a);
  });
  const page = menu?.page ?? 0,
    pages = Math.ceil(rows.length / size);
  const visible = rows.slice(page * size, (page + 1) * size);
  const next = () => {
    if (menu && pages > 1) open({ ...menu, page: (page + 1) % pages });
  };
  useRadioKeys(ctx, menu, toggle, visible, next);
  return { menu, toggle, visible, page, pages, next };
}
export function CabRadio(props: Props) {
  const { menu, toggle, visible, page, pages, next } = useMenu(props);
  const { c } = props;
  return (
    <>
      <button aria-expanded={!!menu} onClick={toggle}>
        Anfrage · F
      </button>
      {menu && (
        <List
          title={prompt(c, menu)}
          rows={visible}
          page={page}
          pages={pages}
          next={next}
          toggle={toggle}
        />
      )}
    </>
  );
}

export function CabReply({ c }: { c: Consist }) {
  const r = c.cab?.request;
  if (!r) return null;
  const goal = r.legs.at(-1)!.label;
  return (
    <output className="cab-reply">
      {!r.message.includes(goal) && goal + ' · '}
      {r.message}
    </output>
  );
}
