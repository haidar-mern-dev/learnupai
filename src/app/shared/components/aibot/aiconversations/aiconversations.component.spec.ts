import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiconversationsComponent } from './aiconversations.component';

describe('AiconversationsComponent', () => {
  let component: AiconversationsComponent;
  let fixture: ComponentFixture<AiconversationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiconversationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiconversationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
