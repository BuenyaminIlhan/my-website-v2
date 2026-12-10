import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './shell/site-header/site-header';
import { SiteFooter } from './shell/site-footer/site-footer';
import { HelpPanel } from './shell/help-panel/help-panel';
import { WhatsappButton } from './whatsapp-button/whatsapp-button';

/** The frame of every page: header, the routed page in main#main-content, footer, and the two floating buttons (WhatsApp left, help panel right). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, WhatsappButton, HelpPanel],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
