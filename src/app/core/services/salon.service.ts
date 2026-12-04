import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Salon, SalonPayload } from '../models/salon';

@Injectable({ providedIn: 'root' })
export class SalonService extends WritableApiService<Salon, SalonPayload> {
  protected readonly resource = 'salon';
}
