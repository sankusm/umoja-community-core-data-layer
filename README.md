# Umoja Community API — Core Data Layer

## Requirements
- Node.js 18+
- npm
- MongoDB running locally, or a MongoDB connection URI

## Configure MongoDB
The app defaults to `mongodb://127.0.0.1:27017/umoja-community`. To use another database, set `MONGODB_URI`.

PowerShell:
```powershell
$env:MONGODB_URI="mongodb://127.0.0.1:27017/umoja-community"
```

## Install and run
```bash
npm install
npm run build
npm run start:dev
```
The API base URL is `http://localhost:3000/api`.

## Example requests

Create a user:
```bash
curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" -d '{"name":"Amina Hassan","email":"amina@example.com","profile":{"bio":"Community volunteer","location":"Dadaab"},"skills":["teaching","organizing"]}'
```

Create a community (use the `_id` returned when creating the user):
```bash
curl -X POST http://localhost:3000/api/communities -H "Content-Type: application/json" -d '{"name":"Reading Circle","description":"A community for readers","type":"social","userId":"USER_OBJECT_ID"}'
```
The creator automatically receives an `admin` membership.

Join a community:
```bash
curl -X POST http://localhost:3000/api/communities/COMMUNITY_OBJECT_ID/members -H "Content-Type: application/json" -d '{"userId":"USER_OBJECT_ID"}'
```

List/search communities:
```bash
curl "http://localhost:3000/api/communities?search=reading"
```

Get a user:
```bash
curl http://localhost:3000/api/users/USER_OBJECT_ID
```

## Tests
```bash
npm test
npm run test:e2e
```
The e2e tests require a running MongoDB instance. The project currently includes focused unit tests; run the build and endpoint checks against your MongoDB instance before submission.

## Notes
There is no password or authentication yet. The `userId` request-body field is a temporary acting-user mechanism for this week's assignment.
