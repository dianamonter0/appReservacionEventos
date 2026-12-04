import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SalonFormPage } from './salon-form.page';

describe('SalonFormPage', () => {
  let component: SalonFormPage;
  let fixture: ComponentFixture<SalonFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SalonFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
