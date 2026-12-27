"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type ValueAnimationTransition,
} from "motion/react";
import {
  AudioLines,
  CalendarCheck,
  Check,
  CircleUserRound,
  Columns2,
  Droplet,
  Frame,
  ListFilter,
  Moon,
  Mountain,
  Slash,
  Smile,
  Tag,
  Triangle,
  Asterisk,
  X,
  Circle,
  type LucideProps,
} from "lucide-react";

/**
 * A resizable deals table that reflows between three layouts.
 *
 * A showcase, not a reusable component yet: the deals live in this file and
 * there is no props API.
 */

// ─── Tuning ──────────────────────────────────────────────────────────────────

/** Card width (px) below which the list is compact. */
const COMPACT_MAX = 560;
/** Card width (px) below which the list is split; at or above it is wide. */
const SPLIT_MAX = 760;
const MIN_WIDTH = 360;
const INITIAL_WIDTH = 640;

/** The reflow spring. `bounce` is the overshoot; `visualDuration` is how long
 *  it takes to visually reach the target (the tail settles after). */
const SPRING = { type: "spring", visualDuration: 0.42, bounce: 0.3 } as const;
/** Delay added per row, top to bottom. Headers count as rows. */
const ROW_STAGGER = 0.03;
/** How long a row counts as "still travelling" after it starts. A breakpoint
 *  crossed in this window retargets that row immediately instead of making it
 *  sit out its stagger delay mid-flight. */
const IN_FLIGHT = SPRING.visualDuration * 1.6;
/** Price label crossfade and collaborator fade. */
const FADE = { duration: 0.2, ease: "easeOut" } as const;
const FADE_OUT = { duration: 0.14, ease: "easeIn" } as const;
/** Stands in for the spring under prefers-reduced-motion. */
const REDUCED_MOVE = { duration: 0.2, ease: "easeOut" } as const;

// ─── Data ────────────────────────────────────────────────────────────────────

type Mode = "compact" | "split" | "wide";
type Stage = "proposal" | "demo" | "leads" | "won";
type Person = { initials: string; color: string };
type Deal = {
  id: string;
  name: string;
  amount: number;
  date: string;
  logo: { bg: string; fg: string; Icon: ComponentType<LucideProps> };
  owner: Person;
  collaborators: Person[];
};

// Logo and avatar colours stand in for customers' own artwork, so they stay
// fixed in both themes. Everything else resolves to a token.
const P = {
  ada: { initials: "AO", color: "#7c5a46" },
  ben: { initials: "BK", color: "#b48a76" },
  cal: { initials: "CR", color: "#3f3a36" },
  dee: { initials: "DM", color: "#8c3b4a" },
  eli: { initials: "EW", color: "#5b6b7a" },
  fay: { initials: "FN", color: "#c08a6a" },
  gus: { initials: "GT", color: "#4b5a3c" },
  hal: { initials: "HL", color: "#6f86b8" },
  ivy: { initials: "IV", color: "#2d2a33" },
} satisfies Record<string, Person>;

