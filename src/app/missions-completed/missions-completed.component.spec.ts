import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MissionsCompletedComponent } from './missions-completed.component';

describe('MissionsCompletedComponent', () => {
  let component: MissionsCompletedComponent;
  let fixture: ComponentFixture<MissionsCompletedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MissionsCompletedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MissionsCompletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
