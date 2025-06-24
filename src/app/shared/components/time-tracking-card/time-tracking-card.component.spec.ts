import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeTrackingCardComponent } from './time-tracking-card.component';

describe('TimeTrackingCardComponent', () => {
  let component: TimeTrackingCardComponent;
  let fixture: ComponentFixture<TimeTrackingCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeTrackingCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimeTrackingCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