const GROUPS: { stage: Stage; label: string; deals: Deal[] }[] = [
  {
    stage: "proposal",
    label: "Proposal",
    deals: [
      {
        id: "tideline",
        name: "Tideline",
        amount: 450,
        date: "27 Aug",
        logo: { bg: "#1f7cf2", fg: "#fff", Icon: Droplet },
        owner: P.ada,
        collaborators: [P.cal, P.eli],
      },
      {
        id: "bramble",
        name: "Bramble",
        amount: 24000,
        date: "15 Oct",
        logo: { bg: "#fde3d6", fg: "#d2531c", Icon: Circle },
        owner: P.ben,
        collaborators: [P.ivy],
      },
      {
        id: "ashford",
        name: "Ashford",
        amount: 52000,
        date: "29 Oct",
        logo: { bg: "#d0603a", fg: "#fff", Icon: Mountain },
        owner: P.cal,
        collaborators: [P.fay],
      },
    ],
  },
  {
    stage: "demo",
    label: "Demo",
    deals: [
      {
        id: "fielded",
        name: "Fielded",
        amount: 320,
        date: "12 Sept",
        logo: { bg: "#123d24", fg: "#fff", Icon: Frame },
        owner: P.dee,
        collaborators: [P.ben, P.dee],
      },
      {
        id: "alvi",
        name: "alvi.sh",
        amount: 10000,
        date: "3 Sept",
        logo: { bg: "#f1ecff", fg: "#7b4cf0", Icon: Triangle },
        owner: P.fay,
        collaborators: [P.gus],
      },
      {
        id: "vesper",
        name: "Vesper",
        amount: 18000,
        date: "22 Oct",
        logo: { bg: "#4b3aa8", fg: "#fff", Icon: Moon },
        owner: P.ada,
        collaborators: [P.hal],
      },
    ],
  },
  {
    stage: "leads",
    label: "Leads",
    deals: [
      {
        id: "holloway",
        name: "Holloway",
        amount: 180,
        date: "27 Sept",
        logo: { bg: "#ffe600", fg: "#111", Icon: Asterisk },
        owner: P.ben,
        collaborators: [P.fay, P.eli, P.cal],
      },
      {
        id: "northlane",
        name: "Northlane",
        amount: 36000,
        date: "5 Nov",
        logo: { bg: "#3db51e", fg: "#fff", Icon: Slash },
        owner: P.dee,
        collaborators: [P.eli],
      },
      {
        id: "quietwork",
        name: "Quietwork",
        amount: 12000,
        date: "12 Nov",
        logo: { bg: "#ffffff", fg: "#1b1b1b", Icon: AudioLines },
        owner: P.fay,
        collaborators: [],
      },
    ],
  },
  {
    stage: "won",
    label: "Closed Won",
    deals: [
      {
        id: "wovenpath",
        name: "Wovenpath",
        amount: 125,
        date: "10 Aug",
        logo: { bg: "#1d1d2b", fg: "#fff", Icon: X },
        owner: P.gus,
        collaborators: [P.ivy],
      },
      {
        id: "halden",
        name: "Halden",
        amount: 28000,
        date: "21 Sept",
        logo: { bg: "#ececec", fg: "#f2681c", Icon: Columns2 },
        owner: P.hal,
        collaborators: [P.cal],
      },
    ],
  },
];

const DEAL_COUNT = GROUPS.reduce((n, g) => n + g.deals.length, 0);

// Flatten into visual order so headers take a slot in the stagger.
type Item =
  | {
      kind: "header";
      index: number;
      stage: Stage;
      label: string;
      count: number;
      first: boolean;
    }
  | { kind: "deal"; index: number; deal: Deal };

const ITEMS: Item[] = [];
GROUPS.forEach((g, gi) => {
  ITEMS.push({
    kind: "header",
    index: ITEMS.length,
    stage: g.stage,
    label: g.label,
    count: g.deals.length,
    first: gi === 0,
  });
  g.deals.forEach((deal) =>
    ITEMS.push({ kind: "deal", index: ITEMS.length, deal }),
  );
});

// ─── Layout ──────────────────────────────────────────────────────────────────

const modeFor = (w: number): Mode =>
  w < COMPACT_MAX ? "compact" : w < SPLIT_MAX ? "split" : "wide";
const INITIAL_MODE = modeFor(INITIAL_WIDTH);

// Column positions are arithmetic, not CSS grid, so the browser never has to
// lay the text out to move it. A cell whose position comes from layout is
// snapped to whole device pixels even on its own GPU layer, which makes slow
// drags stutter (0px, .5px, 0px, .5px…). A transform is free to land between.
//
// All x values are relative to the row's content box.
const GAP = 12;
const OWNER = 24;
/** Card width minus row content width: card border + list px-3 + row px-3. */
const GUTTER = 2 * (1 + 12 + 12);
/** Track weights: name · price · collaborators · date. The owner is fixed. */
const TRACKS = {
  split: [2, 1.3, 0, 1.3],
  wide: [2, 1, 0.9, 1.1],
} as const;

type Column = "price" | "collab" | "date";

