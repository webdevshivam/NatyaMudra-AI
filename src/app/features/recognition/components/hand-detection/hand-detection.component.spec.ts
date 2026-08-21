import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';

import { CameraService } from '../../services/camera.service';
import { MediaPipeService } from '../../services/media-pipe.service';
import { MudraRecognitionService } from '../../services/mudra-recognition.service';
import { HandDetectionComponent } from './hand-detection.component';

describe('HandDetectionComponent', () => {
  let component: HandDetectionComponent;
  let fixture: ComponentFixture<HandDetectionComponent>;
  let mockCameraService: jasmine.SpyObj<CameraService>;
  let mockMediaPipeService: jasmine.SpyObj<MediaPipeService>;

  beforeEach(async () => {
    mockCameraService = jasmine.createSpyObj<CameraService>('CameraService', [
      'isCameraSupported',
      'getDefaultConstraints',
      'requestCameraStream',
      'stopCameraStream',
      'formatCameraError',
    ]);

    mockMediaPipeService = jasmine.createSpyObj<MediaPipeService>('MediaPipeService', [
      'initialize',
      'detectForVideo',
      'extractDetectedHands',
      'renderHandLandmarks',
      'dispose',
    ]);

    Object.defineProperty(mockMediaPipeService, 'isReady', {
      get: () => true,
    });

    mockCameraService.isCameraSupported.and.returnValue(true);
    mockCameraService.getDefaultConstraints.and.returnValue({ video: true, audio: false });
    mockCameraService.formatCameraError.and.returnValue('Camera access error');
    mockMediaPipeService.initialize.and.returnValue(Promise.resolve());
    mockMediaPipeService.extractDetectedHands.and.returnValue([]);

    const mockMudraService = jasmine.createSpyObj<MudraRecognitionService>(
      'MudraRecognitionService',
      ['predictMudra', 'predictMultiHandMudras'],
    );
    mockMudraService.predictMultiHandMudras.and.returnValue(null);

    await TestBed.configureTestingModule({
      declarations: [HandDetectionComponent],
      imports: [MatButtonModule],
      providers: [
        { provide: CameraService, useValue: mockCameraService },
        { provide: MediaPipeService, useValue: mockMediaPipeService },
        { provide: MudraRecognitionService, useValue: mockMudraService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HandDetectionComponent);
    component = fixture.componentInstance;
  });

  it('should create the hand detection component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the component title', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const title = compiled.querySelector('.detection-title');
    expect(title?.textContent).toContain('Hand Detection');
  });

  it('should display initial loading status badge', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const statusBadge = compiled.querySelector('.status-badge');
    expect(statusBadge).toBeTruthy();
  });

  it('should clean up resources on destroy', () => {
    fixture.detectChanges();
    fixture.destroy();
    expect(mockMediaPipeService.dispose).toHaveBeenCalledTimes(1);
  });
});
