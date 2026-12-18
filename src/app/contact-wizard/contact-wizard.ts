import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, signal, computed, linkedSignal, inject,
} from '@angular/core';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { WA_WINDOW } from '@ng-web-apis/common';
import { LangService } from '../services/lang.service';
import { readPreset } from './form-preset';
import { MAIL_ENDPOINT, mailtoUrl } from '../config/site.config';

@Component({
  selector: 'app-contact-wizard',
  imports: [FormsModule, RouterLink],
  templateUrl: './contact-wizard.html',
  styleUrl: './contact-wizard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactWizard {
  lang = inject(LangService);
  private location = inject(Location);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private injector = inject(Injector);
  // Injected rather than the global: the server build has no window, and specs hand in a
  // fake to observe the jump to the mail app.
  private readonly window = inject(WA_WINDOW);

  /**
   * Where the form posts, from SITE_CONFIG; a signal so specs can render both states. Empty
   * on a site without a mail script (softlyx.tr): send() then hands the prefilled mail to
   * the visitor's mail app instead of posting, as the former softlyx.tr did.
   */
  readonly mailEndpoint = signal<string>(MAIL_ENDPOINT);

  readonly step        = signal<1 | 2 | 3>(1);
  readonly projectType = signal<string>('');
  /* Which card the roving tab stop points at — focus, not selection. Derived
     from the choice so the group is entered on the checked option, whether it
     was picked here, preset from an offer card, or cleared by reset(). Arrow
     keys write to it directly; the next change of projectType takes over again. */
  readonly focusedType = linkedSignal(() => {
    const index = this.lang.t().wizard.types.findIndex(t => t.key === this.projectType());
    return index < 0 ? 0 : index;
  });
  readonly timeline    = signal<string>('');
  readonly details     = signal('');
  readonly name        = signal('');
  readonly email       = signal('');
  readonly message     = signal('');
  readonly honeypot    = signal('');
  readonly sending     = signal(false);
  readonly sent        = signal(false);
  readonly error       = signal(false);

  constructor() {
    /* A preselection travels with the navigation that leads here: the link puts it into
       RouterLink's [state], the router writes it into that one history entry, and the
       form reads it from the entry it is shown on. An app-wide service held it before:
       a click with Ctrl, Cmd, Shift or the middle button set it while the browser opened
       a new tab, and it stayed in this tab for the next visit of the form. Read on every
       completed navigation, also the ones that only jump to the form on this page and
       those through Back and Forward; an entry without a preselection leaves the choice
       alone. Rule: a preselection is taken only as long as the visitor has not chosen a
       kind of project in this form themself (selectType). Once they have, no navigation,
       Back and Forward included, changes it until the form is started again (reset()).
       On the server Location has no state, so nothing is read there. */
    this.takePreset();
    inject(Router).events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.takePreset());
  }

  /** True once the visitor picked a kind of project here; cleared by reset(). */
  private chosenByVisitor = false;

  private takePreset(): void {
    if (this.chosenByVisitor) return;
    const known = this.lang.t().wizard.types.map(type => type.key);
    const preset = readPreset(this.location.getState(), known);
    if (preset !== null) this.projectType.set(preset);
  }

  /** Localized label of the selected project type (goes into the mail as topic). */
  private readonly typeLabel = computed(() => {
    const type = this.lang.t().wizard.types.find(t => t.key === this.projectType());
    return type?.label ?? this.lang.t().contact.topicGeneral;
  });

  /** Text of the permanent status region: empty until the enquiry was sent. */
  readonly announcement = computed(() => {
    const c = this.lang.t().contact;
    // A title that already ends in punctuation ("Nachricht erhalten!") gets no extra full stop.
    const stop = /[.!?…:;]$/.test(c.successTitle.trim()) ? '' : '.';
    return this.sent() ? `${c.successTitle}${stop} ${c.successSub}` : '';
  });

  /* The focused control disappears with every change of view; without this the
     focus falls back to the page. Runs only after a change the visitor caused,
     and afterNextRender never runs on the server. */
  private focusHeading() {
    afterNextRender(() => {
      this.host.nativeElement.querySelector<HTMLElement>('h3[tabindex="-1"]')?.focus();
    }, { injector: this.injector });
  }

  selectType(key: string) {
    this.chosenByVisitor = true;
    this.projectType.set(key);
    this.step.set(2);
    this.focusHeading();
  }

  /* A radiogroup normally selects as the arrow key moves. It must not here:
     selecting jumps to step 2, so arrowing would walk the visitor through the
     wizard. Arrows move the focus only, Space and Enter commit — the exception
     the ARIA practices allow for exactly this case. */
  onTypeKeydown(event: KeyboardEvent, index: number) {
    /* Alt+Left is Back, Cmd+Up is top of document, Ctrl+Home likewise: keys the
       browser owns. Only the unmodified ones belong to the group. */
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const count = this.lang.t().wizard.types.length;
    const target = ((): number | null => {
      switch (event.key) {
        case 'ArrowRight': case 'ArrowDown': return (index + 1) % count;
        case 'ArrowLeft':  case 'ArrowUp':   return (index - 1 + count) % count;
        case 'Home': return 0;
        case 'End':  return count - 1;
        default: return null;
      }
    })();

    if (target !== null) {
      event.preventDefault();
      this.focusedType.set(target);
      /* Asked for by role, not by position among the siblings: another element
         inside the grid would otherwise shift the focus target silently. */
      const cards = (event.currentTarget as HTMLElement)
        .closest('[role="radiogroup"]')
        ?.querySelectorAll<HTMLElement>('.type-card');
      cards?.[target]?.focus();
      return;
    }

    /* Enter already activates a button; Space does not scroll the page away
       from under the visitor once it is handled here. */
    if (event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      this.selectType(this.lang.t().wizard.types[index].key);
    }
  }

  next() {
    this.step.update(s => (s < 3 ? ((s + 1) as 2 | 3) : s));
    this.focusHeading();
  }

  back() {
    this.step.update(s => (s > 1 ? ((s - 1) as 1 | 2) : s));
    this.focusHeading();
  }

  /**
   * Mailto with the wizard content prefilled: the fallback when sending fails, and the only
   * way on a site without a mail script. There it also carries name and address, which the
   * form asks for and the mail could not reconstruct otherwise.
   */
  readonly mailtoHref = computed(() => {
    const t = this.lang.t();
    const sender = this.mailEndpoint() ? [] : [`${t.contact.name}: ${this.name()}`, `${t.contact.email}: ${this.email()}`];
    const lines = [
      `${t.contact.topic}: ${this.typeLabel()}`,
      this.timeline() ? `${t.wizard.timelineLabel}: ${this.timeline()}` : '',
      ...sender,
      '',
      this.details(),
      this.message(),
    ].filter(Boolean);
    return mailtoUrl(`${t.nav.cta}: ${this.typeLabel()}`, lines);
  });

  async send() {
    if (this.sending()) return;
    const endpoint = this.mailEndpoint();
    if (!endpoint) {
      // No mail script on this site: open the visitor's mail app with everything filled in.
      this.window.location.href = this.mailtoHref();
      return;
    }
    this.sending.set(true);
    this.error.set(false);

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          form: 'wizard',
          name: this.name(),
          email: this.email(),
          topic: this.typeLabel(),
          timeline: this.timeline(),
          scope: this.details(),
          message: this.message(),
          lang: this.lang.current(),
          hp_contact_ref: this.honeypot(),
        }).toString(),
      });

      if (resp.ok) {
        this.sent.set(true);
        this.name.set(''); this.email.set(''); this.message.set('');
        this.details.set(''); this.honeypot.set('');
        this.focusHeading();
      } else {
        console.error('[contact-wizard] mail endpoint answered', endpoint, resp.status);
        this.error.set(true);
      }
    } catch (err) {
      console.error('[contact-wizard] mail endpoint unreachable', endpoint, err);
      this.error.set(true);
    } finally {
      this.sending.set(false);
    }
  }

  reset() {
    this.sent.set(false);
    this.step.set(1);
    this.chosenByVisitor = false;
    this.projectType.set('');
    this.timeline.set('');
    this.focusHeading();
  }
}