function column(mode: "split" | "wide", col: Column, cardWidth: number) {
  const [name, price, collab, date] = TRACKS[mode];
  const free = cardWidth - GUTTER - OWNER - GAP * 4;
  const fr = free / (name + price + collab + date);
  const priceX = name * fr + GAP;
  const collabX = priceX + price * fr + GAP;
  if (col === "price") return { x: priceX, width: price * fr };
  if (col === "collab") return { x: collabX, width: collab * fr };
  return { x: collabX + collab * fr + GAP, width: date * fr };
}

/** Where a cell sits at a card width, or null if the mode hides it. `own` is
 *  the measured width that compact, the content-sized mode, depends on. */
type PlaceIn = (mode: Mode, cardWidth: number, own: number) => number | null;

const placeIn: Record<Column, PlaceIn> = {
  // Compact: inline, right after the name (`own` = name width).
  price: (mode, w, own) =>
    mode === "compact" ? own + GAP : column(mode, "price", w).x,
  collab: (mode, w) => (mode === "wide" ? column(mode, "collab", w).x : null),
  // Compact: right-aligned beside the owner (`own` = date width).
  date: (mode, w, own) =>
    mode === "compact"
      ? w - GUTTER - OWNER - GAP - own
      : column(mode, "date", w).x,
};

const inTable = (mode: Mode) => mode !== "compact";
const inCompact = (mode: Mode) => mode === "compact";
const inWide = (mode: Mode) => mode === "wide";

const formatAmount = (n: number) =>
  n < 1000 ? `${n}` : `${Math.round(n / 1000)}k`;

// ─── Reflow ──────────────────────────────────────────────────────────────────

type Crossing = { mode: Mode; delays: number[]; instant: boolean };

/** What a cell needs to move itself. Crossing a breakpoint is an event rather
 *  than React state: rendering and measuring every row costs several frames,
 *  exactly when the springs are trying to start. */
type Reflow = {
  /** Live card width. */
  width: MotionValue<number>;
  /** Device pixels per CSS pixel to snap resting text to; 0 while the handle is
   *  held, when text is free to land between pixels. */
  snap: MotionValue<number>;
  reduce: boolean;
  subscribe: (fn: (c: Crossing) => void) => () => void;
};

function useCrossing({ subscribe }: Reflow, onCross: (c: Crossing) => void) {
  useLayoutEffect(() => subscribe(onCross));
}

/** A motion value that holds on to its own animation. Left to itself, Motion
 *  loses track of a new animation when the one it replaces happens to finish at
 *  that same instant; the stray then runs on and leaves the cell in the wrong
 *  state. Easy to hit by sweeping back and forth across a breakpoint. */
function useTween(initial: number) {
  const value = useMotionValue(initial);
  const running = useRef<AnimationPlaybackControls | null>(null);
  const stop = () => {
    running.current?.stop();
    running.current = null;
  };
  return {
    value,
    stop,
    jump: (to: number) => {
      stop();
      value.jump(to);
    },
    to: (target: number, transition: ValueAnimationTransition<number>) => {
      stop();
      if (value.get() !== target)
        running.current = animate(value, target, transition);
    },
  };
}

/** x for one cell: its column at the live width, plus an offset that springs
 *  to 0 after a crossing. The two add up, so a drag that carries on through the
 *  spring moves both instead of fighting it. */
function useCellX(
  r: Reflow,
  i: number,
  place: PlaceIn,
  own: MotionValue<number>,
  opacity?: MotionValue<number>,
) {
  const mode = useRef(INITIAL_MODE);
  const offset = useTween(0);

  useCrossing(r, (c) => {
    const w = r.width.get();
    const to = place(c.mode, w, own.get());
    if (to === null) return; // hidden in this mode: fade out where it stands
    const from = place(mode.current, w, own.get()) ?? to;
    mode.current = c.mode;

    if (c.instant || opacity?.get() === 0) {
      offset.jump(0); // nothing on screen to travel from
      return;
    }
    const velocity = offset.value.getVelocity();
    offset.stop();
    offset.jump(from + offset.value.get() - to);
    offset.to(0, {
      ...(r.reduce ? REDUCED_MOVE : { ...SPRING, delay: c.delays[i] }),
      velocity,
    });
  });

  return useTransform(
    [r.width, r.snap, own, offset.value],
    ([w, snap, o, off]: number[]) => {
      const x = place(mode.current, w, o) ?? 0;
      return (snap ? Math.round(x * snap) / snap : x) + off;
    },
  );
}

