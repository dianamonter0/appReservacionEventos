import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReservacionListPage } from './reservacion-list.page';

describe('ReservacionListPage', () => {
  let component: ReservacionListPage;
  let fixture: ComponentFixture<ReservacionListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ReservacionListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
