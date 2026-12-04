import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReservacionFormPage } from './reservacion-form.page';

describe('ReservacionFormPage', () => {
  let component: ReservacionFormPage;
  let fixture: ComponentFixture<ReservacionFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ReservacionFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
