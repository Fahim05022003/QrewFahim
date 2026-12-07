"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { QrewIcon } from "@/components/ui/Icons";
import { DETAILS_MODAL_DATA, INITIAL_EXPENSES } from "@/lib/seed-data";
import type { DetailsModalEntry, ExpenseRecord } from "@/lib/types";

type ColKey = "recordId" | "spentBy" | "category" | "amount" | "date" | "file";
type AllColKey = ColKey | "actions";
type ViewMode = "list" | "tree" | "folder";
type GroupByKey = "date" | "spentBy" | "category" | "file" | "amount";
type DateDepth = "year" | "month" | "date";

const DATE_DEPTH_OPTIONS: Array<{
  id: DateDepth;
  levelNum: number;
  label: string;
  desc: string;
  pathText: string;
}> = [
  { id: "year", levelNum: 1, label: "Year", desc: "Open Year to view all records directly", pathText: "Year → Records" },
  { id: "month", levelNum: 2, label: "Month", desc: "Year → Month, open Month records directly", pathText: "Year → Month → Records" },
  { id: "date", levelNum: 3, label: "Date", desc: "Year → Month → Date → Date records", pathText: "Year → Month → Date → Records" },
];

const DEFAULT_SORT_CONFIG = {
  id: "recordId-asc",
  col: "recordId" as ColKey,
  dir: "asc" as const,
  label: "File ID (Asc) (default)",
};

const VIEW_MODE_OPTIONS: Array<{ id: ViewMode; label: string }> = [
  { id: "list", label: "List" },
  { id: "tree", label: "Tree" },
  { id: "folder", label: "Folder" },
];

const GROUP_BY_OPTIONS: Array<{ id: GroupByKey; label: string }> = [
  { id: "date", label: "Date" },
  { id: "spentBy", label: "Spent By" },
  { id: "category", label: "Category" },
  { id: "file", label: "File" },
  { id: "amount", label: "Amount" },
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface DayGroupNode {
  key: string;
  label: string;
  dayNum: number;
  timestamp: number;
  recordCount: number;
  totalAmount: number;
  items: ExpenseRecord[];
}

interface MonthGroupNode {
  key: string;
  label: string;
  monthIndex: number;
  recordCount: number;
  totalAmount: number;
  subDays?: DayGroupNode[];
  items?: ExpenseRecord[];
}

interface HierarchyGroupNode {
  key: string;
  label: string;
  recordCount: number;
  totalAmount: number;
  subGroups?: MonthGroupNode[];
  items?: ExpenseRecord[];
}

interface SortRowButton {
  id: string;
  col: ColKey;
  dir: "asc" | "desc";
  btnLabel: string;
  fullLabel: string;
}

interface SortRowGroup {
  isDivider?: false;
  col: ColKey;
  label: string;
  buttons: [SortRowButton, SortRowButton];
}

type SortMenuEntry = SortRowGroup | { isDivider: true; id: string };

const SORT_ROW_GROUPS: SortRowGroup[] = [
  {
    col: "date",
    label: "Date",
    buttons: [
      { id: "date-desc", col: "date", dir: "desc", btnLabel: "Newest", fullLabel: "Date (Newest)" },
      { id: "date-asc", col: "date", dir: "asc", btnLabel: "Oldest", fullLabel: "Date (Oldest)" },
    ],
  },
  {
    col: "spentBy",
    label: "Spent By",
    buttons: [
      { id: "spentBy-asc", col: "spentBy", dir: "asc", btnLabel: "A-Z", fullLabel: "Spent By (A-Z)" },
      { id: "spentBy-desc", col: "spentBy", dir: "desc", btnLabel: "Z-A", fullLabel: "Spent By (Z-A)" },
    ],
  },
  {
    col: "category",
    label: "Category",
    buttons: [
      { id: "category-asc", col: "category", dir: "asc", btnLabel: "A-Z", fullLabel: "Category (A-Z)" },
      { id: "category-desc", col: "category", dir: "desc", btnLabel: "Z-A", fullLabel: "Category (Z-A)" },
    ],
  },
  {
    col: "amount",
    label: "Amount",
    buttons: [
      { id: "amount-asc", col: "amount", dir: "asc", btnLabel: "Lowest", fullLabel: "Amount (Lowest)" },
      { id: "amount-desc", col: "amount", dir: "desc", btnLabel: "Highest", fullLabel: "Amount (Highest)" },
    ],
  },
  {
    col: "file",
    label: "File / Project",
    buttons: [
      { id: "file-asc", col: "file", dir: "asc", btnLabel: "A-Z", fullLabel: "File / Project (A-Z)" },
      { id: "file-desc", col: "file", dir: "desc", btnLabel: "Z-A", fullLabel: "File / Project (Z-A)" },
    ],
  },
  {
    col: "recordId",
    label: "File ID",
    buttons: [
      { id: "recordId-asc", col: "recordId", dir: "asc", btnLabel: "Asc (default)", fullLabel: "File ID (Asc) (default)" },
      { id: "recordId-desc", col: "recordId", dir: "desc", btnLabel: "Desc", fullLabel: "File ID (Desc)" },
    ],
  },
];

const SEARCH_MENU_COLS = new Set<ColKey>(["spentBy", "category", "file"]);

const TABLE_COLUMNS: Array<{ id: AllColKey; label: string }> = [
  { id: "recordId", label: "File ID" },
  { id: "spentBy", label: "Spent By" },
  { id: "category", label: "Category" },
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "file", label: "File / Project" },
  { id: "actions", label: "Action" },
];

const DEFAULT_WIDTHS: Record<AllColKey, number> = {
  recordId: 140,
  spentBy: 220,
  category: 170,
  amount: 135,
  date: 150,
  file: 190,
  actions: 170,
};

const MIN_COLUMN_WIDTHS: Record<AllColKey, number> = {
  recordId: 100,
  spentBy: 95,
  category: 95,
  amount: 90,
  date: 85,
  file: 115,
  actions: 105,
};

function isEmptyValue(val: unknown): boolean {
  if (val === null || val === undefined) return true;
  const str = String(val).trim();
  return str === "" || str === "-" || str === "—" || str === "N/A" || str === "None";
}

function parseExpenseDateParts(dateStr: string): {
  year: string;
  monthIndex: number;
  monthName: string;
  dayNum: number;
  dateLabel: string;
  timestamp: number;
} {
  const trimmed = String(dateStr || "").trim();
  if (!trimmed || trimmed === "-") {
    return { year: "Undated", monthIndex: -1, monthName: "Undated", dayNum: -1, dateLabel: "Undated", timestamp: 0 };
  }
  const isoMatch = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/.exec(trimmed);
  if (isoMatch) {
    const yNum = parseInt(isoMatch[1], 10);
    const mIdx = Math.max(0, Math.min(11, parseInt(isoMatch[2], 10) - 1));
    const dNum = isoMatch[3] ? parseInt(isoMatch[3], 10) : 1;
    const dObj = new Date(yNum, mIdx, dNum);
    const label = `${MONTH_NAMES[mIdx].slice(0, 3)} ${String(dNum).padStart(2, "0")}, ${yNum}`;
    return { year: isoMatch[1], monthIndex: mIdx, monthName: MONTH_NAMES[mIdx], dayNum: dNum, dateLabel: label, timestamp: dObj.getTime() };
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const mIdx = parsed.getMonth();
    const dNum = parsed.getDate();
    return {
      year: String(parsed.getFullYear()),
      monthIndex: mIdx,
      monthName: MONTH_NAMES[mIdx],
      dayNum: dNum,
      dateLabel: trimmed,
      timestamp: parsed.getTime(),
    };
  }
  return { year: "Undated", monthIndex: -1, monthName: "Undated", dayNum: -1, dateLabel: trimmed, timestamp: 0 };
}

function getNumericAmount(item: ExpenseRecord): number {
  if (item.numericAmount != null && !Number.isNaN(item.numericAmount)) return item.numericAmount;
  return parseFloat(String(item.amount || "").replace(/[^0-9.]/g, "")) || 0;
}

function formatCompactCurrency(val: number): string {
  const isWhole = Math.abs(val - Math.round(val)) < 0.005;
  return isWhole
    ? `$${Math.round(val).toLocaleString("en-US")}`
    : `$${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const SPLIT_SEGMENT_COLORS = ["#9E5334", "#C97A53", "#6E5A82", "#3B7A62", "#B8843B", "#4F6D8A"];

function getAmountExtent(rows: ExpenseRecord[]): { minAmt: number; maxAmt: number } {
  if (rows.length === 0) return { minAmt: 0, maxAmt: 0 };
  const amounts = rows.map(getNumericAmount);
  return {
    minAmt: Math.min(...amounts),
    maxAmt: Math.max(...amounts),
  };
}

function sanitizeSplitPoints(points: number[], minAmt: number, maxAmt: number): number[] {
  if (maxAmt <= minAmt + 0.01) return [];
  const valid = points
    .map((n) => Math.round(Number(n) * 100) / 100)
    .filter((n) => Number.isFinite(n) && n > minAmt + 0.001 && n < maxAmt - 0.001)
    .sort((a, b) => a - b);
  const deduped: number[] = [];
  for (const val of valid) {
    if (deduped.length === 0 || Math.abs(val - deduped[deduped.length - 1]) >= 0.01) {
      deduped.push(val);
    }
  }
  return deduped;
}

function buildAmountSplitBuckets(
  rows: ExpenseRecord[],
  splitPoints: number[],
  amtDir: "asc" | "desc"
): HierarchyGroupNode[] {
  if (rows.length === 0) return [];
  const { minAmt, maxAmt } = getAmountExtent(rows);
  const splits = sanitizeSplitPoints(splitPoints, minAmt, maxAmt);
  const bounds = [minAmt, ...splits, maxAmt];

  const sortByAmount = (arr: ExpenseRecord[]) =>
    [...arr].sort((a, b) => {
      const diff = getNumericAmount(a) - getNumericAmount(b);
      return amtDir === "desc" ? -diff : diff;
    });

  const result: HierarchyGroupNode[] = [];
  const intervalCount = bounds.length - 1;
  for (let i = 0; i < intervalCount; i++) {
    const start = bounds[i];
    const end = bounds[i + 1];
    const isFirst = i === 0;
    const isLast = i === intervalCount - 1;

    const matched = sortByAmount(
      rows.filter((item) => {
        const amt = getNumericAmount(item);
        if (isFirst && isLast) return true;
        if (isFirst) return amt <= end + 1e-6;
        if (isLast) return amt > start + 1e-6;
        return amt > start + 1e-6 && amt <= end + 1e-6;
      })
    );

    const label =
      isFirst && isLast && Math.abs(maxAmt - minAmt) < 0.005
        ? formatCompactCurrency(minAmt)
        : isFirst
        ? `${formatCompactCurrency(minAmt)} – ${formatCompactCurrency(end)}`
        : `> ${formatCompactCurrency(start)} – ${formatCompactCurrency(end)}`;

    result.push({
      key: `grp::amount::split::${i}::${start}::${end}`,
      label,
      recordCount: matched.length,
      totalAmount: matched.reduce((acc, r) => acc + getNumericAmount(r), 0),
      items: matched,
    });
  }

  return amtDir === "desc" ? result.reverse() : result;
}

function formatTotalCurrency(total: number): string {
  return `$${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function buildGroupedHierarchy(
  rows: ExpenseRecord[],
  groupBy: GroupByKey,
  sortConfig: { col: ColKey; dir: "asc" | "desc" } | null,
  amountSplitPoints: number[],
  dateMaxDepth: DateDepth
): HierarchyGroupNode[] {
  if (groupBy === "date") {
    const dateDir: "asc" | "desc" = sortConfig?.col === "date" ? sortConfig.dir : "asc";
    const sortByDateTime = (arr: Array<{ item: ExpenseRecord; timestamp: number }>) =>
      [...arr]
        .sort((a, b) => (dateDir === "desc" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp))
        .map((entry) => entry.item);

    const yearMap = new Map<
      string,
      {
        yearLabel: string;
        totalAmount: number;
        recordCount: number;
        rawItems: Array<{ item: ExpenseRecord; timestamp: number }>;
        months: Map<
          string,
          {
            key: string;
            label: string;
            monthIndex: number;
            recordCount: number;
            totalAmount: number;
            rawItems: Array<{ item: ExpenseRecord; timestamp: number }>;
            days: Map<string, DayGroupNode>;
          }
        >;
      }
    >();

    for (const item of rows) {
      const { year, monthIndex, monthName, dayNum, dateLabel, timestamp } = parseExpenseDateParts(item.date);
      const amt = getNumericAmount(item);

      let yearEntry = yearMap.get(year);
      if (!yearEntry) {
        yearEntry = { yearLabel: year, totalAmount: 0, recordCount: 0, rawItems: [], months: new Map() };
        yearMap.set(year, yearEntry);
      }
      yearEntry.totalAmount += amt;
      yearEntry.recordCount += 1;
      yearEntry.rawItems.push({ item, timestamp });

      const monthKey = monthIndex >= 0 ? `${year}::${String(monthIndex).padStart(2, "0")}` : `${year}::undated`;
      let monthEntry = yearEntry.months.get(monthKey);
      if (!monthEntry) {
        monthEntry = {
          key: `month::${monthKey}`,
          label: monthName,
          monthIndex,
          recordCount: 0,
          totalAmount: 0,
          rawItems: [],
          days: new Map(),
        };
        yearEntry.months.set(monthKey, monthEntry);
      }
      monthEntry.recordCount += 1;
      monthEntry.totalAmount += amt;
      monthEntry.rawItems.push({ item, timestamp });

      const dayKey = dayNum >= 0 ? `${monthKey}::${String(dayNum).padStart(2, "0")}` : `${monthKey}::${dateLabel}`;
      let dayEntry = monthEntry.days.get(dayKey);
      if (!dayEntry) {
        dayEntry = {
          key: `day::${dayKey}`,
          label: dateLabel,
          dayNum,
          timestamp,
          recordCount: 0,
          totalAmount: 0,
          items: [],
        };
        monthEntry.days.set(dayKey, dayEntry);
      }
      dayEntry.items.push(item);
      dayEntry.recordCount += 1;
      dayEntry.totalAmount += amt;
    }

    return Array.from(yearMap.entries())
      .sort(([yA], [yB]) => {
        if (yA === "Undated") return 1;
        if (yB === "Undated") return -1;
        return sortConfig?.col === "date" && dateDir === "asc"
          ? parseInt(yA, 10) - parseInt(yB, 10)
          : parseInt(yB, 10) - parseInt(yA, 10);
      })
      .map(([yearKey, entry]) => {
        if (dateMaxDepth === "year") {
          return {
            key: `year::${yearKey}`,
            label: entry.yearLabel,
            recordCount: entry.recordCount,
            totalAmount: entry.totalAmount,
            items: sortByDateTime(entry.rawItems),
          };
        }

        const subGroups: MonthGroupNode[] = Array.from(entry.months.values())
          .sort((a, b) => {
            if (a.monthIndex < 0) return 1;
            if (b.monthIndex < 0) return -1;
            return dateDir === "desc" ? b.monthIndex - a.monthIndex : a.monthIndex - b.monthIndex;
          })
          .map((m) => {
            if (dateMaxDepth === "month") {
              return {
                key: m.key,
                label: m.label,
                monthIndex: m.monthIndex,
                recordCount: m.recordCount,
                totalAmount: m.totalAmount,
                items: sortByDateTime(m.rawItems),
              };
            }
            return {
              key: m.key,
              label: m.label,
              monthIndex: m.monthIndex,
              recordCount: m.recordCount,
              totalAmount: m.totalAmount,
              subDays: Array.from(m.days.values()).sort((a, b) => {
                if (a.dayNum < 0) return 1;
                if (b.dayNum < 0) return -1;
                if (dateDir === "desc") {
                  return b.dayNum !== a.dayNum ? b.dayNum - a.dayNum : b.timestamp - a.timestamp;
                }
                return a.dayNum !== b.dayNum ? a.dayNum - b.dayNum : a.timestamp - b.timestamp;
              }),
            };
          });

        return {
          key: `year::${yearKey}`,
          label: entry.yearLabel,
          recordCount: entry.recordCount,
          totalAmount: entry.totalAmount,
          subGroups,
        };
      });
  }

  if (groupBy === "amount") {
    const amtDir: "asc" | "desc" = sortConfig?.col === "amount" && sortConfig.dir === "desc" ? "desc" : "asc";
    return buildAmountSplitBuckets(rows, amountSplitPoints, amtDir);
  }

  const groupMap = new Map<string, { label: string; isEmpty: boolean; totalAmount: number; items: ExpenseRecord[] }>();
  for (const item of rows) {
    const rawVal = String(item[groupBy] || "").trim();
    const empty = isEmptyValue(rawVal);
    const label = empty ? "(Empty)" : rawVal;
    const key = empty ? "__EMPTY__" : label.toLowerCase();
    let entry = groupMap.get(key);
    if (!entry) {
      entry = { label, isEmpty: empty, totalAmount: 0, items: [] };
      groupMap.set(key, entry);
    }
    entry.totalAmount += getNumericAmount(item);
    entry.items.push(item);
  }

  return Array.from(groupMap.entries())
    .sort(([, a], [, b]) => {
      if (a.isEmpty !== b.isEmpty) return a.isEmpty ? 1 : -1;
      return a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: "base" });
    })
    .map(([, entry]) => ({
      key: `grp::${groupBy}::${entry.label}`,
      label: entry.label,
      recordCount: entry.items.length,
      totalAmount: entry.totalAmount,
      items: entry.items,
    }));
}

