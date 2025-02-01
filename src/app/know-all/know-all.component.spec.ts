import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KnowAllComponent } from './know-all.component';

describe('KnowAllComponent', () => {
  let component: KnowAllComponent;
  let fixture: ComponentFixture<KnowAllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KnowAllComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KnowAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
