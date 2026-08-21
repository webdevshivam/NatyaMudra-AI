# NatyaMudra AI

NatyaMudra AI is a web-based college project foundation for recognizing hand mudras used in
Bharatiya Natya and Indian classical dance forms.

## Problem Statement

Indian classical dance mudras are expressive, precise hand gestures. Learners need a browser-based
practice tool that can eventually observe hand posture through a webcam and identify selected mudras
with clear feedback.

## Project Objective

Build an Angular application that can later access the webcam, use MediaPipe as the hand-tracking and
computer-vision foundation, extract hand landmarks, and apply a Bharatiya Natya-specific recognition
layer created in this project.

## Technology Stack

- Angular 20
- TypeScript
- SCSS
- Angular Material
- MediaPipe Tasks Vision
- Browser Web Camera API
- ESLint
- Prettier
- Git

## Current Sprint

Sprint 1 focuses on the base setup only:

- Working Angular application shell
- Routing for `/`, `/home`, `/recognition`, `/mudras`, and `/about`
- Feature-based folder architecture
- Angular Material configuration
- SCSS architecture
- Initial mudra metadata
- Recognition-ready service and model boundaries

This sprint does not implement live hand detection, model training, or final mudra recognition.

## Planned Features

- Webcam access through a dedicated camera service
- MediaPipe hand landmark extraction
- Landmark processing for selected mudras
- Recognition result display with mudra name, confidence, and description
- Expanded mudra library
- Optional future custom ML model after the rule-based foundation is validated

## Basic Architecture

```text
Camera
   ↓
Camera Service
   ↓
MediaPipe Service
   ↓
Hand Landmarks
   ↓
Mudra Recognition Service
   ↓
Recognition Result
   ↓
UI
```

The project keeps descriptive mudra data in `src/assets/data/mudras.json`. Recognition algorithms
belong in the recognition feature services, not in the JSON metadata.

## Installation

Use Node 20 LTS. If you use nvm:

```bash
nvm use
```

Install dependencies:

```bash
npm install
```

## Development Commands

Start the development server:

```bash
npm start
```

Build the project:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

Check formatting:

```bash
npm run format:check
```

Run unit tests:

```bash
npm test
```

## Folder Overview

```text
src/app/core         Application-wide services, models, constants, and guards
src/app/shared       Reusable components, directives, pipes, and shared models
src/app/features     Home, recognition, mudras, and about feature areas
src/assets/data      Static mudra metadata
src/styles           Global SCSS variables, mixins, reset, typography, and components
docs                 Architecture, requirements, and research notes
```

## Image Sources

Sprint 1 uses online reference images from Wikimedia Commons mudra and Bharatanatyam image pages.
These are visual references only; they are not training data and do not imply that recognition is
already implemented.

- https://commons.wikimedia.org/wiki/Category:Mudras_in_Indian_classical_dance
- https://commons.wikimedia.org/wiki/File:Bharatanatyam_Mudra_12.jpg
- https://commons.wikimedia.org/wiki/Category:Hand_gestures_in_dance

## Git Strategy

```text
main
  ↓
develop
  ↓
feature/*
```
