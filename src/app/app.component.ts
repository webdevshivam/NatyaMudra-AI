import { ChangeDetectionStrategy, Component } from '@angular/core';

interface NavigationLink {
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly appName = 'NatyaMudra AI';

  protected readonly navigationLinks: readonly NavigationLink[] = [
    { label: 'Home', path: '/home' },
    { label: 'Recognition', path: '/recognition' },
    { label: 'Mudras', path: '/mudras' },
    { label: 'About', path: '/about' },
  ];
}
