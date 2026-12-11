import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { EmployeeFiltersComponent } from './employee-filters';

describe('EmployeeFiltersComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeFiltersComponent],
    }).compileComponents();
  });

  it('debounces search input by 350 milliseconds', fakeAsync(() => {
    const fixture = TestBed.createComponent(EmployeeFiltersComponent);
    const component = fixture.componentInstance;
    const emit = spyOn(component.filtersChange, 'emit');

    component.searchControl.setValue('Ali');
    tick(349);
    expect(emit).not.toHaveBeenCalled();

    tick(1);
    expect(emit).toHaveBeenCalledOnceWith({ query: 'Ali' });

    fixture.destroy();
  }));
});
