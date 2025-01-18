import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContentlistingComponent } from './contentlisting.component';

describe('ContentlistingComponent', () => {
  let component: ContentlistingComponent;
  let fixture: ComponentFixture<ContentlistingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContentlistingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContentlistingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
