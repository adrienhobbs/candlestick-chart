export interface OHLCVBar {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  trade_count?: number;
  vwap?: number;
}

export interface ChartLine {
  id: string;
  price: number;
  color: string;
  lineWidth?: number;
  lineStyle?: 'solid' | 'dashed' | 'dotted';
  title?: string;
  type?: 'entry' | 'stopLoss' | 'takeProfit' | 'mfe' | 'mae';
  /**
   * Whether this line shows a delete button (when `onDeleteLine` is wired). Set
   * `false` for derived/read-only lines (e.g. a trade overlay) so they can't be
   * "deleted". Defaults to `true`.
   */
  deletable?: boolean;
  /**
   * Whether this line can be dragged to reprice it (when `onLineMove` is wired).
   * Set `false` for derived/read-only lines (e.g. a trade overlay). Independent
   * of `deletable`/`editable`. Defaults to `true`.
   */
  draggable?: boolean;
  /**
   * Whether double-clicking this line opens the edit dialog (when `onLineChange`
   * is wired). Set `false` for derived/read-only lines. Independent of
   * `deletable`/`draggable`. Defaults to `true`.
   */
  editable?: boolean;
  /**
   * Optional time bounds (epoch ms, matching `OHLCVBar.timestamp`). When BOTH
   * `startTime` and `endTime` are set, the line renders as a finite SEGMENT
   * spanning only `[startTime, endTime]` at its price (drawn on the canvas) and
   * auto-hides when its window scrolls out of view — instead of the default
   * infinite full-width price line. Bounded segments are read-only: they get no
   * axis label, delete button, or drag/edit, and ignore `deletable`/`draggable`/
   * `editable`. Endpoints should align to real bar timestamps.
   */
  startTime?: number;
  endTime?: number;
}

/** A shaded horizontal price band (e.g. an MFE↔MAE excursion zone). */
export interface PriceBand {
  id: string;
  /** Upper price bound of the band. */
  top: number;
  /** Lower price bound of the band. */
  bottom: number;
  /** CSS color (use an rgba/low-opacity fill so candles show through). */
  color: string;
  /**
   * Optional time bounds (epoch ms). When BOTH set, the band renders as a finite
   * BOX spanning `[startTime, endTime] × [top, bottom]` (auto-hides off-screen)
   * instead of a full-width band. Endpoints should align to real bar timestamps.
   */
  startTime?: number;
  endTime?: number;
  /**
   * Optional inline labels drawn inside a time-bounded box at its top / bottom
   * edge (e.g. the favorable `+R` and adverse `−R` of an MFE↔MAE excursion).
   * Ignored for full-width (unbounded) bands.
   */
  topLabel?: string;
  bottomLabel?: string;
  /**
   * Optional per-label CSS colors for `topLabel` / `bottomLabel` (e.g. green
   * `+R` / red `−R`). Each defaults to the box's border color when unset, then
   * to a neutral slate. Ignored for full-width (unbounded) bands.
   */
  topLabelColor?: string;
  bottomLabelColor?: string;
}

export interface ChartTrade {
  id: string;
  entryTime: number;   // ms timestamp — must equal an entry bar's timestamp
  exitTime: number;    // ms timestamp — must equal an exit bar's timestamp
  entryPrice: number;
  exitPrice: number;
  outcome: 'win' | 'loss';
  /**
   * Draw this trade's markers faded (its outcome color at reduced opacity) — for a
   * trade that is shown for context but isn't the result being reviewed, e.g. a
   * refused / counterfactual / co-fired trade. Defaults to `false`.
   */
  muted?: boolean;
  /**
   * `arrows` (default): an up arrow under the entry bar and a down arrow over the exit
   * bar. `price`: a ▶ pointing at `entryPrice` on the entry bar and a ◀ pointing at
   * `exitPrice` on the exit bar, so the mark says where the fill was, not just when.
   */
  markerStyle?: 'arrows' | 'price';
}

/**
 * A free-standing series marker (circle / square / arrow, optional text) at a bar,
 * for anything time-anchored that isn't a trade's entry/exit: an excursion
 * extreme, an order fill, a virtual exit, a signal.
 */
