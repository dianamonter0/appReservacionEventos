import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { Reservacion, ReservacionPayload } from '../models/reservacion';
import { ReservacionSalon, ReservacionSalonPayload } from '../models/reservacion-salon';

@Injectable({ providedIn: 'root' })
export class ReservacionService extends WritableApiService<Reservacion, ReservacionPayload> {
  protected readonly resource = 'reservacion';

  salones(id: number): Observable<ReservacionSalon[]> {
    return this.http
      .get<ApiResponse<{ reservacion_id: number; items: ReservacionSalon[] }>>(`${this.url}/${id}/salones`)
      .pipe(map((r) => r.data.items));
  }

  agregarSalon(id: number, payload: ReservacionSalonPayload): Observable<ReservacionSalon> {
    return this.http
      .post<ApiResponse<ReservacionSalon>>(`${this.url}/${id}/salones`, payload)
      .pipe(map((r) => r.data));
  }

  quitarSalon(id: number, salonId: number): Observable<void> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.url}/${id}/salones/${salonId}`)
      .pipe(map(() => undefined));
  }
}
