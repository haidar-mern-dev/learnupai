import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgsidebarComponent } from './orgsidebar.component';

describe('OrgsidebarComponent', () => {
  let component: OrgsidebarComponent;
  let fixture: ComponentFixture<OrgsidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgsidebarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrgsidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
