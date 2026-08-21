import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  protected readonly heroImage = {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2012.jpg?width=900',
    alt: 'Bharatanatyam mudra close-up reference',
  };

  protected readonly secondaryImage = {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2008.jpg?width=700',
    alt: 'Indian classical dance hand mudra reference',
  };

  protected readonly tertiaryImage = {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatnatym%20Mudra%20%2827%29.jpg?width=700',
    alt: 'Bharatiya Natya hand gesture reference',
  };

  protected readonly foundations = [
    {
      label: 'Computer Vision Base',
      detail: 'MediaPipe will provide hand tracking and landmark detection.',
    },
    {
      label: 'Dance-Specific Logic',
      detail: 'Mudra rules stay separate from UI and static metadata.',
    },
    {
      label: 'Recognition Workspace',
      detail: 'The camera screen is already isolated as its own feature.',
    },
  ];

  protected readonly projectStats = [
    { value: '5', label: 'starter mudras' },
    { value: '21', label: 'hand landmarks planned' },
    { value: '3', label: 'pipeline services' },
  ];

  protected readonly workflowSteps = [
    {
      icon: 'videocam',
      label: 'Camera Input',
      detail: 'The browser webcam will capture the dancer hand posture in real time.',
    },
    {
      icon: 'gesture',
      label: 'Landmark Tracking',
      detail: 'MediaPipe will locate hand points that can be passed into recognition logic.',
    },
    {
      icon: 'analytics',
      label: 'Mudra Decision',
      detail: 'Project-specific rules will compare landmark patterns with selected mudras.',
    },
    {
      icon: 'school',
      label: 'Learning Feedback',
      detail: 'The UI will show the mudra name, confidence, and cultural description.',
    },
  ];

  protected readonly featuredMudras = [
    {
      name: 'Pataka',
      category: 'Asamyuta',
      imageUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2012.jpg?width=520',
    },
    {
      name: 'Tripataka',
      category: 'Asamyuta',
      imageUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2014.jpg?width=520',
    },
    {
      name: 'Anjali',
      category: 'Samyuta',
      imageUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Bharatanatyam%20Mudra%2002.jpg?width=520',
    },
  ];

  protected readonly sprintItems = [
    'Angular routing and feature structure',
    'Mudra metadata library',
    'Reusable image loading component',
    'Recognition service placeholders',
    'SCSS design system foundation',
    'ESLint and Prettier setup',
  ];
}
