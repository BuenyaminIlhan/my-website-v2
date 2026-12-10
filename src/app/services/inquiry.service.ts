import { Injectable, signal } from '@angular/core';

/**
 * Carries the project type a visitor picked (e.g. from an offer card) into the contact
 * form. A hand-over, not a state: the form clears it once it has taken it, so a link
 * to the form that sets nothing never brings back an earlier choice.
 */
@Injectable({ providedIn: 'root' })
export class InquiryService {
  readonly projectType = signal<string>('');
}
