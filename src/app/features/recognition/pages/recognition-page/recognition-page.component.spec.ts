import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';

import { RecognitionPageComponent } from './recognition-page.component';

@Component({
  selector: 'app-hand-detection',
  standalone: false,
  template: '<div class="mock-hand-detection"></div>',
})
class MockHandDetectionComponent {}

@Component({
  selector: 'app-photo-mudra-analysis',
  standalone: false,
  template: '<div class="mock-photo-mudra-analysis"></div>',
})
class MockPhotoMudraAnalysisComponent {}

@Component({
  selector: 'app-optimized-image',
  standalone: false,
  template: '<div class="mock-optimized-image"></div>',
})
class MockOptimizedImageComponent {
  @Input() src = '';
  @Input() alt = '';
  @Input() width = 960;
  @Input() height = 640;
  @Input() aspectRatio = '5 / 2';
}

describe('RecognitionPageComponent', () => {
  let component: RecognitionPageComponent;
  let fixture: ComponentFixture<RecognitionPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        RecognitionPageComponent,
        MockHandDetectionComponent,
        MockPhotoMudraAnalysisComponent,
        MockOptimizedImageComponent,
      ],
      imports: [MatCardModule],
    }).compileComponents();

    fixture = TestBed.createComponent(RecognitionPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the recognition page', () => {
    expect(component).toBeTruthy();
  });

  it('should render the page title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const title = compiled.querySelector('.page-title');
    expect(title?.textContent).toContain('Mudra & Hand Recognition');
  });

  it('should render the hand detection component by default in webcam mode', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const detectionComponent = compiled.querySelector('app-hand-detection');
    expect(detectionComponent).toBeTruthy();
  });
});
