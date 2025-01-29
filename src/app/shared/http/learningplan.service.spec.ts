import { TestBed } from '@angular/core/testing';

import { LearningplanService } from './learningplan.service';

describe('LearningplanService', () => {
  let service: LearningplanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LearningplanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
