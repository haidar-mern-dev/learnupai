import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SsovalidateComponent } from './ssovalidate.component';

describe('SsovalidateComponent', () => {
  let component: SsovalidateComponent;
  let fixture: ComponentFixture<SsovalidateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SsovalidateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SsovalidateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
