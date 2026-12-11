import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { IntakeDemoText } from '../../i18n/sections/intake-demo.en';
import { FLOW_IDS, TRADE_IDS, type FlowId, type TradeId } from '../intake-flow';

/**
 * The two choices of the demo, kind of business and flow, and the rail of its four
 * steps. Both choices are toggle buttons (aria-pressed) in a labelled group: they are
 * independent, steer the same picture and are each reached with Tab, so the tab
 * pattern with its arrow keys would promise a structure that is not there.
 */
@Component({
  selector: 'app-intake-choices',
  templateUrl: './intake-choices.html',
  styleUrl: './intake-choices.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntakeChoices {
  readonly text = input.required<IntakeDemoText>();
  readonly trade = input.required<TradeId>();
  readonly flow = input.required<FlowId>();
  /** The step of the rail that is current: -1 before the first, 3 at the end, where the approval stays the current step. */
  readonly phase = input.required<number>();
  /** Id of the picture the buttons steer. */
  readonly controls = input.required<string>();

  readonly tradeChange = output<TradeId>();
  readonly flowChange = output<FlowId>();

  readonly trades = TRADE_IDS;
  readonly flows = FLOW_IDS;
}