type Pose = { scale?: number; blur?: number };

/** Fades a cell in and out by mode. It stays in the DOM throughout, hidden from
 *  sight and from assistive tech, so nothing mounts mid-animation. */
function usePresence(
  r: Reflow,
  i: number,
  {
    shownIn,
    from,
    to,
    lag = 0,
  }: { shownIn: (mode: Mode) => boolean; from: Pose; to: Pose; lag?: number },
) {
  const initiallyShown = shownIn(INITIAL_MODE);
  const shown = useRef(initiallyShown);
  const opacity = useTween(initiallyShown ? 1 : 0);
  const scale = useTween(1);
  const blur = useTween(0);

  useCrossing(r, (c) => {
    const next = shownIn(c.mode);
    if (next === shown.current) return;
    shown.current = next;

    if (c.instant) {
      opacity.jump(next ? 1 : 0);
      return;
    }
    // Only a fully hidden cell starts from the enter pose; one caught mid-exit
    // turns around from wherever it is.
    if (next && opacity.value.get() === 0) {
      scale.jump(r.reduce ? 1 : (from.scale ?? 1));
      blur.jump(r.reduce ? 0 : (from.blur ?? 0));
    }
    const delay = c.delays[i] + (next && !r.reduce ? lag : 0);
    const fade = { ...(next ? FADE : FADE_OUT), delay };
    const pose = next || r.reduce ? {} : to;
    opacity.to(next ? 1 : 0, fade);
    scale.to(pose.scale ?? 1, next ? { ...SPRING, delay } : fade);
    blur.to(pose.blur ?? 0, fade);
  });

  return {
    opacity: opacity.value,
    scale: scale.value,
    filter: useTransform(blur.value, (b) => (b > 0 ? `blur(${b}px)` : "none")),
    visibility: useTransform(opacity.value, (o) =>
      o > 0 ? "visible" : "hidden",
    ),
  };
}

