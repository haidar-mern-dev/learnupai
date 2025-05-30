import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeedbackdialogComponent } from './feedbackdialog.component';

describe('FeedbackdialogComponent', () => {
  let component: FeedbackdialogComponent;
  let fixture: ComponentFixture<FeedbackdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedbackdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeedbackdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
