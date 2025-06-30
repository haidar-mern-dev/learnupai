import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningTeamMembersStaticsComponent } from './learning-team-members-statics.component';

describe('LearningTeamMembersStaticsComponent', () => {
  let component: LearningTeamMembersStaticsComponent;
  let fixture: ComponentFixture<LearningTeamMembersStaticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningTeamMembersStaticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningTeamMembersStaticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
