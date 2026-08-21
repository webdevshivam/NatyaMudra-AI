import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';

import { MediaPipeService } from '../../services/media-pipe.service';
import { MudraRecognitionService } from '../../services/mudra-recognition.service';
import { PhotoMudraAnalysisComponent } from './photo-mudra-analysis.component';

describe('PhotoMudraAnalysisComponent', () => {
  let component: PhotoMudraAnalysisComponent;
  let fixture: ComponentFixture<PhotoMudraAnalysisComponent>;
  let mockMediaPipeService: jasmine.SpyObj<MediaPipeService>;
  let mockMudraService: jasmine.SpyObj<MudraRecognitionService>;

  beforeEach(async () => {
    mockMediaPipeService = jasmine.createSpyObj<MediaPipeService>('MediaPipeService', [
      'initialize',
      'detectImage',
      'extractDetectedHands',
      'renderHandLandmarks',
    ]);
    mockMudraService = jasmine.createSpyObj<MudraRecognitionService>('MudraRecognitionService', [
      'predictMudra',
      'predictMultiHandMudras',
    ]);

    mockMediaPipeService.detectImage.and.returnValue(Promise.resolve(null));
    mockMediaPipeService.extractDetectedHands.and.returnValue([]);

    await TestBed.configureTestingModule({
      declarations: [PhotoMudraAnalysisComponent],
      imports: [MatButtonModule],
      providers: [
        { provide: MediaPipeService, useValue: mockMediaPipeService },
        { provide: MudraRecognitionService, useValue: mockMudraService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PhotoMudraAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the photo analysis component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the upload heading initially', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.upload-heading')?.textContent).toContain(
      'Click or Drag & Drop a photo'
    );
  });
});

