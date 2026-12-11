# React Math Lesson Viewer

React + Vite proof of concept for the 59 grade 1 math lessons. Lesson data is imported directly from `../data/curriculum/g1-math.json`; the legacy HTML pages are not changed by this app.

## Run locally

```sh
cd react-app
npm install
npm run dev
```

Open the URL printed by Vite. The default route opens lesson `u1-l1`; any lesson can be opened at `/lesson/<lesson-id>`, for example `/lesson/u3-l4`.

## Game engine

`src/components/GameEngine.jsx` renders counting, drag-and-drop, matching, and sorting activities. Pointer Events support mouse and touch; keyboard users can select a piece and activate a target. `LessonViewer` provides the lesson sections and navigation.

Production build and lint:

```sh
npm run build
npm run lint
```
