import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamCompletedAnalyticsComponent } from './team-completed-analytics.component';

describe('TeamCompletedAnalyticsComponent', () => {
  let component: TeamCompletedAnalyticsComponent;
  let fixture: ComponentFixture<TeamCompletedAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamCompletedAnalyticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamCompletedAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