/** An element's layout width as a motion value; settles again on font load. */
function useMeasuredWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const width = useMotionValue(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) =>
      width.set(entry.borderBoxSize[0].inlineSize),
    );
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [width]);
  return [ref, width] as const;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function DealsReflow() {
  const reduce = !!useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const modeReadoutRef = useRef<HTMLSpanElement>(null);

  const width = useMotionValue(INITIAL_WIDTH);
  const widthLabel = useTransform(width, (w) => `${w}px`);
  const snap = useMotionValue(1);
  /** The width asked for, before the space available caps it. */
  const wantedRef = useRef(INITIAL_WIDTH);
  const availableRef = useRef(Infinity);

  const modeRef = useRef(INITIAL_MODE);
  const startAtRef = useRef<number[]>(ITEMS.map(() => -Infinity));
  const [listeners] = useState(() => new Set<(c: Crossing) => void>());

  const setWidth = (w: number) => {
    wantedRef.current = Math.max(MIN_WIDTH, w);
    width.set(Math.round(Math.min(availableRef.current, wantedRef.current)));
  };

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let instant = true;
    const stagger = reduce ? 0 : ROW_STAGGER;

    const unsubscribe = width.on("change", (w) => {
      handleRef.current?.setAttribute("aria-valuenow", `${w}`);
      const mode = modeFor(w);
      if (mode === modeRef.current) return;
      modeRef.current = mode;
      if (modeReadoutRef.current) modeReadoutRef.current.textContent = mode;
      if (cardRef.current) cardRef.current.dataset.mode = mode;

      // Per-row delay that keeps the cascade intact across rapid re-crossings.
      const now = performance.now() / 1000;
      const delays = startAtRef.current.map((startAt, i) => {
        if (instant) return 0;
        if (now < startAt) return startAt - now; // hasn't left yet: keep its slot
        if (now < startAt + IN_FLIGHT) return 0; // mid-flight: retarget from here
        return i * stagger; // settled: fresh cascade
      });
      startAtRef.current = delays.map((d) => now + d);
      listeners.forEach((fn) => fn({ mode, delays, instant }));
    });

    // The first report is the initial fit, which snaps rather than animates.
    const ro = new ResizeObserver(() => {
      snap.set(window.devicePixelRatio);
      availableRef.current = wrap.clientWidth;
      const available = availableRef.current;
      handleRef.current?.setAttribute(
        "aria-valuemin",
        `${Math.min(MIN_WIDTH, available)}`,
      );
      handleRef.current?.setAttribute("aria-valuemax", `${available}`);
      width.set(Math.round(Math.min(available, wantedRef.current)));
      instant = false;
    });
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      unsubscribe();
    };
  }, [width, snap, listeners, reduce]);

  const r: Reflow = {
    width,
    snap,
    reduce,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
  };

  // ── Resize from the left edge ──
  // `dragging` lives on the DOM node: as state it would re-render every row at
  // the two moments the hand is most sensitive to a hitch, grab and release.
  const drag = useRef<{ x: number; w: number } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: width.get() };
    snap.set(0);
    if (cardRef.current) cardRef.current.dataset.dragging = "";
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setWidth(drag.current.w - (e.clientX - drag.current.x));
  };
  const onPointerUp = () => {
    drag.current = null;
    snap.set(window.devicePixelRatio);
    if (cardRef.current) delete cardRef.current.dataset.dragging;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 80 : 16;
    if (e.key === "ArrowLeft") setWidth(width.get() + step);
    else if (e.key === "ArrowRight") setWidth(width.get() - step);
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex w-full flex-col items-end gap-3 py-2">
      <div ref={wrapRef} className="@container flex w-full justify-end">
        <motion.div
          ref={cardRef}
          data-mode={INITIAL_MODE}
          style={{ width, maxWidth: "100%" }}
          className="group/card relative rounded-[20px] border border-border bg-surface pb-6 text-[15px] text-content shadow-resting data-dragging:select-none"
        >
          {/* Resize handle — hit area straddles the left edge. */}
          <div
            ref={handleRef}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize deals card"
            aria-valuenow={INITIAL_WIDTH}
            aria-valuemin={MIN_WIDTH}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            className="group absolute -left-3 top-0 bottom-0 z-10 w-6 cursor-ew-resize touch-none outline-none"
          >
            <div className="absolute left-1/2 top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-transparent transition-colors duration-150 group-hover:bg-border-strong group-focus-visible:bg-content-subtle group-data-dragging/card:not-group-hover:bg-content-subtle" />
          </div>

          <div className="flex items-center gap-2.5 px-6 pt-5 pb-3">
            <TrefoilIcon />
            <span className="font-semibold">Deals</span>
            <span className="text-content-subtle">{DEAL_COUNT}</span>
            <ListFilter
              className="ml-auto size-[18px] text-content-subtle"
              strokeWidth={1.75}
            />
          </div>

          <div className="flex flex-col overflow-hidden px-3">
            {ITEMS.map((item) =>
              item.kind === "header" ? (
                <GroupHeader key={item.stage} item={item} r={r} />
              ) : (
                <DealRow
                  key={item.deal.id}
                  deal={item.deal}
                  index={item.index}
                  r={r}
                />
              ),
            )}
          </div>
        </motion.div>
      </div>

      <div className="flex gap-2 font-mono text-[11px] text-content-subtle">
        <motion.span>{widthLabel}</motion.span>
        <span>·</span>
        <span ref={modeReadoutRef}>{INITIAL_MODE}</span>
      </div>
    </div>
  );
}

// ─── Rows ────────────────────────────────────────────────────────────────────

