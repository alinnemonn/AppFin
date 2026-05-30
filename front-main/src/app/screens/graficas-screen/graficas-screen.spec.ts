import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraficasScreen } from './graficas-screen';

describe('GraficasScreen', () => {
  let component: GraficasScreen;
  let fixture: ComponentFixture<GraficasScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GraficasScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GraficasScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
