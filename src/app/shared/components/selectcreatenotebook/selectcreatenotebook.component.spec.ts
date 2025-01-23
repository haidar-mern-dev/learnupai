import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectcreatenotebookComponent } from './selectcreatenotebook.component';

describe('SelectcreatenotebookComponent', () => {
  let component: SelectcreatenotebookComponent;
  let fixture: ComponentFixture<SelectcreatenotebookComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectcreatenotebookComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelectcreatenotebookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
