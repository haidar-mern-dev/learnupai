import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonsnackbarComponent } from './commonsnackbar.component';

describe('CommonsnackbarComponent', () => {
  let component: CommonsnackbarComponent;
  let fixture: ComponentFixture<CommonsnackbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonsnackbarComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonsnackbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
