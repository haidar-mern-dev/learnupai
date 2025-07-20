import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagequizdialogComponent } from './managequizdialog.component';

describe('ManagequizdialogComponent', () => {
  let component: ManagequizdialogComponent;
  let fixture: ComponentFixture<ManagequizdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManagequizdialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagequizdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
