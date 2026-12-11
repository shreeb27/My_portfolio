// EDIT ME: to add a project, copy one object below and fill it in.
//  - image:  optional screenshot path, e.g. '/projects/my-app.png' (put the file in frontend/public/projects/).
//            Without it, a styled placeholder is shown.
//  - github / demo: leave '' to hide/disable the button.
export const projects = [
  {
    id: 'ai-interview-assistant',
    title: 'AI Interview Assistant',
    description:
      'An AI-powered interview platform that generates skill-based technical questions, evaluates candidate responses and produces AI-generated performance summaries.',
    features: [
      'Skill-based technical question generation',
      'Automatic evaluation of candidate answers',
      'Resume parsing and voice-based interaction',
      'Answer recording',
      'Interviewer dashboard visualising performance and assessment trends',
    ],
    tech: ['Python'], // TODO: add the other technologies you used
    image: '',
    github: '', // TODO: add repository URL
    demo: '',
  },
  {
    id: 'emotion-detection',
    title: 'Real Time Emotion Detection',
    description:
      'A system that captures live webcam video and analyses facial expressions to identify emotions, displaying the result instantly on the video feed.',
    features: [
      'Real-time face detection from a live webcam feed',
      'Classifies happy, sad, angry, neutral and surprised expressions',
      'Instant on-screen feedback of the detected emotion',
    ],
    tech: ['Python', 'OpenCV'],
    image: '',
    github: '', // TODO: add repository URL
    demo: '',
  },
];
