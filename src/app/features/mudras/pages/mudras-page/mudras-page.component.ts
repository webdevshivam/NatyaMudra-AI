import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Mudra } from '../../models/mudra.model';
import { MudraDataService } from '../../services/mudra-data.service';

@Component({
  selector: 'app-mudras-page',
  standalone: false,
  templateUrl: './mudras-page.component.html',
  styleUrl: './mudras-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MudrasPageComponent {
  private readonly mudraDataService = inject(MudraDataService);

  protected readonly mudras$: Observable<readonly Mudra[]> = this.mudraDataService.getMudras();
}
