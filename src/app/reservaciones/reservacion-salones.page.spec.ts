import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReservacionSalonesPage } from './reservacion-salones.page';

describe('ReservacionSalonesPage', () => {
  let component: ReservacionSalonesPage;
  let fixture: ComponentFixture<ReservacionSalonesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ReservacionSalonesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