function GroupHeader({
  item,
  r,
}: {
  item: Extract<Item, { kind: "header" }>;
  r: Reflow;
}) {
  const i = item.index;
  return (
    <div
      className={`relative mb-0.5 flex h-10 contain-layout items-center rounded-xl bg-surface-subtle px-3 ${i > 0 ? "mt-1.5" : ""}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <StageIcon stage={item.stage} />
        <span className="truncate">{item.label}</span>
        <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-surface-hover text-[12px] text-content-muted">
          {item.count}
        </span>
      </div>

      {item.first && (
        <>
          <ColumnIcon col="price" shownIn={inTable} i={i} r={r} Icon={Tag} />
          <ColumnIcon
            col="collab"
            shownIn={inWide}
            i={i}
            r={r}
            Icon={CircleUserRound}
          />
          <ColumnIcon
            col="date"
            shownIn={inTable}
            i={i}
            r={r}
            Icon={CalendarCheck}
          />
          <OwnerIcon i={i} r={r} />
        </>
      )}
    </div>
  );
}

/** Header icons fade + scale in on the row's beat. */
const ICON_POSES = { from: { scale: 0.6 }, to: { scale: 0.8 } };

function ColumnIcon({
  col,
  shownIn,
  i,
  r,
  Icon,
}: {
  col: Column;
  shownIn: (mode: Mode) => boolean;
  i: number;
  r: Reflow;
  Icon: ComponentType<LucideProps>;
}) {
  const none = useMotionValue(0);
  const presence = usePresence(r, i, { shownIn, ...ICON_POSES });
  const place: PlaceIn = (mode, w, own) =>
    shownIn(mode) ? placeIn[col](mode, w, own) : null;
  const x = useCellX(r, i, place, none, presence.opacity);
  // Scales about the middle of its column, not of the icon, so it drifts into
  // place as it grows.
  const originX = useTransform(
    r.width,
    (w) =>
      `${column(w < SPLIT_MAX && col !== "collab" ? "split" : "wide", col, w).width / 2}px`,
  );
  return (
    <motion.div
      className="absolute left-3"
      style={{ ...presence, x, originX, willChange: "transform" }}
    >
      <Icon className="size-[18px] text-content-subtle" strokeWidth={1.6} />
    </motion.div>
  );
}

function OwnerIcon({ i, r }: { i: number; r: Reflow }) {
  const presence = usePresence(r, i, { shownIn: inTable, ...ICON_POSES });
  return (
    <motion.div
      className="absolute right-3 flex w-6 justify-center"
      style={presence}
    >
      <Smile className="size-[18px] text-content-subtle" strokeWidth={1.6} />
    </motion.div>
  );
}

function DealRow({
  deal,
  index: i,
  r,
}: {
  deal: Deal;
  index: number;
  r: Reflow;
}) {
  const { Icon } = deal.logo;
  const amount = formatAmount(deal.amount);
  const [nameRef, nameWidth] = useMeasuredWidth();
  const [dateRef, dateWidth] = useMeasuredWidth();
  const none = useMotionValue(0);
  const priceX = useCellX(r, i, placeIn.price, nameWidth);
  const collabX = useCellX(r, i, placeIn.collab, none);
  const dateX = useCellX(r, i, placeIn.date, dateWidth);

  return (
    <div className="relative flex h-11 contain-layout items-center px-3">
      {/* Fixed: logo + name never move. */}
      <div
        ref={nameRef}
        className="flex min-w-0 max-w-[36%] items-center gap-2.5 group-data-[mode=compact]/card:max-w-[50%]"
      >
        <span
          className="grid size-[22px] shrink-0 place-items-center rounded-[6px]"
          style={{
            background: deal.logo.bg,
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
          }}
        >
          <Icon className="size-3" color={deal.logo.fg} strokeWidth={2.5} />
        </span>
        <span className="truncate">{deal.name}</span>
      </div>

      {/* Price: travels between "inline after name" and its own column. */}
      <motion.div
        className="absolute left-3 grid whitespace-nowrap text-content-subtle"
        style={{ x: priceX, willChange: "transform" }}
      >
        <PriceLabel shownIn={inCompact} i={i} r={r}>{`$${amount}`}</PriceLabel>
        <PriceLabel shownIn={inTable} i={i} r={r}>{`USD ${amount}`}</PriceLabel>
      </motion.div>

      {/* Collaborators: wide only, so they only hold GPU layers there. */}
      <motion.div
        className="absolute left-3 flex items-center group-data-[mode=wide]/card:will-change-transform"
        style={{ x: collabX }}
      >
        {deal.collaborators.length === 0 ? (
          <Collaborator k={0} i={i} r={r} className="text-content-subtle">
            –
          </Collaborator>
        ) : (
          deal.collaborators.map((p, k) => (
            <Collaborator
              key={p.initials}
              k={k}
              i={i}
              r={r}
              className={k > 0 ? "-ml-1.5" : ""}
            >
              <Avatar person={p} ring />
            </Collaborator>
          ))
        )}
      </motion.div>

      {/* Date: right-aligned beside owner in compact, own column otherwise.
          Dropped below 300px, where it would run into the price. */}
      <motion.div
        ref={dateRef}
        className="absolute left-3 whitespace-nowrap text-content-subtle @max-[300px]:hidden"
        style={{ x: dateX, willChange: "transform" }}
      >
        {deal.date}
      </motion.div>

      {/* Fixed: owner never moves. */}
      <div className="absolute right-3 flex w-6 justify-center">
        <Avatar person={deal.owner} />
      </div>
    </div>
  );
}

/** Both price formats share one spot and crossfade through a slight blur. */
const LABEL_POSES = { from: { blur: 3 }, to: { blur: 3 } };

function PriceLabel({
  shownIn,
  i,
  r,
  children,
}: {
  shownIn: (mode: Mode) => boolean;
  i: number;
  r: Reflow;
  children: string;
}) {
  const presence = usePresence(r, i, { shownIn, ...LABEL_POSES });
  return (
    <motion.span className="col-start-1 row-start-1" style={presence}>
      {children}
    </motion.span>
  );
}

/** Avatars scale up on the row's beat, each a hair after its neighbour. */
const AVATAR_POSES = { from: { scale: 0.5, blur: 3 }, to: { scale: 0.7 } };

function Collaborator({
  k,
  i,
  r,
  className,
  children,
}: {
  k: number;
  i: number;
  r: Reflow;
  className: string;
  children: ReactNode;
}) {
  const presence = usePresence(r, i, {
    shownIn: inWide,
    lag: k * 0.035,
    ...AVATAR_POSES,
  });
  return (
    <motion.span className={className} style={presence}>
      {children}
    </motion.span>
  );
}

// ─── Bits ────────────────────────────────────────────────────────────────────

function Avatar({ person, ring }: { person: Person; ring?: boolean }) {
  return (
    <span
      className={`grid size-[22px] place-items-center rounded-full text-[8px] font-semibold text-white ${ring ? "ring-2 ring-surface" : ""}`}
      style={{ background: person.color }}
    >
      {person.initials}
    </span>
  );
}

function StageIcon({ stage }: { stage: Stage }) {
  const green = "var(--success)";
  if (stage === "won")
    return (
      <span
        className="grid size-[18px] shrink-0 place-items-center rounded-full"
        style={{ background: green }}
      >
        <Check className="size-[11px] text-success-content" strokeWidth={3.5} />
      </span>
    );
  const ring =
    stage === "proposal"
      ? { stroke: green, dash: "29 15" }
      : stage === "demo"
        ? { stroke: green, dash: "1.6 3" }
        : {
            stroke: "color-mix(in srgb, var(--success) 50%, transparent)",
            dash: undefined,
          };
  return (
    <svg viewBox="0 0 18 18" className="size-[18px] shrink-0" fill="none">
      <circle
        cx="9"
        cy="9"
        r="7"
        stroke={ring.stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={ring.dash}
        transform="rotate(-90 9 9)"
      />
    </svg>
  );
}

function TrefoilIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-5 text-content-subtle"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <circle cx="10" cy="7" r="4.5" />
      <circle cx="7" cy="12" r="4.5" />
      <circle cx="13" cy="12" r="4.5" />
    </svg>
  );
}
