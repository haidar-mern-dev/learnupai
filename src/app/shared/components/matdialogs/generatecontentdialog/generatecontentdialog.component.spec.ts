import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratecontentdialogComponent } from './generatecontentdialog.component';

describe('GeneratecontentdialogComponent', () => {
  let component: GeneratecontentdialogComponent;
  let fixture: ComponentFixture<GeneratecontentdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneratecontentdialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneratecontentdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
