import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandesRecues } from './demandes-recues';

describe('DemandesRecues', () => {
  let component: DemandesRecues;
  let fixture: ComponentFixture<DemandesRecues>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandesRecues]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandesRecues);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