export interface ChartMarker {
  id: string;
  /**
   * Epoch ms. Snapped DOWN to the latest bar at or before it (so a fill at 10:37
   * lands on the 10:35 bar of a 5-minute chart); a marker before the first bar is
   * dropped.
   */
  time: number;
  /**
   * When set, the marker is drawn at this exact price (position defaults to
   * `atPriceMiddle`) instead of above/below the bar.
   */
  price?: number;
  /**
   * Defaults to `atPriceMiddle` when `price` is set, else `aboveBar`. An
   * `atPrice*` position without a `price` falls back to `aboveBar`.
   */
  position?: 'aboveBar' | 'belowBar' | 'inBar' | 'atPriceTop' | 'atPriceBottom' | 'atPriceMiddle';
  /**
   * Defaults to `circle`. `arrowRight` (▶) sits left of the bar pointing at its
   * price, `arrowLeft` (◀) right of it: an entry and an exit fill.
   */
  shape?: 'circle' | 'square' | 'arrowUp' | 'arrowDown' | 'arrowRight' | 'arrowLeft';
  /** CSS color. */
  color: string;
  /** Short label drawn beside the marker. */
  text?: string;
  /** Marker size multiplier (lightweight-charts default 1). */
  size?: number;
  /**
   * Draw the outline only — e.g. a counterfactual of a filled marker (the same event
   * in another book). `arrowRight`/`arrowLeft` and hollow markers are drawn by the
   * library's own primitive; their `text` is not drawn.
   */
  hollow?: boolean;
}

/**
 * A vertical marker line at a bar with a label pill on the chart's top edge, for the
 * few events that deserve words on the chart (an entry, an exit). Pills never sit on
 * candles; pills that would overlap stack into a second row.
 */
export interface ChartSignpost {
  id: string;
  /** Epoch ms, snapped down to a bar like `ChartMarker.time`. */
  time: number;
  label: string;
  /** CSS color (hex for a tinted line) of the pill and its line. */
  color: string;
}

/**
 * A small mark on the event rail, a strip along the bottom of the price pane: for
 * time-anchored events that aren't a price on the chart (a timer that would have
 * fired, an excursion extreme), kept off the candles.
 */
export interface ChartRailMarker {
  id: string;
  /** Epoch ms, snapped down to a bar. */
  time: number;
  color: string;
  /** Defaults to `circle`. */
  shape?: 'circle' | 'square' | 'triangleUp' | 'triangleDown' | 'diamond';
  hollow?: boolean;
  /** One or two characters drawn beside the mark when there is room. */
  label?: string;
}

/**
 * Visual theme for the chart canvas itself (background, grid, axes, crosshair,
 * candles, volume). Pass a partial to `<ChartComponent theme={...} />`; omitted
 * keys fall back to the library default (a slate dark theme). All values are CSS
 * color strings — resolve any design tokens to concrete colors before passing
 * (the canvas can't read CSS custom properties).
 */
export interface ChartTheme {
  /** Pane background. */
  background: string;
  /** Axis tick + label text. */
  textColor: string;
  /** Optional font family for axis/crosshair labels. */
  fontFamily?: string;
  /**
   * Optional font size (px) for the price and time axis labels and the crosshair
   * labels. Smaller text also narrows the price axis. Omit for the
   * lightweight-charts default (12).
   */
  fontSize?: number;
  /** Grid lines. */
  gridColor: string;
  /** Price/time axis border line. */
  axisBorderColor: string;
  /** Crosshair lines. */
  crosshairColor: string;
  /** Separator between stacked panes (price / volume / indicators). */
  paneSeparatorColor: string;
  /** Up (bullish) candle body + wick. */
  upColor: string;
  /** Down (bearish) candle body + wick. */
  downColor: string;
  /** Up volume bar (an alpha suffix is fine, e.g. "#8fbc8f59"). */
  volumeUpColor: string;
  /** Down volume bar. */
  volumeDownColor: string;
}
