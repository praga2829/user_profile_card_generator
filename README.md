# User Profile Card Generator

## Features
- Name, bio, skills and social links form.
- Live profile preview while typing.
- Server-side validation and string manipulation.
- Initials generated from the name.
- Skills split from comma-separated input.
- Dynamic HTML card markup returned by the server.
- Profile records persisted in `data/profiles.json`.
- Saved profile list and API test script.

## Run on Windows
1. Extract ZIP and open `user-profile-card-generator` in VS Code.
2. Open terminal with Ctrl + ~.
3. Run `dir package.json`. If missing, run `cd user-profile-card-generator`, then check again.
4. Run `npm install`.
5. Run `npm start`.
6. Visit `http://localhost:3000`.

Keep terminal open. Stop with Ctrl + C.

## Test
With server running, open a second terminal and run `npm run check`.

## API
- POST `/api/profiles` — validate, process and save profile.
- GET `/api/profiles` — list saved profiles.
- GET `/api/profiles/:id` — retrieve one profile.
- GET `/api/health` — server status.

## Storage note
This simple version stores persistent records in a local JSON file (`data/profiles.json`) so no database setup is needed for the demo. For production deployment, use a managed database.
