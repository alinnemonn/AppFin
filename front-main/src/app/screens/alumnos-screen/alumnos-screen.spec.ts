import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlumnosScreen } from './alumnos-screen';

describe('AlumnosScreen', () => {
  let component: AlumnosScreen;
  let fixture: ComponentFixture<AlumnosScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlumnosScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlumnosScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
