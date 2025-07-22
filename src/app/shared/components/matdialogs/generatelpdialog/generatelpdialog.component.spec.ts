import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratelpdialogComponent } from './generatelpdialog.component';

describe('GeneratelpdialogComponent', () => {
  let component: GeneratelpdialogComponent;
  let fixture: ComponentFixture<GeneratelpdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneratelpdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneratelpdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
