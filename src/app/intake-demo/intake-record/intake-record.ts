import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Lang } from '../../i18n/translations';
import type { IntakeDemoText, IntakePosition, IntakeTrade } from '../../i18n/sections/intake-demo.en';
import { type FlowId, lastStep } from '../intake-flow';
import { formatMoney } from '../money';

/** One field of the record and the step from which it is filled. */
export interface RecordField {
  readonly label: string;
  readonly value: string;
  readonly at: number;
  readonly wide: boolean;
  readonly file: boolean;
  /** The mark on this field, shown from step `at`. */
  readonly mark?: { readonly flag: string; readonly reason: string; readonly at: number };
}

/** Everything the record shows for one flow. */
export interface RecordView {
  readonly caption: string;
  readonly app: string;
  readonly badge: string;
  readonly icon: 'table' | 'chat' | 'doc';
  /** The step from which the record itself is there. */
  readonly from: number;
  readonly fields: readonly RecordField[];
  readonly positions: readonly (IntakePosition & { readonly at: number })[];
  readonly remark: string;
  readonly markAt: number;
  readonly approval: { readonly state: string; readonly text: string };
}

/** The record of a flow as the picture shows it. Pure, so the specs can read it too. */
export function recordView(flow: FlowId, scenes: IntakeTrade, text: IntakeDemoText, lang: Lang): RecordView {
  if (flow === 'invoice') {
    const i = scenes.invoice;
    const f = text.invoice.fields;
    const field = (label: string, value: string, at: number, wide = false): RecordField => ({ label, value, at, wide, file: false });
    return {
      caption: text.invoice.record(i.recordId), app: i.recordApp, badge: text.invoice.read, icon: 'table', from: 1,
      fields: [
        field(f.supplier, i.supplier, 2, true), field(f.number, i.number, 3), field(f.date, i.date, 4),
        field(f.gross, formatMoney(i.grossCents, lang), 6), field(f.due, i.due, 7),
        { ...field(i.check.label, i.check.value, 5, true), mark: { flag: i.check.flag, reason: i.check.reason, at: 8 } },
      ],
      positions: [], remark: '', markAt: 8, approval: text.invoice.approval,
    };
  }
  if (flow === 'request') {
    const r = scenes.request;
    const fields = r.rows.map((row, n): RecordField => ({
      label: row.label, value: row.value, at: 5 + n, wide: n === 0 || !!row.mark, file: !!row.file,
      mark: row.mark ? { ...row.mark, at: 5 + n } : undefined,
    }));
    return {
      caption: text.request.record(r.morning, r.caseId), app: r.title, badge: r.badge, icon: 'chat', from: 4,
      fields, positions: [], remark: '', markAt: 5 + r.rows.findIndex((row) => row.mark), approval: r.approval,
    };
  }
  const n = scenes.note;
  return {
    caption: text.note.record(n.kind, n.id), app: n.title, badge: text.note.badge, icon: 'doc', from: 4,
    fields: [], positions: n.positions.map((p, k) => ({ ...p, at: 5 + k })), remark: n.remark, markAt: 9,
    approval: text.note.approval,
  };
}

/**
 * The record "In Ihrem System" that the AI fills: the fields of an invoice or an
 * enquiry, or the positions of a draft, then the approval bar. Exactly one thing
 * carries a mark for a person to check. The approve button is drawn, not built: it is
 * part of the picture and does nothing.
 *
 * Part of the demo's picture: no roles of its own (see IntakePaper).
 */
@Component({
  selector: 'app-intake-record',
  templateUrl: './intake-record.html',
  styleUrl: './intake-record.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'intake-col', '[class.is-on]': 'step() >= view().from' },
})
export class IntakeRecord {
  readonly flow = input.required<FlowId>();
  readonly scenes = input.required<IntakeTrade>();
  readonly text = input.required<IntakeDemoText>();
  readonly lang = input.required<Lang>();
  readonly step = input.required<number>();
  readonly running = input.required<boolean>();

  readonly view = computed(() => recordView(this.flow(), this.scenes(), this.text(), this.lang()));
  readonly goAt = computed(() => lastStep(this.flow()));

  /** From step `at` on. */
  on(at: number): boolean {
    return this.step() >= at;
  }

  /** Exactly at step `at`, while the flow plays: the field that is being filled. */
  now(at: number): boolean {
    return this.running() && this.step() === at;
  }
}
