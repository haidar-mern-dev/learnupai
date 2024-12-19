import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LlheaderComponent } from './llheader.component';

describe('LlheaderComponent', () => {
  let component: LlheaderComponent;
  let fixture: ComponentFixture<LlheaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LlheaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LlheaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