function renderHighlightedText(text: string, queries: string[]): React.ReactNode {
  if (!text) return "";
  const validQueries = queries
    .filter((q) => q && typeof q === "string" && q.trim().length > 0)
    .map((q) => q.trim())
    .sort((a, b) => b.length - a.length);

  if (validQueries.length === 0) return text;

  const escaped = validQueries.map((q) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = validQueries.some((q) => q.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      return (
        <mark key={idx} className="search-highlight">
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getNextRecordId(records: ExpenseRecord[]): string {
  let maxNum = 0;
  for (const rec of records) {
    const m = /^REC-(\d+)$/i.exec(String(rec.recordId || "").trim());
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `REC-${String(maxNum + 1).padStart(3, "0")}`;
}

function getTodayFormattedDate(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function normalizeExpenseAmount(raw: string, fallbackAmount = "$0.00", fallbackNum = 0): { amount: string; numericAmount: number } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { amount: fallbackAmount, numericAmount: fallbackNum };
  }
  const cleanNumeric = trimmed.replace(/[$,\s]/g, "");
  const parsed = parseFloat(trimmed.replace(/[^0-9.]/g, ""));
  if (!Number.isNaN(parsed) && /^\d+(?:\.\d+)?$/.test(cleanNumeric)) {
    return { amount: `$${parsed.toFixed(2)}`, numericAmount: parsed };
  }
  return {
    amount: trimmed.startsWith("$") ? trimmed : `$${trimmed}`,
    numericAmount: !Number.isNaN(parsed) ? parsed : fallbackNum,
  };
}

function ExpenseRecordForm({
  item,
  defaultRecordId,
  submitLabel,
  onSave,
  onCancel,
}: {
  item: ExpenseRecord | null;
  defaultRecordId: string;
  submitLabel: string;
  onSave: (payload: Omit<ExpenseRecord, "id" | "archived">) => void;
  onCancel: () => void;
}) {
  const [recordId, setRecordId] = useState(item ? item.recordId : defaultRecordId);
  const [spentBy, setSpentBy] = useState(item ? item.spentBy : "");
  const [category, setCategory] = useState(item ? item.category : "Office");
  const [amount, setAmount] = useState(item ? item.amount : "");
  const [date, setDate] = useState(item ? item.date : getTodayFormattedDate());
  const [file, setFile] = useState(item ? item.file : "");
  const [description, setDescription] = useState(item ? item.description : "");

  return (
    <form
      id="expense-record-form"
      style={{ display: "flex", flexDirection: "column", gap: "14px" }}
      onSubmit={(e) => {
        e.preventDefault();
        const normalized = normalizeExpenseAmount(
          amount,
          item ? item.amount : "$0.00",
          item ? item.numericAmount : 0
        );
        onSave({
          recordId: recordId.trim() || defaultRecordId,
          spentBy: spentBy.trim() || item?.spentBy || "-",
          category,
          amount: normalized.amount,
          numericAmount: normalized.numericAmount,
          date: date.trim() || item?.date || getTodayFormattedDate(),
          file: file.trim() || item?.file || "-",
          description: description.trim() || "-",
        });
      }}
    >
      <div className="form-row-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div className="form-group">
          <label className="form-label">
            File ID <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            id="edit-record-id"
            placeholder="e.g. REC-011"
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">
            Spent By <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            id="edit-spent-by"
            placeholder="e.g. Sakib"
            value={spentBy}
            onChange={(e) => setSpentBy(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-row-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div className="form-group">
          <label className="form-label">
            Category <span className="required">*</span>
          </label>
          <select className="form-input" id="edit-category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Office">Office</option>
            <option value="MMD">MMD</option>
            <option value="Levy Fund">Levy Fund</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">
            Amount <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            id="edit-amount"
            placeholder="e.g. $250.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-row-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div className="form-group">
          <label className="form-label">
            Date <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            id="edit-date"
            placeholder="e.g. Dec 05, 2026"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">
            File / Project <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            id="edit-file"
            placeholder="e.g. Schumi 2"
            value={file}
            onChange={(e) => setFile(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Description / Notes</label>
        <input
          type="text"
          className="form-input"
          id="edit-desc"
          placeholder="Optional description or notes"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="modal-footer" style={{ padding: "12px 0 0", marginTop: "4px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-save-expense">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function AmountSplitModalContent({
  rows,
  initialPoints,
  onCancel,
  onApply,
}: {
  rows: ExpenseRecord[];
  initialPoints: number[];
  onCancel: () => void;
  onApply: (nextPoints: number[]) => void;
}) {
  const { minAmt, maxAmt } = useMemo(() => getAmountExtent(rows), [rows]);
  const span = Math.max(0, maxAmt - minAmt);
  const canSplit = rows.length > 0 && span > 1;

  const [draftPoints, setDraftPoints] = useState<number[]>(() => sanitizeSplitPoints(initialPoints, minAmt, maxAmt));
  const [pointInput, setPointInput] = useState("");
  const [inputHint, setInputHint] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);

  const recordAmounts = useMemo(() => rows.map(getNumericAmount), [rows]);
  const previewBuckets = useMemo(() => buildAmountSplitBuckets(rows, draftPoints, "asc"), [rows, draftPoints]);

  const toPercent = (val: number) => (span > 0 ? Math.max(0, Math.min(100, ((val - minAmt) / span) * 100)) : 0);

  const valueFromClientX = useCallback(
    (clientX: number): number | null => {
      const track = trackRef.current;
      if (!track || !canSplit) return null;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return null;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const minValid = Math.ceil(minAmt + 1);
      const maxValid = Math.floor(maxAmt - 1);
      if (maxValid < minValid) return null;
      return Math.max(minValid, Math.min(maxValid, Math.round(minAmt + frac * span)));
    },
    [canSplit, minAmt, maxAmt, span]
  );

  useEffect(() => {
    if (dragIdx === null) return;

    const handleMove = (e: MouseEvent) => {
      const nextVal = valueFromClientX(e.clientX);
      if (nextVal === null) return;
      justDraggedRef.current = true;
      setDraftPoints((prev) => {
        const current = prev[dragIdx];
        if (current === undefined) return prev;
        let resolved = nextVal;
        const others = prev.filter((_, idx) => idx !== dragIdx);
        while (others.some((p) => Math.abs(p - resolved) < 1) && resolved < Math.floor(maxAmt - 1)) {
          resolved += 1;
        }
        while (others.some((p) => Math.abs(p - resolved) < 1) && resolved > Math.ceil(minAmt + 1)) {
          resolved -= 1;
        }
        if (others.some((p) => Math.abs(p - resolved) < 0.01)) return prev;
        const updated = [...others, resolved].sort((a, b) => a - b);
        const newIdx = updated.indexOf(resolved);
        if (newIdx !== -1 && newIdx !== dragIdx) {
          setDragIdx(newIdx);
        }
        return updated;
      });
    };

    const handleUp = () => {
      setDragIdx(null);
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 60);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragIdx, valueFromClientX, minAmt, maxAmt]);

  const addPointValue = (rawVal: number) => {
    if (!canSplit) return;
    const val = Math.round(rawVal * 100) / 100;
    if (!Number.isFinite(val) || val <= minAmt + 0.001 || val >= maxAmt - 0.001) {
      setInputHint(`Enter an amount strictly between ${formatCompactCurrency(minAmt)} and ${formatCompactCurrency(maxAmt)}.`);
      return;
    }
    if (draftPoints.some((p) => Math.abs(p - val) < 0.01)) {
      setInputHint(`${formatCompactCurrency(val)} is already a split point.`);
      return;
    }
    setInputHint(null);
    setDraftPoints((prev) => sanitizeSplitPoints([...prev, val], minAmt, maxAmt));
  };

  const applyEqualParts = (parts: number) => {
    if (!canSplit || parts <= 1) {
      setDraftPoints([]);
      setInputHint(null);
      return;
    }
    const pts: number[] = [];
    for (let i = 1; i < parts; i++) {
      pts.push(Math.round(minAmt + (span * i) / parts));
    }
    setDraftPoints(sanitizeSplitPoints(pts, minAmt, maxAmt));
    setInputHint(null);
  };

  const bounds = [minAmt, ...draftPoints, maxAmt];

  return (
    <div className="amount-split-modal-body" id="amount-split-modal">
      <div className="amount-split-scroll">
        <p className="amount-split-subtitle">
        Click anywhere on the line below to add split points, drag markers to adjust values, or divide into equal folders. Each division creates a dedicated folder in Tree &amp; Folder views.
      </p>

      <div className="amount-split-summary-grid">
        <div className="amount-split-stat-card">
          <span className="amount-split-stat-label">Amount Range</span>
          <span className="amount-split-stat-val">
            {rows.length === 0 ? "$0" : `${formatCompactCurrency(minAmt)} – ${formatCompactCurrency(maxAmt)}`}
          </span>
        </div>
        <div className="amount-split-stat-card">
          <span className="amount-split-stat-label">Split Points</span>
          <span className="amount-split-stat-val" id="split-summary-count">
            {draftPoints.length}
          </span>
        </div>
        <div className="amount-split-stat-card is-accent">
          <span className="amount-split-stat-label">Folders Created</span>
          <span className="amount-split-stat-val" id="split-summary-folders">
            {rows.length === 0 ? 0 : draftPoints.length + 1}
          </span>
        </div>
      </div>

      {!canSplit ? (
        <div className="ui-nested-empty">
          Add at least two records with different amounts (more than $1 apart) to configure split points.
        </div>
      ) : (
        <>
          <div className="amount-pointline-card">
            <div className="amount-pointline-stage">
              <div className="amount-pointline-markers">
                {draftPoints.map((pt, idx) => (
                  <div
                    key={`${pt}-${idx}`}
                    className={`amount-pointline-marker${dragIdx === idx ? " is-dragging" : ""}`}
                    data-split-val={pt}
                    style={{ left: `${toPercent(pt)}%` }}
                    onMouseDown={(e) => {
                      if ((e.target as HTMLElement).closest(".amount-pointline-pill-remove")) return;
                      e.preventDefault();
                      e.stopPropagation();
                      setDragIdx(idx);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="amount-pointline-pill">
                      <span>{formatCompactCurrency(pt)}</span>
                      <button
                        type="button"
                        className="amount-pointline-pill-remove"
                        aria-label={`Remove split at ${formatCompactCurrency(pt)}`}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDraftPoints((prev) => prev.filter((_, i) => i !== idx));
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="amount-pointline-stem" />
                    <div className="amount-pointline-knob" />
                  </div>
                ))}
              </div>

              <div
                className="amount-pointline-hitarea"
                id="amount-pointline-hitarea"
                title="Click on the line to add a split point"
                onClick={(e) => {
                  if (justDraggedRef.current) return;
                  if ((e.target as HTMLElement).closest(".amount-pointline-marker")) return;
                  const clickedVal = valueFromClientX(e.clientX);
                  if (clickedVal !== null) {
                    addPointValue(clickedVal);
                  }
                }}
              >
                <div className="amount-pointline-track" ref={trackRef} id="amount-pointline-track">
                  <div className="amount-pointline-segments">
                    {bounds.slice(0, -1).map((start, idx) => {
                      const end = bounds[idx + 1];
                      const leftPct = toPercent(start);
                      const widthPct = Math.max(0.5, toPercent(end) - leftPct);
                      return (
                        <div
                          key={idx}
                          className="amount-pointline-segment"
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                            backgroundColor: SPLIT_SEGMENT_COLORS[idx % SPLIT_SEGMENT_COLORS.length],
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="amount-pointline-dots" aria-hidden="true">
                {recordAmounts.map((amt, idx) => (
                  <span key={idx} className="amount-pointline-dot" style={{ left: `${toPercent(amt)}%` }} />
                ))}
              </div>

              <div className="amount-pointline-scale">
                <span className="amount-pointline-tick is-start">{formatCompactCurrency(minAmt)}</span>
                <span className="amount-pointline-tick" style={{ left: "25%" }}>
                  {formatCompactCurrency(Math.round(minAmt + span * 0.25))}
                </span>
                <span className="amount-pointline-tick" style={{ left: "50%" }}>
                  {formatCompactCurrency(Math.round(minAmt + span * 0.5))}
                </span>
                <span className="amount-pointline-tick" style={{ left: "75%" }}>
                  {formatCompactCurrency(Math.round(minAmt + span * 0.75))}
                </span>
                <span className="amount-pointline-tick is-end">{formatCompactCurrency(maxAmt)}</span>
              </div>
            </div>
          </div>

          <div className="amount-split-controls-row">
            <div className="amount-split-input-group">
              <input
                type="number"
                step="any"
                className="form-input amount-split-input"
                id="split-point-input"
                placeholder={`e.g. ${Math.round(minAmt + span * 0.3)}`}
                min={minAmt + 1}
                max={maxAmt - 1}
                value={pointInput}
                onChange={(e) => {
                  setPointInput(e.target.value);
                  if (inputHint) setInputHint(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const parsed = Number(pointInput.trim());
                    if (!pointInput.trim() || Number.isNaN(parsed)) {
                      setInputHint("Type a valid amount first.");
                      return;
                    }
                    addPointValue(parsed);
                    if (Number.isFinite(parsed) && parsed > minAmt && parsed < maxAmt) {
                      setPointInput("");
                    }
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="btn-add-split-point"
                onClick={() => {
                  const parsed = Number(pointInput.trim());
                  if (!pointInput.trim() || Number.isNaN(parsed)) {
                    setInputHint("Type a valid amount first.");
                    return;
                  }
                  addPointValue(parsed);
                  if (Number.isFinite(parsed) && parsed > minAmt && parsed < maxAmt && !draftPoints.some((p) => Math.abs(p - parsed) < 0.01)) {
                    setPointInput("");
                  }
                }}
              >
                + Add Point
              </button>
            </div>

            <div className="amount-split-presets">
              <button type="button" className="amount-split-preset-btn" onClick={() => applyEqualParts(1)}>
                1 Folder
              </button>
              <button type="button" className="amount-split-preset-btn" onClick={() => applyEqualParts(2)}>
                2 Equal
              </button>
              <button type="button" className="amount-split-preset-btn" onClick={() => applyEqualParts(3)}>
                3 Equal
              </button>
              <button type="button" className="amount-split-preset-btn" onClick={() => applyEqualParts(4)}>
                4 Equal
              </button>
            </div>
          </div>

          {inputHint ? <div style={{ fontSize: "12px", color: "var(--status-danger, #DC2626)" }}>{inputHint}</div> : null}

          <div className="amount-split-chips-row" id="split-point-chips">
            {draftPoints.length === 0 ? (
              <span className="amount-split-empty-note">
                No split points added — records stay in 1 combined folder ({formatCompactCurrency(minAmt)} – {formatCompactCurrency(maxAmt)}).
              </span>
            ) : (
              draftPoints.map((pt, idx) => (
                <span key={`${pt}-${idx}`} className="amount-split-chip">
                  <span>Split {idx + 1}: {formatCompactCurrency(pt)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${formatCompactCurrency(pt)}`}
                    onClick={() => setDraftPoints((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    ✕
                  </button>
                </span>
              ))
            )}
          </div>

          <div>
            <div className="amount-split-preview-head">Resulting Folders ({previewBuckets.length})</div>
            <div className="amount-split-preview-list" id="split-folder-preview">
              {previewBuckets.map((b, idx) => (
                <div key={b.key} className="amount-split-preview-card">
                  <div className="amount-split-preview-top">
                    <span
                      className="amount-split-preview-swatch"
                      style={{ backgroundColor: SPLIT_SEGMENT_COLORS[idx % SPLIT_SEGMENT_COLORS.length] }}
                    />
                    <span>{b.label}</span>
                  </div>
                  <div className="amount-split-preview-meta">
                    <span>
                      {b.recordCount} {b.recordCount === 1 ? "record" : "records"}
                    </span>
                    <strong>{formatTotalCurrency(b.totalAmount)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      </div>

      <div className="modal-footer" style={{ padding: "14px 20px", flexShrink: 0, justifyContent: "space-between" }}>
        <button
          type="button"
          className="btn btn-secondary"
          id="btn-reset-amount-splits"
          disabled={draftPoints.length === 0}
          onClick={() => {
            setDraftPoints([]);
            setInputHint(null);
          }}
        >
          Reset (1 Folder)
        </button>
        <div style={{ display: "inline-flex", gap: "8px" }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="btn-apply-amount-splits"
            onClick={() => onApply(draftPoints)}
          >
            Apply Folders
          </button>
        </div>
      </div>
    </div>
  );
}

function DateDepthModalContent({
  rows,
  initialDepth,
  onCancel,
  onApply,
}: {
  rows: ExpenseRecord[];
  initialDepth: DateDepth;
  onCancel: () => void;
  onApply: (nextDepth: DateDepth) => void;
}) {
  const [draftDepth, setDraftDepth] = useState<DateDepth>(initialDepth);
  const selectedOpt = DATE_DEPTH_OPTIONS.find((d) => d.id === draftDepth) || DATE_DEPTH_OPTIONS[2];
  const railWidthPct = draftDepth === "year" ? 0 : draftDepth === "month" ? 50 : 100;

  const stats = useMemo(() => {
    const years = new Set<string>();
    const months = new Set<string>();
    const dates = new Set<string>();
    rows.forEach((r) => {
      const p = parseExpenseDateParts(r.date);
      years.add(p.year);
      months.add(`${p.year}::${p.monthIndex}`);
      dates.add(`${p.year}::${p.monthIndex}::${p.dayNum}::${p.dateLabel}`);
    });
    return { years: years.size, months: months.size, dates: dates.size };
  }, [rows]);

  return (
    <div className="amount-split-modal-body" id="date-depth-modal">
      <div className="amount-split-scroll">
        <p className="amount-split-subtitle">
          Choose the deepest date level for Tree &amp; Folder views. Expanding the selected level opens its records directly.
        </p>

        <div className="amount-split-summary-grid">
          <div className="amount-split-stat-card">
            <span className="amount-split-stat-label">Deepest Level</span>
            <span className="amount-split-stat-val" id="date-depth-summary-level">
              {selectedOpt.label}
            </span>
          </div>
          <div className="amount-split-stat-card">
            <span className="amount-split-stat-label">Tree Levels</span>
            <span className="amount-split-stat-val" id="date-depth-summary-count">
              {selectedOpt.levelNum} {selectedOpt.levelNum === 1 ? "Level" : "Levels"}
            </span>
          </div>
          <div className="amount-split-stat-card is-accent">
            <span className="amount-split-stat-label">Records Open At</span>
            <span className="amount-split-stat-val">{selectedOpt.label}</span>
          </div>
        </div>

        <div className="date-depth-stepper-card">
          <div className="date-depth-track-wrap">
            <div className="date-depth-rail" aria-hidden="true">
              <div className="date-depth-rail-fill" style={{ width: `${railWidthPct}%` }} />
            </div>
            {DATE_DEPTH_OPTIONS.map((opt) => {
              const isSelected = draftDepth === opt.id;
              const isReached = opt.levelNum <= selectedOpt.levelNum;
              return (
                <button
                  key={opt.id}
                  type="button"
                  id={`btn-depth-${opt.id}`}
                  data-depth={opt.id}
                  className={`date-depth-step-btn${isReached ? " is-reached" : ""}${isSelected ? " is-selected" : ""}`}
                  onClick={() => setDraftDepth(opt.id)}
                >
                  <span className="date-depth-step-level">Level {opt.levelNum}</span>
                  <span className="date-depth-step-name">{opt.label}</span>
                  <span className="date-depth-step-desc">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="amount-split-preview-head">Resulting Structure</div>
          <div className="amount-split-preview-card" id="date-depth-preview-card">
            <div className="amount-split-preview-top">
              <span className="amount-split-preview-swatch" style={{ backgroundColor: "#9E5334" }} />
              <span>{selectedOpt.pathText}</span>
            </div>
            <div className="amount-split-preview-meta">
              <span>
                {draftDepth === "year"
                  ? `${stats.years} ${stats.years === 1 ? "year" : "years"} (records open under each Year)`
                  : draftDepth === "month"
                  ? `${stats.years} ${stats.years === 1 ? "year" : "years"} · ${stats.months} ${stats.months === 1 ? "month" : "months"} (records open under each Month)`
                  : `${stats.years} ${stats.years === 1 ? "year" : "years"} · ${stats.months} ${stats.months === 1 ? "month" : "months"} · ${stats.dates} ${stats.dates === 1 ? "date" : "dates"}`}
              </span>
              <strong>{rows.length} records</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="modal-footer" style={{ padding: "14px 20px", flexShrink: 0, justifyContent: "space-between" }}>
        <button
          type="button"
          className="btn btn-secondary"
          id="btn-reset-date-depth"
          disabled={draftDepth === "date"}
          onClick={() => setDraftDepth("date")}
        >
          Reset (Date)
        </button>
        <div style={{ display: "inline-flex", gap: "8px" }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="btn-apply-date-depth"
            onClick={() => onApply(draftDepth)}
          >
            Apply Depth
          </button>
        </div>
      </div>
    </div>
  );
}

export function UiComponentsTableView() {
  const { openModal, closeModal, confirmDialog, showToast } = useUiFeedback();

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => INITIAL_EXPENSES.map((e) => ({ ...e })));
  const [currentTab, setCurrentTab] = useState<"active" | "archived">("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCellFilters, setActiveCellFilters] = useState<Record<ColKey, string | null>>({
    recordId: null,
    spentBy: null,
    category: null,
    amount: null,
    date: null,
    file: null,
  });
  const [columnFilters, setColumnFilters] = useState<Record<ColKey, string>>({
    recordId: "",
    spentBy: "",
    category: "",
    amount: "",
    date: "",
    file: "",
  });
  const [emptyFilters, setEmptyFilters] = useState<Record<ColKey, boolean>>({
    recordId: false,
    spentBy: false,
    category: false,
    amount: false,
    date: false,
    file: false,
  });
  const [openHeaderSearch, setOpenHeaderSearch] = useState<Record<ColKey, boolean>>({
    recordId: false,
    spentBy: false,
    category: false,
    amount: false,
    date: false,
    file: false,
  });
  const [sortConfig, setSortConfig] = useState<{ id: string; col: ColKey; dir: "asc" | "desc"; label: string } | null>(() => ({
    ...DEFAULT_SORT_CONFIG,
  }));
  const [columnOrder, setColumnOrder] = useState<AllColKey[]>(() => TABLE_COLUMNS.map((c) => c.id));
  const [columnVisibility, setColumnVisibility] = useState<Record<AllColKey, boolean>>({
    recordId: true,
    spentBy: true,
    category: true,
    amount: true,
    date: true,
    file: true,
    actions: true,
  });
  const [colWidths, setColWidths] = useState<Record<AllColKey, number>>({ ...DEFAULT_WIDTHS });
  const [wrapperWidth, setWrapperWidth] = useState(0);
  const [resizingCol, setResizingCol] = useState<AllColKey | null>(null);

  // Dropdown / Drag / Modal states
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [pointerDrag, setPointerDrag] = useState<{
    startOrder: AllColKey[];
    draggedCol: AllColKey;
    startIndex: number;
    targetIndex: number;
    deltaY: number;
    step: number;
  } | null>(null);
  const [sortMenuState, setSortMenuState] = useState<{
    open: boolean;
    focusCol: ColKey | null;
    anchorKey: string | null;
    style: React.CSSProperties;
  }>({ open: false, focusCol: null, anchorKey: null, style: {} });
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [groupBy, setGroupBy] = useState<GroupByKey>("date");
  const [dateMaxDepth, setDateMaxDepth] = useState<DateDepth>("date");
  const [amountSplitPoints, setAmountSplitPoints] = useState<number[]>([]);
  const [groupByMenuOpen, setGroupByMenuOpen] = useState(false);
  const [expandedTreeKeys, setExpandedTreeKeys] = useState<Record<string, boolean>>({});
  const [folderPath, setFolderPath] = useState<string[]>([]);
  const [colFilterMenuState, setColFilterMenuState] = useState<{
    open: boolean;
    col: ColKey | null;
    style: React.CSSProperties;
  }>({ open: false, col: null, style: {} });
  const [detailsModalData, setDetailsModalData] = useState<DetailsModalEntry | null>(null);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const viewWrapRef = useRef<HTMLDivElement | null>(null);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);
  const groupByWrapRef = useRef<HTMLDivElement | null>(null);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);
  const colFilterMenuRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);
  const headerSearchInputRefs = useRef<Partial<Record<ColKey, HTMLInputElement | null>>>({});

  const orderedColumns = useMemo(() => {
    return columnOrder
      .map((id) => TABLE_COLUMNS.find((c) => c.id === id))
      .filter((c): c is { id: AllColKey; label: string } => Boolean(c));
  }, [columnOrder]);

  const menuColumns = useMemo(() => {
    const order = pointerDrag ? pointerDrag.startOrder : columnOrder;
    return order
      .map((id) => TABLE_COLUMNS.find((c) => c.id === id))
      .filter((c): c is { id: AllColKey; label: string } => Boolean(c));
  }, [pointerDrag, columnOrder]);

  const handleViewItemMouseDown = (e: React.MouseEvent<HTMLDivElement>, colId: AllColKey) => {
    if (e.button !== 0) return;
    const menuEl = viewMenuRef.current;
    if (!menuEl) return;

    const itemEls = Array.from(menuEl.querySelectorAll<HTMLElement>(".view-menu-item"));
    if (itemEls.length < 2) return;

    const startY = e.clientY;
    const startOrder = [...columnOrder];
    const startIndex = startOrder.indexOf(colId);
    if (startIndex === -1) return;

    const firstRect = itemEls[0].getBoundingClientRect();
    const lastRect = itemEls[itemEls.length - 1].getBoundingClientRect();
    const selfRect = e.currentTarget.getBoundingClientRect();
    const step = itemEls.length > 1 ? itemEls[1].getBoundingClientRect().top - firstRect.top : selfRect.height;
    const minDelta = firstRect.top - selfRect.top;
    const maxDelta = lastRect.bottom - selfRect.bottom;

    let active = false;
    let currentTargetIndex = startIndex;

    const onMouseMove = (moveEv: MouseEvent) => {
      const rawDelta = moveEv.clientY - startY;
      if (!active && Math.abs(rawDelta) >= 4) {
        active = true;
        document.body.classList.add("is-reordering-view-cols");
      }
      if (!active) return;

      const clampedDelta = Math.max(minDelta, Math.min(maxDelta, rawDelta));
      const nextTargetIndex = Math.max(
        0,
        Math.min(startOrder.length - 1, Math.round(startIndex + clampedDelta / (step || 1)))
      );

      setPointerDrag({
        startOrder,
        draggedCol: colId,
        startIndex,
        targetIndex: nextTargetIndex,
        deltaY: clampedDelta,
        step,
      });

      if (nextTargetIndex !== currentTargetIndex) {
        currentTargetIndex = nextTargetIndex;
        const nextOrder = [...startOrder];
        nextOrder.splice(startIndex, 1);
        nextOrder.splice(nextTargetIndex, 0, colId);
        setColumnOrder(nextOrder);
      }
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.classList.remove("is-reordering-view-cols");

      if (active) {
        justDraggedRef.current = true;
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 120);
        const finalOrder = [...startOrder];
        finalOrder.splice(startIndex, 1);
        finalOrder.splice(currentTargetIndex, 0, colId);
        setColumnOrder(finalOrder);
        setPointerDrag(null);
      }
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const syncWidth = () => {
      if (wrapperRef.current) {
        setWrapperWidth(wrapperRef.current.clientWidth);
      }
    };
    syncWidth();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(syncWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", syncWidth);
    return () => window.removeEventListener("resize", syncWidth);
  }, []);

  const otherVisibleWidthSum = useMemo(() => {
    return orderedColumns.reduce((sum, col) => {
      if (col.id === "actions" || !columnVisibility[col.id]) return sum;
      return sum + colWidths[col.id];
    }, 0);
  }, [orderedColumns, columnVisibility, colWidths]);

  const effectiveActionsWidth = useMemo(() => {
    if (!columnVisibility.actions) return 0;
    if (wrapperWidth > 0) {
      return Math.max(colWidths.actions, wrapperWidth - otherVisibleWidthSum);
    }
    return colWidths.actions;
  }, [columnVisibility.actions, wrapperWidth, otherVisibleWidthSum, colWidths.actions]);

  const isActionsExpanded = Boolean(
    columnVisibility.actions && wrapperWidth > 0 && wrapperWidth - otherVisibleWidthSum > colWidths.actions + 1
  );

  const totalTableWidth = useMemo(() => {
    return otherVisibleWidthSum + effectiveActionsWidth;
  }, [otherVisibleWidthSum, effectiveActionsWidth]);

  // Close menus & empty header search boxes on outside click / scroll / resize / Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (viewWrapRef.current && !viewWrapRef.current.contains(target) && !justDraggedRef.current) {
        setViewMenuOpen(false);
      }
      if (groupByWrapRef.current && !groupByWrapRef.current.contains(target)) {
        setGroupByMenuOpen(false);
      }
      if (sortMenuState.open) {
        const insideSortMenu = sortMenuRef.current?.contains(target);
        const insideSortBtn = target.closest("#btn-sort-toggle, .th-sort-btn, .th-title-text");
        if (!insideSortMenu && !insideSortBtn) {
          setSortMenuState((prev) => ({ ...prev, open: false, anchorKey: null }));
        }
      }
      if (colFilterMenuState.open) {
        const insideColFilterMenu = colFilterMenuRef.current?.contains(target);
        const insideSearchContainer = colFilterMenuState.col
          ? target.closest(`.th-search-container[data-col="${colFilterMenuState.col}"]`)
          : null;
        if (!insideColFilterMenu && !insideSearchContainer) {
          setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
        }
      }
      if (tableRef.current) {
        setOpenHeaderSearch((prev) => {
          let changed = false;
          const next = { ...prev };
          (Object.keys(prev) as ColKey[]).forEach((col) => {
            if (prev[col] && !columnFilters[col]?.trim()) {
              const container = tableRef.current?.querySelector(`.th-search-container[data-col="${col}"]`);
              const insideFilterMenu =
                colFilterMenuState.open && colFilterMenuState.col === col && colFilterMenuRef.current?.contains(target);
              if ((!container || !container.contains(target)) && !insideFilterMenu) {
                next[col] = false;
                changed = true;
              }
            }
          });
          return changed ? next : prev;
        });
      }
    };

    const onScrollOrResize = () => {
      setSortMenuState((prev) => (prev.open ? { ...prev, open: false, anchorKey: null } : prev));
      setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailsModalData(null);
        setViewMenuOpen(false);
        setGroupByMenuOpen(false);
        setSortMenuState((prev) => ({ ...prev, open: false, anchorKey: null }));
        setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
      }
    };

    document.addEventListener("click", onDocClick);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [columnFilters, sortMenuState.open, colFilterMenuState.open, colFilterMenuState.col]);

  const computeFloatingPosStyle = (anchorEl: HTMLElement, menuWidth: number): React.CSSProperties => {
    const rect = anchorEl.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const posStyle: React.CSSProperties = {
      position: "fixed",
      zIndex: 999999,
      minWidth: `${menuWidth}px`,
    };

    if (spaceBelow < 240 && rect.top > spaceBelow) {
      posStyle.top = "auto";
      posStyle.bottom = `${Math.max(8, window.innerHeight - rect.top + 6)}px`;
    } else {
      posStyle.top = `${rect.bottom + 6}px`;
      posStyle.bottom = "auto";
    }

    if (rect.left + menuWidth > window.innerWidth - 12) {
      posStyle.left = "auto";
      posStyle.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
    } else {
      posStyle.left = `${Math.max(12, rect.left)}px`;
      posStyle.right = "auto";
    }
    return posStyle;
  };

  const openColFilterMenu = useCallback((col: ColKey, anchorEl: HTMLElement) => {
    const thEl = (anchorEl.closest("th") as HTMLElement | null) || anchorEl;
    const menuWidth = Math.max(195, Math.min(240, Math.round(thEl.getBoundingClientRect().width) + 20));
    const posStyle = computeFloatingPosStyle(thEl, menuWidth);
    setSortMenuState((prev) => (prev.open ? { ...prev, open: false, anchorKey: null } : prev));
    setViewMenuOpen(false);
    setGroupByMenuOpen(false);
    setColFilterMenuState({ open: true, col, style: posStyle });
  }, []);

  const openSortMenu = useCallback(
    (anchorEl: HTMLElement, focusCol: ColKey | null, anchorKey: string) => {
      if (sortMenuState.open && sortMenuState.anchorKey === anchorKey) {
        setSortMenuState((prev) => ({ ...prev, open: false, anchorKey: null }));
        return;
      }

      const posStyle = computeFloatingPosStyle(anchorEl, 312);
      setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
      setViewMenuOpen(false);
      setGroupByMenuOpen(false);
      setSortMenuState({ open: true, focusCol, anchorKey, style: posStyle });
    },
    [sortMenuState.open, sortMenuState.anchorKey]
  );

  // Filtered + Sorted list
  const { list, activeCount, archivedCount, hasAnyFilter } = useMemo(() => {
    const actCount = expenses.filter((e) => !e.archived).length;
    const archCount = expenses.filter((e) => e.archived).length;

    let rows = expenses.filter((e) => (currentTab === "active" ? !e.archived : e.archived));

    if (activeCellFilters.recordId) rows = rows.filter((r) => r.recordId === activeCellFilters.recordId);
    if (activeCellFilters.spentBy) rows = rows.filter((r) => r.spentBy === activeCellFilters.spentBy);
    if (activeCellFilters.category) rows = rows.filter((r) => r.category === activeCellFilters.category);
    if (activeCellFilters.amount) rows = rows.filter((r) => r.amount === activeCellFilters.amount);
    if (activeCellFilters.date) rows = rows.filter((r) => r.date === activeCellFilters.date);
    if (activeCellFilters.file) rows = rows.filter((r) => r.file === activeCellFilters.file);

    (Object.keys(columnFilters) as ColKey[]).forEach((col) => {
      const q = columnFilters[col]?.trim().toLowerCase();
      if (q) {
        rows = rows.filter((item) => (item[col] || "").toLowerCase().includes(q));
      }
    });

    (Object.keys(emptyFilters) as ColKey[]).forEach((col) => {
      if (emptyFilters[col]) {
        rows = rows.filter((item) => isEmptyValue(item[col]));
      }
    });

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(
        (item) =>
          (item.recordId || "").toLowerCase().includes(q) ||
          item.spentBy.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.amount.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q) ||
          item.file.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    if (sortConfig && sortConfig.col) {
      const { col, dir } = sortConfig;
      rows = [...rows].sort((a, b) => {
        const valA = a[col];
        const valB = b[col];
        const emptyA = isEmptyValue(valA);
        const emptyB = isEmptyValue(valB);

        if (emptyA && !emptyB) return 1;
        if (!emptyA && emptyB) return -1;
        if (emptyA && emptyB) return 0;

        let diff = 0;
        if (col === "amount") {
          const numA = a.numericAmount != null ? a.numericAmount : parseFloat(String(valA).replace(/[^0-9.]/g, "")) || 0;
          const numB = b.numericAmount != null ? b.numericAmount : parseFloat(String(valB).replace(/[^0-9.]/g, "")) || 0;
          diff = dir === "asc" ? numA - numB : numB - numA;
        } else if (col === "date") {
          const timeA = new Date(valA).getTime() || 0;
          const timeB = new Date(valB).getTime() || 0;
          diff = dir === "asc" ? timeA - timeB : timeB - timeA;
        } else {
          const strA = String(valA || "").trim().toLowerCase();
          const strB = String(valB || "").trim().toLowerCase();
          diff =
            dir === "asc"
              ? strA.localeCompare(strB, undefined, { numeric: true, sensitivity: "base" })
              : strB.localeCompare(strA, undefined, { numeric: true, sensitivity: "base" });
        }

        if (diff !== 0) return diff;
        const idA = String(a.recordId || a.id);
        const idB = String(b.recordId || b.id);
        return dir === "asc" ? idA.localeCompare(idB) : idB.localeCompare(idA);
      });
    }

    const anyFilter = Boolean(
      Object.values(activeCellFilters).some(Boolean) ||
        Object.values(columnFilters).some((v) => v.trim().length > 0) ||
        Object.values(emptyFilters).some(Boolean) ||
        searchQuery.trim()
    );

    return { list: rows, activeCount: actCount, archivedCount: archCount, hasAnyFilter: anyFilter };
  }, [expenses, currentTab, activeCellFilters, columnFilters, emptyFilters, searchQuery, sortConfig]);

  const resetAllFilters = () => {
    setActiveCellFilters({ recordId: null, spentBy: null, category: null, amount: null, date: null, file: null });
    setColumnFilters({ recordId: "", spentBy: "", category: "", amount: "", date: "", file: "" });
    setEmptyFilters({ recordId: false, spentBy: false, category: false, amount: false, date: false, file: false });
    setOpenHeaderSearch({ recordId: false, spentBy: false, category: false, amount: false, date: false, file: false });
    setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
    setSearchQuery("");
  };

  // Excel-style Independent Column Resizing
  const handleResizerMouseDown = (e: React.MouseEvent, col: AllColKey) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.pageX;
    const startWidth = col === "actions" ? effectiveActionsWidth : colWidths[col];
    setResizingCol(col);
    document.body.classList.add("is-resizing-col");

    const onMouseMove = (moveEv: MouseEvent) => {
      const diff = moveEv.pageX - startX;
      const minW = MIN_COLUMN_WIDTHS[col] || 85;
      const newWidth = Math.max(minW, startWidth + diff);
      setColWidths((prev) => ({ ...prev, [col]: newWidth }));
    };

    const onMouseUp = () => {
      setResizingCol(null);
      document.body.classList.remove("is-resizing-col");
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const handleResizerDoubleClick = (e: React.MouseEvent, col: AllColKey) => {
    e.preventDefault();
    e.stopPropagation();
    setColWidths((prev) => ({ ...prev, [col]: DEFAULT_WIDTHS[col] }));
  };

  const openDetails = (key: string, type: string) => {
    const entry: DetailsModalEntry = DETAILS_MODAL_DATA[key] || {
      title: key,
      status: "Active",
      entityType: type || "Client",
      createdAt: "Nov 22, 2026",
      sectionTitle: "Client Files",
      subtable: [{ fileName: key, status: "Active", arrivalDate: "Nov 21, 2026", expenses: "$342.00" }],
    };
    setDetailsModalData(entry);
  };

  const handleCellClick = (col: ColKey, val: string) => {
    if (!col || !val || val === "-") return;
    if (activeCellFilters[col] === val || columnFilters[col] === val) {
      setActiveCellFilters((prev) => ({ ...prev, [col]: null }));
      setColumnFilters((prev) => ({ ...prev, [col]: "" }));
      setOpenHeaderSearch((prev) => ({ ...prev, [col]: false }));
    } else {
      setActiveCellFilters((prev) => ({ ...prev, [col]: val }));
      setColumnFilters((prev) => ({ ...prev, [col]: val }));
      setOpenHeaderSearch((prev) => ({ ...prev, [col]: true }));
    }
  };

  const openAddRecordModal = () => {
    const nextId = getNextRecordId(expenses);
    openModal({
      title: "Add New Record",
      body: (
        <ExpenseRecordForm
          item={null}
          defaultRecordId={nextId}
          submitLabel="Add Record"
          onCancel={closeModal}
          onSave={(payload) => {
            const newRecord: ExpenseRecord = {
              id: `exp_${Date.now()}`,
              ...payload,
              archived: false,
            };
            setExpenses((prev) => [...prev, newRecord]);
            if (currentTab === "archived") {
              setCurrentTab("active");
            }
            closeModal();
            showToast(`Added record ${newRecord.recordId} (${newRecord.spentBy} - ${newRecord.amount})`, "success");
          }}
        />
      ),
    });
  };

  const openEditRecordModal = (item: ExpenseRecord) => {
    openModal({
      title: "Edit Expense Record",
      body: (
        <ExpenseRecordForm
          item={item}
          defaultRecordId={item.recordId}
          submitLabel="Save Changes"
          onCancel={closeModal}
          onSave={(patch) => {
            setExpenses((prev) => prev.map((r) => (r.id === item.id ? { ...r, ...patch } : r)));
            closeModal();
            showToast(`Record updated for ${patch.category || item.category} (${patch.amount || item.amount})`, "success");
          }}
        />
      ),
    });
  };

  const handleArchiveRecord = (item: ExpenseRecord) => {
    confirmDialog({
      title: "Archive Record?",
      message: `Are you sure you want to archive record ${item.recordId} (${item.spentBy} - ${item.amount})?`,
      confirmText: "Archive Record",
      danger: true,
      onConfirm: () => {
        setExpenses((prev) => prev.map((r) => (r.id === item.id ? { ...r, archived: true } : r)));
        showToast(`Record ${item.recordId} moved to Archived`, "info");
      },
    });
  };

  const handleUnarchiveRecord = (item: ExpenseRecord) => {
    setExpenses((prev) => prev.map((r) => (r.id === item.id ? { ...r, archived: false } : r)));
    showToast(`Record ${item.recordId} restored to Active Records`, "success");
  };

  const sortMenuGroups = useMemo<SortMenuEntry[]>(() => {
    const orderedGroups = columnOrder
      .map((colId) => SORT_ROW_GROUPS.find((g) => g.col === colId))
      .filter((g): g is SortRowGroup => Boolean(g));

    if (!sortMenuState.focusCol) {
      return orderedGroups;
    }
    const focusGroup = orderedGroups.filter((g) => g.col === sortMenuState.focusCol);
    const otherGroups = orderedGroups.filter((g) => g.col !== sortMenuState.focusCol);
    return [...focusGroup, { isDivider: true, id: "div1" }, ...otherGroups];
  }, [sortMenuState.focusCol, columnOrder]);

  const colFilterMenuItems = useMemo(() => {
    const col = colFilterMenuState.col;
    if (!col) return [];
    const seen = new Set<string>();
    expenses.forEach((item) => {
      if (currentTab === "active" && item.archived) return;
      if (currentTab === "archived" && !item.archived) return;
      const val = String(item[col] || "").trim();
      if (!val || val === "-") return;
      seen.add(val);
    });
    const rawQuery = (columnFilters[col] || "").trim();
    const isExactActive = activeCellFilters[col] && rawQuery === activeCellFilters[col];
    const filterQ = isExactActive ? "" : rawQuery.toLowerCase();
    return Array.from(seen)
      .filter((v) => !filterQ || v.toLowerCase().includes(filterQ))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  }, [colFilterMenuState.col, expenses, currentTab, columnFilters, activeCellFilters]);

  const totalCount = currentTab === "active" ? activeCount : archivedCount;
  const tabName = currentTab === "active" ? "active" : "archived";
  const groupedHierarchy = useMemo(
    () => buildGroupedHierarchy(list, groupBy, sortConfig, amountSplitPoints, dateMaxDepth),
    [list, groupBy, sortConfig, amountSplitPoints, dateMaxDepth]
  );
  const activeGroupByLabel = GROUP_BY_OPTIONS.find((g) => g.id === groupBy)?.label || "Date";

  const openAmountSplitModal = () => {
    setGroupByMenuOpen(false);
    openModal({
      title: "Amount Folder Split Points",
      body: (
        <AmountSplitModalContent
          rows={list}
          initialPoints={amountSplitPoints}
          onCancel={closeModal}
          onApply={(nextPoints) => {
            setAmountSplitPoints(nextPoints);
            setGroupBy("amount");
            setExpandedTreeKeys({});
            setFolderPath([]);
            closeModal();
            showToast(
              nextPoints.length === 0
                ? "Amount grouped into 1 combined folder"
                : `Created ${nextPoints.length + 1} amount folders`,
              "success"
            );
          }}
        />
      ),
    });
  };

  const openDateDepthModal = () => {
    setGroupByMenuOpen(false);
    openModal({
      title: "Date Grouping Depth",
      body: (
        <DateDepthModalContent
          rows={list}
          initialDepth={dateMaxDepth}
          onCancel={closeModal}
          onApply={(nextDepth) => {
            setDateMaxDepth(nextDepth);
            setGroupBy("date");
            setExpandedTreeKeys({});
            setFolderPath([]);
            closeModal();
            const label = DATE_DEPTH_OPTIONS.find((d) => d.id === nextDepth)?.label || "Date";
            showToast(`Date depth set to ${label}`, "success");
          }}
        />
      ),
    });
  };

  const switchViewMode = (nextMode: ViewMode) => {
    if (nextMode === viewMode) return;
    setViewMode(nextMode);
    setSortConfig({ ...DEFAULT_SORT_CONFIG });
    setGroupBy("date");
    setDateMaxDepth("date");
    setAmountSplitPoints([]);
    setExpandedTreeKeys({});
    setFolderPath([]);
    setSortMenuState((prev) => (prev.open ? { ...prev, open: false, anchorKey: null } : prev));
    setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
    setViewMenuOpen(false);
    setGroupByMenuOpen(false);
  };

  const toggleTreeNodeKey = (key: string) => {
    setExpandedTreeKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const renderRecordRow = (item: ExpenseRecord) => (
    <tr key={item.id} data-id={item.id}>
      {orderedColumns.map((col) => {
        if (!columnVisibility[col.id]) return null;
        if (col.id === "recordId") {
          return (
            <td
              key="recordId"
              className={`record-id-cell filterable-cell${activeCellFilters.recordId === item.recordId ? " cell-filter-active" : ""}`}
              data-col="recordId"
              title={`Click to filter by ${item.recordId}`}
              onClick={() => handleCellClick("recordId", item.recordId)}
            >
              <span className="record-id-badge">
                {renderHighlightedText(item.recordId, [columnFilters.recordId, searchQuery])}
              </span>
            </td>
          );
        }
        if (col.id === "spentBy") {
          return (
            <td
              key="spentBy"
              className={`filterable-cell${activeCellFilters.spentBy === item.spentBy ? " cell-filter-active" : ""}`}
              data-col="spentBy"
              title={`Click cell to filter by ${item.spentBy}`}
              onClick={() => handleCellClick("spentBy", item.spentBy)}
            >
              <span
                className="cell-text-interactive"
                data-action="details"
                data-type="Member"
                data-key={item.spentBy}
                title="Click to view details modal"
                onClick={(e) => {
                  if (item.spentBy && item.spentBy !== "-") {
                    e.stopPropagation();
                    openDetails(item.spentBy, "Member");
                  }
                }}
              >
                {renderHighlightedText(item.spentBy, [columnFilters.spentBy, searchQuery])}
              </span>
            </td>
          );
        }
        if (col.id === "category") {
          return (
            <td
              key="category"
              className={`filterable-cell${activeCellFilters.category === item.category ? " cell-filter-active" : ""}`}
              data-col="category"
              title={`Click cell to filter by ${item.category}`}
              onClick={() => handleCellClick("category", item.category)}
            >
              <span
                className="cell-text-interactive category-badge"
                data-action="details"
                data-type="Category"
                data-key={item.category}
                title="Click to view details modal"
                onClick={(e) => {
                  if (item.category && item.category !== "-") {
                    e.stopPropagation();
                    openDetails(item.category, "Category");
                  }
                }}
              >
                {renderHighlightedText(item.category, [columnFilters.category, searchQuery])}
              </span>
            </td>
          );
        }
        if (col.id === "amount") {
          return (
            <td
              key="amount"
              className={`filterable-cell${activeCellFilters.amount === item.amount ? " cell-filter-active" : ""}`}
              data-col="amount"
              style={{ fontWeight: 700, fontFamily: "var(--font-mono)", fontSize: "13.5px", color: "var(--color-text-primary)" }}
              title={`Click to filter by ${item.amount}`}
              onClick={() => handleCellClick("amount", item.amount)}
            >
              {renderHighlightedText(item.amount, [columnFilters.amount, searchQuery])}
            </td>
          );
        }
        if (col.id === "date") {
          return (
            <td
              key="date"
              className={`filterable-cell${activeCellFilters.date === item.date ? " cell-filter-active" : ""}`}
              data-col="date"
              style={{ color: "var(--color-text-muted)", fontSize: "13px", whiteSpace: "nowrap" }}
              title={`Click to filter by ${item.date}`}
              onClick={() => handleCellClick("date", item.date)}
            >
              {renderHighlightedText(item.date, [columnFilters.date, searchQuery])}
            </td>
          );
        }
        if (col.id === "file") {
          return (
            <td
              key="file"
              className={`filterable-cell${activeCellFilters.file === item.file ? " cell-filter-active" : ""}`}
              data-col="file"
              title={`Click cell to filter by ${item.file}`}
              onClick={() => handleCellClick("file", item.file)}
            >
              <span
                className="cell-text-interactive file-badge"
                data-action="details"
                data-type="File"
                data-key={item.file}
                title="Click to view details modal"
                onClick={(e) => {
                  if (item.file && item.file !== "-") {
                    e.stopPropagation();
                    openDetails(item.file, "File");
                  }
                }}
              >
                {renderHighlightedText(item.file, [columnFilters.file, searchQuery])}
              </span>
            </td>
          );
        }
        return (
          <td key="actions" data-col="actions" className={isActionsExpanded && viewMode === "list" ? "is-actions-expanded" : undefined}>
            <div className="ui-table-actions">
              <button
                type="button"
                className="btn-action-pill edit-btn"
                data-action="edit"
                title="Edit expense record"
                onClick={(e) => {
                  e.stopPropagation();
                  openEditRecordModal(item);
                }}
              >
                <QrewIcon name="edit" />
                <span>Edit</span>
              </button>
              {item.archived ? (
                <button
                  type="button"
                  className="btn-action-pill unarchive-btn"
                  data-action="unarchive"
                  title="Restore to Active records"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnarchiveRecord(item);
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M3 21v-5h5" />
                  </svg>
                  <span>Unarchive</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-action-pill archive-btn"
                  data-action="archive"
                  title="Archive expense record"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleArchiveRecord(item);
                  }}
                >
                  <QrewIcon name="trash" />
                  <span>Archive</span>
                </button>
              )}
            </div>
          </td>
        );
      })}
    </tr>
  );

  const renderNestedRecordsTable = (rows: ExpenseRecord[]) =>
    rows.length === 0 ? (
      <div className="ui-nested-empty">No records in this amount range</div>
    ) : (
      <table className="ui-data-table ui-nested-table">
        <thead>
          <tr>
            {orderedColumns.map((col) => {
              if (!columnVisibility[col.id]) return null;
              return (
                <th key={col.id} data-col={col.id}>
                  <div className="th-header-inner">
                    <span className="th-title-text">{col.label}</span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>{rows.map((item) => renderRecordRow(item))}</tbody>
      </table>
    );

  const renderEmptyStateCard = () =>
    currentTab === "archived" && !hasAnyFilter ? (
      <div className="ui-tree-empty-card">
        <div style={{ fontSize: "26px", marginBottom: "8px" }}>📦</div>
        <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: "6px" }}>
          No archived records
        </div>
        <div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "14px" }}>
          Records archived from the Active tab will appear here. You can unarchive them anytime.
        </div>
        <button type="button" className="btn btn-secondary btn-sm" id="btn-switch-to-active" onClick={() => setCurrentTab("active")}>
          Go to Active Records
        </button>
      </div>
    ) : (
      <div className="ui-tree-empty-card">
        <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: "6px" }}>
          No matching records found
        </div>
        <div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "14px" }}>
          Try clearing cell filters or search queries
        </div>
        <button type="button" className="btn btn-secondary btn-sm" id="btn-clear-search-empty" onClick={resetAllFilters}>
          Reset All Filters
        </button>
      </div>
    );

  const renderTh = (colKey: ColKey, label: string) => {
    if (!columnVisibility[colKey]) return null;
    const isSearchActive = Boolean(columnFilters[colKey]);
    const isEmptyActive = Boolean(emptyFilters[colKey]);
    const isSortActive = Boolean(sortConfig && sortConfig.col === colKey);
    const isOpenSearch = openHeaderSearch[colKey] || isSearchActive;
    const width = colWidths[colKey];
    const isNarrowCol = width < 175;

    return (
      <th
        key={colKey}
        className={`resizable-th${isNarrowCol ? " is-narrow-col" : ""}`}
        data-col={colKey}
        style={{ width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }}
      >
        <div className="th-header-inner">
          <span
            className="th-title-text"
            style={{ cursor: "pointer" }}
            title={`Click to sort by ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              openSortMenu(e.currentTarget, colKey, `th-title-${colKey}`);
            }}
          >
            {label}
          </span>

          <div className={`th-tools-group${isOpenSearch ? " has-open-search" : ""}`}>
            <div
              className={`th-search-container${isSearchActive ? " has-active-filter" : ""}${isOpenSearch ? " is-open" : ""}`}
              data-col={colKey}
            >
              <button
                type="button"
                className={`th-tool-btn th-search-btn${isSearchActive ? " has-filter" : ""}`}
                data-col={colKey}
                title={`Search ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isOpenSearch && !columnFilters[colKey].trim()) {
                    setOpenHeaderSearch((prev) => ({ ...prev, [colKey]: false }));
                    if (colFilterMenuState.open && colFilterMenuState.col === colKey) {
                      setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
                    }
                  } else {
                    setOpenHeaderSearch((prev) => ({ ...prev, [colKey]: true }));
                    if (SEARCH_MENU_COLS.has(colKey)) {
                      openColFilterMenu(colKey, e.currentTarget);
                    }
                    setTimeout(() => headerSearchInputRefs.current[colKey]?.focus(), 50);
                  }
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
              <div className="th-search-input-wrap">
                <input
                  ref={(el) => {
                    headerSearchInputRefs.current[colKey] = el;
                  }}
                  type="text"
                  className="th-search-input"
                  placeholder="Search..."
                  data-col={colKey}
                  value={columnFilters[colKey]}
                  autoComplete="off"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (SEARCH_MENU_COLS.has(colKey)) {
                      openColFilterMenu(colKey, e.currentTarget);
                    }
                  }}
                  onFocus={(e) => {
                    if (SEARCH_MENU_COLS.has(colKey)) {
                      openColFilterMenu(colKey, e.currentTarget);
                    }
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setColumnFilters((prev) => ({ ...prev, [colKey]: val }));
                    setActiveCellFilters((prev) => ({ ...prev, [colKey]: null }));
                    if (SEARCH_MENU_COLS.has(colKey)) {
                      openColFilterMenu(colKey, e.currentTarget);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      if (!columnFilters[colKey].trim()) {
                        setOpenHeaderSearch((prev) => ({ ...prev, [colKey]: false }));
                      } else {
                        setColumnFilters((prev) => ({ ...prev, [colKey]: "" }));
                        setActiveCellFilters((prev) => ({ ...prev, [colKey]: null }));
                        setOpenHeaderSearch((prev) => ({ ...prev, [colKey]: false }));
                      }
                      setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="th-search-clear-btn"
                  data-col={colKey}
                  title="Clear"
                  onClick={(e) => {
                    e.stopPropagation();
                    setColumnFilters((prev) => ({ ...prev, [colKey]: "" }));
                    setActiveCellFilters((prev) => ({ ...prev, [colKey]: null }));
                    setOpenHeaderSearch((prev) => ({ ...prev, [colKey]: false }));
                    if (colFilterMenuState.open && colFilterMenuState.col === colKey) {
                      setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
                    }
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <button
              type="button"
              className={`th-tool-btn th-empty-btn${isEmptyActive ? " is-active has-filter" : ""}`}
              data-col={colKey}
              title={`Filter empty records in ${label}`}
              onClick={(e) => {
                e.stopPropagation();
                const next = !emptyFilters[colKey];
                setEmptyFilters((prev) => ({ ...prev, [colKey]: next }));
                showToast(
                  next ? `Showing only empty/missing records for ${colKey}` : `Cleared empty filter for ${colKey}`,
                  "info"
                );
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
            </button>

            <button
              type="button"
              className={`th-tool-btn th-sort-btn${isSortActive ? " is-active has-filter" : ""}`}
              data-col={colKey}
              title={isSortActive && sortConfig ? `Sorted by ${colKey} (${sortConfig.dir.toUpperCase()})` : `Sort by ${colKey}`}
              onClick={(e) => {
                e.stopPropagation();
                openSortMenu(e.currentTarget, colKey, `th-sort-${colKey}`);
              }}
            >
              {isSortActive && sortConfig ? (
                sortConfig.dir === "asc" ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6-6 6 6" />
                    <path d="M12 3v18" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 15 6 6 6-6" />
                    <path d="M12 3v18" />
                  </svg>
                )
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 16 4 4 4-4" />
                  <path d="M7 20V4" />
                  <path d="m21 8-4-4-4 4" />
                  <path d="M17 4v16" />
                </svg>
              )}
            </button>
          </div>
        </div>
        <div
          className={`col-resizer${resizingCol === colKey ? " resizing" : ""}`}
          title="Drag to resize column (double-click to reset)"
          onMouseDown={(e) => handleResizerMouseDown(e, colKey)}
          onDoubleClick={(e) => handleResizerDoubleClick(e, colKey)}
        />
      </th>
    );
  };

  return (
    <div className="ui-table-container">
      {/* Top Row (Right): Active Clients | Archived then Add Record, flush near top */}
      <div className="ui-table-top-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          id="btn-reset-filters"
          style={{ display: hasAnyFilter ? "inline-flex" : "none", padding: "4px 10px", fontSize: "12px" }}
          onClick={resetAllFilters}
        >
          Reset Filters ✕
        </button>

        <div className="ui-table-top-right">
          <div className="ui-segmented-control" role="tablist">
            <button
              type="button"
              className={`segmented-control-btn${currentTab === "active" ? " active" : ""}`}
              data-tab="active"
              id="tab-btn-active"
              title="View Active Clients"
              onClick={() => {
                setCurrentTab("active");
                setFolderPath([]);
              }}
            >
              <span>Active Clients</span>
            </button>
            <button
              type="button"
              className={`segmented-control-btn${currentTab === "archived" ? " active" : ""}`}
              data-tab="archived"
              id="tab-btn-archived"
              title="View Archived"
              onClick={() => {
                setCurrentTab("archived");
                setFolderPath([]);
              }}
            >
              <span>Archived</span>
            </button>
          </div>

          <button
            type="button"
            className="btn-add-record"
            id="btn-add-record"
            title="Add a new expense record"
            onClick={openAddRecordModal}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* Unified Single-Line Toolbar: Modes | Search | Count | Group By | Sort By | View */}
      <div className="ui-table-toolbar">
        <div className="ui-toolbar-left">
          <div className="ui-segmented-control ui-viewmode-control" role="tablist" aria-label="View Mode">
            {VIEW_MODE_OPTIONS.map((mode) => (
              <button
                key={mode.id}
                type="button"
                id={`mode-btn-${mode.id}`}
                data-mode={mode.id}
                className={`segmented-control-btn${viewMode === mode.id ? " active" : ""}`}
                title={`${mode.label} view`}
                onClick={() => switchViewMode(mode.id)}
              >
                {mode.id === "list" ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                ) : mode.id === "tree" ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 3v12" />
                    <circle cx="18" cy="6" r="3" />
                    <circle cx="6" cy="18" r="3" />
                    <path d="M18 9a9 9 0 0 1-9 9" />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                )}
                <span>{mode.label}</span>
              </button>
            ))}
          </div>

          <div className="ui-search-wrap">
            <span className="ui-search-icon">
              <QrewIcon name="search" />
            </span>
            <input
              type="text"
              id="expense-table-search"
              className="ui-search-input"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div
            className="ui-table-meta-badge"
            id="ui-table-badge"
            title={`Showing ${list.length} of ${totalCount} ${tabName} records`}
          >
            {list.length === totalCount
              ? `${totalCount} ${currentTab === "active" ? "Active" : "Archived"}`
              : `${list.length}/${totalCount} ${currentTab === "active" ? "Active" : "Archived"}`}
          </div>
        </div>

        <div className="ui-toolbar-right">
          {viewMode === "tree" || viewMode === "folder" ? (
            <div className="ui-groupby-controls">
              <div className="ui-groupby-dropdown-wrap" ref={groupByWrapRef}>
                <span className="sort-by-label">Group by:</span>
                <button
                  type="button"
                  className={`btn-sort-toggle${groupByMenuOpen ? " is-active" : ""}`}
                  id="btn-groupby-toggle"
                  aria-expanded={groupByMenuOpen}
                  title="Group records"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSortMenuState((prev) => (prev.open ? { ...prev, open: false, anchorKey: null } : prev));
                    setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
                    setViewMenuOpen(false);
                    setGroupByMenuOpen((prev) => !prev);
                  }}
                >
                  <span id="current-groupby-label">{activeGroupByLabel}</span>
                  <svg className="sort-chevron-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                <div className={`ui-groupby-menu${groupByMenuOpen ? " is-open" : ""}`} id="ui-groupby-menu">
                  {GROUP_BY_OPTIONS.map((opt) => {
                    const isSelected = groupBy === opt.id;
                    const isAmountOpt = opt.id === "amount";
                    const isDateOpt = opt.id === "date";
                    return (
                      <div
                        key={opt.id}
                        className={`sort-menu-item${isSelected ? " is-active" : ""}`}
                        data-groupby={opt.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setGroupBy(opt.id);
                          setGroupByMenuOpen(false);
                          setExpandedTreeKeys({});
                          setFolderPath([]);
                        }}
                      >
                        <span className="sort-item-label">
                          <span>{opt.label}</span>
                          {isAmountOpt && amountSplitPoints.length > 0 ? (
                            <span className="groupby-split-badge">{amountSplitPoints.length + 1}</span>
                          ) : null}
                          {isDateOpt && dateMaxDepth !== "date" ? (
                            <span className="groupby-split-badge">{dateMaxDepth === "year" ? "Year" : "Month"}</span>
                          ) : null}
                        </span>
                        <span className="groupby-row-right">
                          {isDateOpt ? (
                            <button
                              type="button"
                              className="groupby-edit-btn"
                              id="btn-edit-date-depth"
                              title="Edit date grouping depth"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDateDepthModal();
                              }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                <path d="m15 5 4 4" />
                              </svg>
                              <span>Edit</span>
                            </button>
                          ) : null}
                          {isAmountOpt ? (
                            <button
                              type="button"
                              className="groupby-edit-btn"
                              id="btn-edit-amount-splits"
                              title="Edit amount split points"
                              onClick={(e) => {
                                e.stopPropagation();
                                openAmountSplitModal();
                              }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                <path d="m15 5 4 4" />
                              </svg>
                              <span>Edit</span>
                            </button>
                          ) : null}
                          <span className="sort-item-check">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          <div className="ui-sort-dropdown-wrap">
            <span className="sort-by-label">Sort by:</span>
            <button
              type="button"
              className={`btn-sort-toggle${sortMenuState.open && sortMenuState.anchorKey === "toolbar-sort" ? " is-active" : ""}`}
              id="btn-sort-toggle"
              aria-expanded={sortMenuState.open && sortMenuState.anchorKey === "toolbar-sort"}
              title="Sort records"
              onClick={(e) => {
                e.stopPropagation();
                openSortMenu(e.currentTarget, null, "toolbar-sort");
              }}
            >
              <span id="current-sort-label">{sortConfig ? sortConfig.label : "Default"}</span>
              <svg className="sort-chevron-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>

          <div className="ui-view-dropdown-wrap" ref={viewWrapRef}>
            <button
              type="button"
              className={`btn-view-toggle${viewMenuOpen ? " is-active" : ""}`}
              id="btn-view-toggle"
              aria-expanded={viewMenuOpen}
              title="Customize Columns"
              onClick={(e) => {
                e.stopPropagation();
                setSortMenuState((prev) => (prev.open ? { ...prev, open: false, anchorKey: null } : prev));
                setColFilterMenuState((prev) => (prev.open ? { ...prev, open: false, col: null } : prev));
                setGroupByMenuOpen(false);
                setViewMenuOpen((prev) => !prev);
              }}
            >
              <svg className="view-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="21" y1="4" x2="14" y2="4" />
                <line x1="10" y1="4" x2="3" y2="4" />
                <line x1="21" y1="12" x2="12" y2="12" />
                <line x1="8" y1="12" x2="3" y2="12" />
                <line x1="21" y1="20" x2="16" y2="20" />
                <line x1="12" y1="20" x2="3" y2="20" />
                <line x1="14" y1="1" x2="14" y2="7" />
                <line x1="8" y1="9" x2="8" y2="15" />
                <line x1="16" y1="17" x2="16" y2="23" />
              </svg>
              <span>View</span>
            </button>

            <div
              ref={viewMenuRef}
              className={`ui-view-menu${viewMenuOpen ? " is-open" : ""}${pointerDrag ? " is-reordering" : ""}`}
              id="ui-view-menu"
            >
              {menuColumns.map((col, idx) => {
                const isVisible = columnVisibility[col.id] !== false;
                const isPointerDragged = pointerDrag?.draggedCol === col.id;
                let transformStyle: string | undefined;
                if (pointerDrag) {
                  if (isPointerDragged) {
                    transformStyle = `translateY(${pointerDrag.deltaY}px) scale(1.015)`;
                  } else if (
                    pointerDrag.startIndex < pointerDrag.targetIndex &&
                    idx > pointerDrag.startIndex &&
                    idx <= pointerDrag.targetIndex
                  ) {
                    transformStyle = `translateY(-${pointerDrag.step}px)`;
                  } else if (
                    pointerDrag.startIndex > pointerDrag.targetIndex &&
                    idx >= pointerDrag.targetIndex &&
                    idx < pointerDrag.startIndex
                  ) {
                    transformStyle = `translateY(${pointerDrag.step}px)`;
                  }
                }

                return (
                  <div
                    key={col.id}
                    className={`view-menu-item${isVisible ? "" : " is-hidden"}${isPointerDragged ? " is-pointer-dragging" : ""}`}
                    data-col={col.id}
                    style={transformStyle ? { transform: transformStyle } : undefined}
                    onMouseDown={(e) => handleViewItemMouseDown(e, col.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (justDraggedRef.current) return;
                      const visibleCount = Object.values(columnVisibility).filter(Boolean).length;
                      if (columnVisibility[col.id] && visibleCount <= 1) {
                        showToast("At least one column must be visible", "warning");
                        return;
                      }
                      setColumnVisibility((prev) => ({ ...prev, [col.id]: !prev[col.id] }));
                    }}
                  >
                    <span className="view-drag-handle" title="Drag to reorder column">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <circle cx="9" cy="6" r="1.75" />
                        <circle cx="15" cy="6" r="1.75" />
                        <circle cx="9" cy="12" r="1.75" />
                        <circle cx="15" cy="12" r="1.75" />
                        <circle cx="9" cy="18" r="1.75" />
                        <circle cx="15" cy="18" r="1.75" />
                      </svg>
                    </span>
                    <span className="view-item-name">{col.label}</span>
                    <span className="view-item-check">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area: List Table | Tree View | Folder View */}
      {viewMode === "list" ? (
        <div className="ui-data-table-wrapper" ref={wrapperRef}>
          <table
            ref={tableRef}
            className="ui-data-table"
            id="expense-data-table"
            style={{ width: totalTableWidth > 0 ? `${totalTableWidth}px` : undefined, minWidth: 0 }}
          >
            <thead>
              <tr>
                {orderedColumns.map((col) => {
                  if (col.id !== "actions") {
                    return renderTh(col.id, col.label);
                  }
                  if (!columnVisibility.actions) return null;
                  return (
                    <th
                      key="actions"
                      className={`resizable-th${isActionsExpanded ? " is-actions-expanded" : ""}`}
                      data-col="actions"
                      style={{
                        width: `${effectiveActionsWidth}px`,
                        minWidth: `${effectiveActionsWidth}px`,
                        maxWidth: `${effectiveActionsWidth}px`,
                      }}
                    >
                      <div className="th-header-inner">
                        <span className="th-title-text">Action</span>
                      </div>
                      <div
                        className={`col-resizer${resizingCol === "actions" ? " resizing" : ""}`}
                        title="Drag to resize column (double-click to reset)"
                        onMouseDown={(e) => handleResizerMouseDown(e, "actions")}
                        onDoubleClick={(e) => handleResizerDoubleClick(e, "actions")}
                      />
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody id="expense-table-body">
              {list.length === 0 ? (
                currentTab === "archived" && !hasAnyFilter ? (
                  <tr>
                    <td colSpan={orderedColumns.filter((c) => columnVisibility[c.id] !== false).length || 1} style={{ textAlign: "center", padding: "48px 20px" }}>
                      <div style={{ fontSize: "26px", marginBottom: "8px" }}>📦</div>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: "6px" }}>
                        No archived records
                      </div>
                      <div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "14px" }}>
                        Records archived from the Active tab will appear here. You can unarchive them anytime.
                      </div>
                      <button type="button" className="btn btn-secondary btn-sm" id="btn-switch-to-active" onClick={() => setCurrentTab("active")}>
                        Go to Active Records
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={orderedColumns.filter((c) => columnVisibility[c.id] !== false).length || 1} style={{ textAlign: "center", padding: "48px 20px" }}>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-text-primary)", marginBottom: "6px" }}>
                        No matching records found
                      </div>
                      <div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "14px" }}>
                        Try clearing cell filters or search queries
                      </div>
                      <button type="button" className="btn btn-secondary btn-sm" id="btn-clear-search-empty" onClick={resetAllFilters}>
                        Reset All Filters
                      </button>
                    </td>
                  </tr>
                )
              ) : (
                list.map((item) => renderRecordRow(item))
              )}
            </tbody>
          </table>
        </div>
      ) : viewMode === "tree" ? (
        <div className="ui-tree-view" id="expense-tree-view">
          {list.length === 0 ? (
            renderEmptyStateCard()
          ) : (
            groupedHierarchy.map((node) => {
              const isExpanded = Boolean(expandedTreeKeys[node.key]);
              const subCountLabel = node.subGroups
                ? `${node.subGroups.length} ${node.subGroups.length === 1 ? "month" : "months"} · ${node.recordCount} ${node.recordCount === 1 ? "record" : "records"}`
                : `${node.recordCount} ${node.recordCount === 1 ? "record" : "records"}`;

              return (
                <div key={node.key} className="ui-tree-node-card" data-tree-key={node.key}>
                  <button
                    type="button"
                    className={`ui-tree-row-btn${isExpanded ? " is-expanded" : ""}`}
                    onClick={() => toggleTreeNodeKey(node.key)}
                  >
                    <div className="ui-tree-row-left">
                      <span className="ui-tree-chevron">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </span>
                      <span className="ui-tree-node-icon">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M6 3v12" />
                          <circle cx="18" cy="6" r="3" />
                          <circle cx="6" cy="18" r="3" />
                          <path d="M18 9a9 9 0 0 1-9 9" />
                        </svg>
                      </span>
                      <span className="ui-tree-node-title">{node.label}</span>
                    </div>
                    <div className="ui-tree-row-right">
                      <span className="ui-tree-count-pill">{subCountLabel}</span>
                      <span className="ui-tree-total-pill">{formatTotalCurrency(node.totalAmount)}</span>
                    </div>
                  </button>

                  {isExpanded ? (
                    node.subGroups ? (
                      <div className="ui-tree-children">
                        {node.subGroups.map((sub) => {
                          const isSubExpanded = Boolean(expandedTreeKeys[sub.key]);
                          const monthCountLabel = sub.subDays
                            ? `${sub.subDays.length} ${sub.subDays.length === 1 ? "date" : "dates"} · ${sub.recordCount} ${sub.recordCount === 1 ? "record" : "records"}`
                            : `${sub.recordCount} ${sub.recordCount === 1 ? "record" : "records"}`;
                          return (
                            <div key={sub.key} className="ui-tree-subnode-card" data-tree-key={sub.key}>
                              <button
                                type="button"
                                className={`ui-tree-row-btn ui-tree-subrow-btn${isSubExpanded ? " is-expanded" : ""}`}
                                onClick={() => toggleTreeNodeKey(sub.key)}
                              >
                                <div className="ui-tree-row-left">
                                  <span className="ui-tree-chevron">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                  </span>
                                  <span className="ui-tree-node-icon">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                      <line x1="16" y1="2" x2="16" y2="6" />
                                      <line x1="8" y1="2" x2="8" y2="6" />
                                      <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                  </span>
                                  <span className="ui-tree-node-title">{sub.label}</span>
                                </div>
                                <div className="ui-tree-row-right">
                                  <span className="ui-tree-count-pill">{monthCountLabel}</span>
                                  <span className="ui-tree-total-pill">{formatTotalCurrency(sub.totalAmount)}</span>
                                </div>
                              </button>
                              {isSubExpanded ? (
                                sub.subDays ? (
                                  <div className="ui-tree-l3-children">
                                    {sub.subDays.map((day) => {
                                      const isDayExpanded = Boolean(expandedTreeKeys[day.key]);
                                      return (
                                        <div key={day.key} className="ui-tree-leaf-node-card" data-tree-key={day.key}>
                                          <button
                                            type="button"
                                            className={`ui-tree-row-btn ui-tree-leaf-row-btn${isDayExpanded ? " is-expanded" : ""}`}
                                            onClick={() => toggleTreeNodeKey(day.key)}
                                          >
                                            <div className="ui-tree-row-left">
                                              <span className="ui-tree-chevron">
                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                  <polyline points="9 18 15 12 9 6" />
                                                </svg>
                                              </span>
                                              <span className="ui-tree-node-title" style={{ fontSize: "13px" }}>
                                                {day.label}
                                              </span>
                                            </div>
                                            <div className="ui-tree-row-right">
                                              <span className="ui-tree-count-pill">
                                                {day.recordCount} {day.recordCount === 1 ? "record" : "records"}
                                              </span>
                                              <span className="ui-tree-total-pill">{formatTotalCurrency(day.totalAmount)}</span>
                                            </div>
                                          </button>
                                          {isDayExpanded ? (
                                            <div className="ui-tree-leaf-table-wrap">{renderNestedRecordsTable(day.items)}</div>
                                          ) : null}
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : sub.items ? (
                                  <div className="ui-tree-leaf-table-wrap">{renderNestedRecordsTable(sub.items)}</div>
                                ) : null
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : node.items ? (
                      <div className="ui-tree-leaf-table-wrap">{renderNestedRecordsTable(node.items)}</div>
                    ) : null
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="ui-folder-view" id="expense-folder-view">
          {list.length === 0 ? (
            renderEmptyStateCard()
          ) : (
            (() => {
              const selectedL1 = folderPath[0] ? groupedHierarchy.find((g) => g.key === folderPath[0]) : undefined;
              const selectedL2 =
                selectedL1 && selectedL1.subGroups && folderPath[1]
                  ? selectedL1.subGroups.find((m) => m.key === folderPath[1])
                  : undefined;
              const selectedL3 =
                selectedL2 && selectedL2.subDays && folderPath[2]
                  ? selectedL2.subDays.find((d) => d.key === folderPath[2])
                  : undefined;

              let breadcrumbNodes: Array<{ label: string; targetPath: string[] }> = [{ label: activeGroupByLabel, targetPath: [] }];
              let currentFolders: Array<{ key: string; label: string; tag: string; subtitle: string; totalAmount: number }> | null = null;
              let leafItems: ExpenseRecord[] | null = null;
              let summaryText = "";

              if (!selectedL1) {
                currentFolders = groupedHierarchy.map((g) => ({
                  key: g.key,
                  label: g.label,
                  tag: groupBy === "date" ? "Year" : activeGroupByLabel,
                  subtitle: g.subGroups
                    ? `${g.subGroups.length} ${g.subGroups.length === 1 ? "month" : "months"} · ${g.recordCount} ${g.recordCount === 1 ? "record" : "records"}`
                    : `${g.recordCount} ${g.recordCount === 1 ? "record" : "records"}`,
                  totalAmount: g.totalAmount,
                }));
                summaryText = `${groupedHierarchy.length} ${groupedHierarchy.length === 1 ? "folder" : "folders"} · ${groupedHierarchy.reduce((a, b) => a + b.recordCount, 0)} records`;
              } else if (selectedL1.subGroups && !selectedL2) {
                breadcrumbNodes = [
                  { label: activeGroupByLabel, targetPath: [] },
                  { label: selectedL1.label, targetPath: [selectedL1.key] },
                ];
                currentFolders = selectedL1.subGroups.map((m) => ({
                  key: m.key,
                  label: m.label,
                  tag: "Month",
                  subtitle: m.subDays
                    ? `${m.subDays.length} ${m.subDays.length === 1 ? "date" : "dates"} · ${m.recordCount} ${m.recordCount === 1 ? "record" : "records"}`
                    : `${m.recordCount} ${m.recordCount === 1 ? "record" : "records"}`,
                  totalAmount: m.totalAmount,
                }));
                summaryText = `${selectedL1.subGroups.length} ${selectedL1.subGroups.length === 1 ? "month" : "months"} · ${formatTotalCurrency(selectedL1.totalAmount)}`;
              } else if (selectedL2 && selectedL2.subDays && !selectedL3) {
                breadcrumbNodes = [
                  { label: activeGroupByLabel, targetPath: [] },
                  { label: selectedL1.label, targetPath: [selectedL1.key] },
                  { label: selectedL2.label, targetPath: [selectedL1.key, selectedL2.key] },
                ];
                currentFolders = selectedL2.subDays.map((d) => ({
                  key: d.key,
                  label: d.label,
                  tag: "Date",
                  subtitle: `${d.recordCount} ${d.recordCount === 1 ? "record" : "records"}`,
                  totalAmount: d.totalAmount,
                }));
                summaryText = `${selectedL2.subDays.length} ${selectedL2.subDays.length === 1 ? "date" : "dates"} · ${formatTotalCurrency(selectedL2.totalAmount)}`;
              } else if (selectedL3 && selectedL2) {
                breadcrumbNodes = [
                  { label: activeGroupByLabel, targetPath: [] },
                  { label: selectedL1.label, targetPath: [selectedL1.key] },
                  { label: selectedL2.label, targetPath: [selectedL1.key, selectedL2.key] },
                  { label: selectedL3.label, targetPath: [selectedL1.key, selectedL2.key, selectedL3.key] },
                ];
                leafItems = selectedL3.items;
                summaryText = `${leafItems.length} ${leafItems.length === 1 ? "record" : "records"} · ${formatTotalCurrency(selectedL3.totalAmount)}`;
              } else if (selectedL2) {
                breadcrumbNodes = [
                  { label: activeGroupByLabel, targetPath: [] },
                  { label: selectedL1.label, targetPath: [selectedL1.key] },
                  { label: selectedL2.label, targetPath: [selectedL1.key, selectedL2.key] },
                ];
                leafItems = selectedL2.items || [];
                summaryText = `${leafItems.length} ${leafItems.length === 1 ? "record" : "records"} · ${formatTotalCurrency(selectedL2.totalAmount)}`;
              } else {
                breadcrumbNodes = [
                  { label: activeGroupByLabel, targetPath: [] },
                  { label: selectedL1.label, targetPath: [selectedL1.key] },
                ];
                leafItems = selectedL1.items || [];
                summaryText = `${leafItems.length} ${leafItems.length === 1 ? "record" : "records"} · ${formatTotalCurrency(selectedL1.totalAmount)}`;
              }

              return (
                <>
                  <div className="ui-folder-breadcrumb-bar">
                    <div className="ui-folder-breadcrumbs">
                      {breadcrumbNodes.length > 1 ? (
                        <button
                          type="button"
                          className="ui-folder-back-btn"
                          id="btn-folder-back"
                          onClick={() => setFolderPath(breadcrumbNodes[breadcrumbNodes.length - 2].targetPath)}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                          </svg>
                          <span>Back</span>
                        </button>
                      ) : null}
                      {breadcrumbNodes.map((crumb, idx) => {
                        const isLast = idx === breadcrumbNodes.length - 1;
                        return (
                          <React.Fragment key={crumb.label + idx}>
                            {idx > 0 ? <span className="ui-crumb-sep">/</span> : null}
                            {isLast ? (
                              <span className="ui-crumb-current">{crumb.label}</span>
                            ) : (
                              <button
                                type="button"
                                className="ui-crumb-btn"
                                onClick={() => setFolderPath(crumb.targetPath)}
                              >
                                {crumb.label}
                              </button>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                    <div className="ui-folder-summary-badge">{summaryText}</div>
                  </div>

                  {currentFolders ? (
                    <div className="ui-folder-grid">
                      {currentFolders.map((folder) => (
                        <button
                          key={folder.key}
                          type="button"
                          className="ui-folder-card"
                          data-folder-key={folder.key}
                          onClick={() => setFolderPath((prev) => [...prev.slice(0, breadcrumbNodes.length - 1), folder.key])}
                        >
                          <div className="ui-folder-tab" aria-hidden="true" />
                          <div className="ui-folder-body">
                            <div className="ui-folder-card-top">
                              <span className="ui-folder-pocket-tag">{folder.tag}</span>
                              <svg className="ui-folder-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="9 18 15 12 9 6" />
                              </svg>
                            </div>
                            <div className="ui-folder-card-title">{folder.label}</div>
                            <div className="ui-folder-card-meta">
                              <span>{folder.subtitle}</span>
                              <span className="ui-folder-card-total">{formatTotalCurrency(folder.totalAmount)}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : leafItems ? (
                    <div className="ui-data-table-wrapper">{renderNestedRecordsTable(leafItems)}</div>
                  ) : null}
                </>
              );
            })()
          )}
        </div>
      )}

      {/* Column Search Item Menu Portal (Spent By, Category, File / Project) */}
      {typeof document !== "undefined" && colFilterMenuState.open && colFilterMenuState.col
        ? createPortal(
            <div
              ref={colFilterMenuRef}
              id="ui-col-filter-menu"
              className="ui-sort-menu ui-col-filter-menu is-open"
              style={colFilterMenuState.style}
            >
              <div className="col-filter-menu-header">
                Filter {TABLE_COLUMNS.find((c) => c.id === colFilterMenuState.col)?.label || colFilterMenuState.col}
              </div>
              {colFilterMenuItems.length === 0 ? (
                <div className="col-filter-menu-empty">No matching items</div>
              ) : (
                colFilterMenuItems.map((val) => {
                  const activeCol = colFilterMenuState.col!;
                  const currentSel = activeCellFilters[activeCol] || columnFilters[activeCol].trim();
                  const isSelected = Boolean(currentSel && currentSel.toLowerCase() === val.toLowerCase());
                  return (
                    <div
                      key={val}
                      className={`sort-menu-item${isSelected ? " is-active" : ""}`}
                      data-val={val}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCellClick(activeCol, val);
                        setColFilterMenuState((prev) => ({ ...prev, open: false, col: null }));
                      }}
                    >
                      <span className="sort-item-label">{val}</span>
                      <span className="sort-item-check">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    </div>
                  );
                })
              )}
            </div>,
            document.body
          )
        : null}

      {/* Floating Sort Menu Portal */}
      {typeof document !== "undefined" && sortMenuState.open
        ? createPortal(
            <div ref={sortMenuRef} id="ui-sort-menu" className="ui-sort-menu is-open" style={sortMenuState.style}>
              {sortMenuGroups.map((entry) => {
                if ("isDivider" in entry && entry.isDivider) {
                  return <div key={entry.id} className="sort-menu-divider" />;
                }
                const row = entry as SortRowGroup;
                const isRowActive = Boolean(sortConfig && sortConfig.col === row.col);
                return (
                  <div key={row.col} className={`sort-menu-row${isRowActive ? " is-active" : ""}`} data-col={row.col}>
                    <span className="sort-row-label">{row.label}</span>
                    <div className="sort-row-actions">
                      {row.buttons.map((btn) => {
                        const isBtnActive = Boolean(sortConfig && sortConfig.id === btn.id);
                        return (
                          <button
                            key={btn.id}
                            type="button"
                            className={`sort-dir-btn${isBtnActive ? " is-active" : ""}`}
                            data-id={btn.id}
                            data-col={btn.col}
                            data-dir={btn.dir}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSortConfig({ id: btn.id, col: btn.col, dir: btn.dir, label: btn.fullLabel });
                              setSortMenuState((prev) => ({ ...prev, open: false, anchorKey: null }));
                            }}
                          >
                            {btn.btnLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>,
            document.body
          )
        : null}

      {/* Details Modal Portal */}
      {typeof document !== "undefined" && detailsModalData
        ? createPortal(
            <div
              id="custom-details-modal"
              className="custom-details-modal-backdrop open"
              onClick={(e) => {
                if (e.target === e.currentTarget) setDetailsModalData(null);
              }}
            >
              <div className="custom-details-modal-dialog">
                <div className="modal-card-header">
                  <div className="modal-card-title-group">
                    <h2 className="modal-card-title">{detailsModalData.title}</h2>
                    <span className="modal-status-badge">{detailsModalData.status}</span>
                  </div>
                  <div className="modal-card-actions">
                    <button
                      type="button"
                      className="modal-edit-btn"
                      id="modal-edit-action-btn"
                      onClick={() => {
                        const title = detailsModalData.title;
                        setDetailsModalData(null);
                        showToast(`Editing ${title}...`, "info");
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                      <span>Edit {detailsModalData.entityType}</span>
                    </button>
                    <button
                      type="button"
                      className="modal-close-icon-btn"
                      id="modal-close-icon-btn"
                      aria-label="Close modal"
                      onClick={() => setDetailsModalData(null)}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="modal-info-box">
                  <div className="modal-info-label">Created At</div>
                  <div className="modal-info-value">{detailsModalData.createdAt}</div>
                </div>

                <div className="modal-section-title">{detailsModalData.sectionTitle}</div>
                <div className="modal-subtable-wrapper">
                  <table className="modal-subtable">
                    <thead>
                      <tr>
                        <th>File Name</th>
                        <th>Status</th>
                        <th>Arrival Date</th>
                        <th>Expenses</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailsModalData.subtable.map((row, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 600, color: "#FFFFFF" }}>{row.fileName}</td>
                          <td>
                            <span className="subtable-status-pill">{row.status}</span>
                          </td>
                          <td style={{ color: "#A39B92" }}>{row.arrivalDate}</td>
                          <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "#FFFFFF" }}>{row.expenses}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
