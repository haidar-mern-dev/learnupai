import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratelearningplanComponent } from './generatelearningplan.component';

describe('GeneratelearningplanComponent', () => {
  let component: GeneratelearningplanComponent;
  let fixture: ComponentFixture<GeneratelearningplanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneratelearningplanComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneratelearningplanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
