# Bharatanatyam Mudra Recognition System

## Overview

The **Bharatanatyam Mudra Recognition System** is an AI-based web application designed to recognize hand gestures (mudras) used in Bharatanatyam dance through a live webcam.

The system uses **MediaPipe's pre-trained hand landmark and gesture recognition models** to detect hand movements and extract **21 hand landmarks** in real time. These landmarks are processed using custom recognition logic to identify selected Bharatanatyam mudras.

The first version of the project focuses on building a functional prototype that can recognize a small set of mudras without training a new machine learning model.

## Features

- Real-time hand detection using webcam
- Detection of 21 hand landmarks
- Gesture recognition using MediaPipe
- Custom logic for Bharatanatyam mudra recognition
- Display of detected mudra name
- Confidence score for recognition
- Support for single-hand and future two-hand mudras

## Initial Supported Mudras

The first prototype aims to recognize:

- Pataka
- Mushti
- Tripataka
- Anjali
- Mayura

> The initial version may support a limited number of mudras and will be improved in future iterations.

## Technology Stack

- **Frontend:** Angular
- **Language:** TypeScript
- **Hand Tracking:** MediaPipe Tasks Vision
- **AI Model:** Pre-trained MediaPipe Hand/Gesture Recognizer
- **Camera Access:** Browser Webcam API

## System Architecture

```text
Web Camera
    ↓
MediaPipe Pre-trained Model
    ↓
Hand Detection
    ↓
21 Hand Landmarks
    ↓
Mudra Recognition Logic
    ↓
Detected Mudra + Confidence Score
```

## Project Workflow

1. The user opens the application.
2. The application accesses the device webcam.
3. MediaPipe detects the user's hand in real time.
4. The system extracts 21 hand landmark points.
5. Custom recognition logic analyzes finger positions and hand structure.
6. The system compares the detected hand configuration with supported mudra patterns.
7. The recognized mudra and confidence score are displayed on the screen.

## Project Structure

```text
src/
├── app/
│   ├── components/
│   │   └── mudra-detector/
│   ├── services/
│   │   ├── hand-detector.service.ts
│   │   └── mudra-recognition.service.ts
│   ├── models/
│   │   └── hand-landmark.model.ts
│   └── app.component.ts
│
└── assets/
    └── models/
```

## Installation

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the project:

```bash
cd bharatanatyam-mudra-recognition
```

Install dependencies:

```bash
npm install
```

Install MediaPipe Tasks Vision:

```bash
npm install @mediapipe/tasks-vision
```

Run the application:

```bash
ng serve
```

Open the application in your browser:

```text
http://localhost:4200
```

## Current Sprint Goal

The goal of the first sprint is to create a working prototype that:

- Accesses the user's webcam
- Detects hands in real time
- Extracts hand landmarks
- Recognizes at least 3–5 basic mudras
- Displays the detected mudra on the screen

## Future Enhancements

- Support for more Bharatanatyam mudras
- Two-hand mudra recognition
- Improved confidence calculation
- Custom-trained machine learning model
- Mudra learning and practice mode
- Performance tracking
- Gesture correction and feedback
- Mobile device support

## Note

This project currently uses a **pre-trained MediaPipe model** for hand and gesture detection. Bharatanatyam-specific mudra recognition is implemented using custom logic based on detected hand landmarks. Future versions may include a custom-trained model for more accurate and advanced mudra recognition.
