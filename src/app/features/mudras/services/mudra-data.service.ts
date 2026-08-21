import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Mudra } from '../models/mudra.model';

@Injectable({
  providedIn: 'root',
})
export class MudraDataService {
  private readonly mudraDataUrl = 'assets/data/mudras.json';
  private readonly http = inject(HttpClient);

  getMudras(): Observable<readonly Mudra[]> {
    return this.http.get<readonly Mudra[]>(this.mudraDataUrl);
  }
}
