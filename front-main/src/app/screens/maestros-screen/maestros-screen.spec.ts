import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaestrosScreen } from './maestros-screen';

describe('MaestrosScreen', () => {
  let component: MaestrosScreen;
  let fixture: ComponentFixture<MaestrosScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaestrosScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MaestrosScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
