import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DuedatedialogComponent } from './duedatedialog.component';

describe('DuedatedialogComponent', () => {
  let component: DuedatedialogComponent;
  let fixture: ComponentFixture<DuedatedialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DuedatedialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DuedatedialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
