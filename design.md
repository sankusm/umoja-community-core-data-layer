# Umoja Community — Core Data Layer Design

## User Stories

1. As a visitor, I want to view communities so that I can discover groups.
2. As a visitor, I want to search communities by name.
3. As a member, I want to view one community by its ID.
4. As a new user, I want to create a profile with skills and optional profile details.
5. As a user, I want to create a community and automatically become its admin.
6. As a user, I want to join a community as a member.
7. As a user, I want duplicate memberships to be prevented.
8. As a client, I want invalid MongoDB IDs to return HTTP 400 and missing records to return HTTP 404.

## Roles

- **Admin:** The user who creates a community is automatically assigned the `admin` membership role.
- **Member:** A user who joins an existing community is assigned the `member` role.

Authentication is not implemented yet. For this assignment, the acting user's MongoDB ID is supplied as `userId` in the request body. This temporary approach will be replaced by the authenticated user next week.

## Entities

| Entity | Fields |
|---|---|
| **User** | `_id`, `name`, `email`, `profile` (embedded: `bio`, `location`, `avatarUrl`), `skills[]`, `createdAt`, `updatedAt` |
| **Community** | `_id`, `name`, `description`, `type`, `slug`, `createdAt`, `updatedAt` |
| **Membership** | `_id`, `userId`, `communityId`, `role` (`admin` or `member`), `createdAt`, `updatedAt` |
| **Post** | `_id`, `communityId`, `userId`, `content`, `createdAt`, `updatedAt` |
| **Comment** | `_id`, `postId`, `userId`, `content`, `createdAt`, `updatedAt` |

The User, Community, and Membership schemas are implemented in this assignment. Post and Comment remain planned entities.

## API

All endpoints use the global `/api` prefix.

| Method | Endpoint | Body / Query | Description |
|---|---|---|---|
| POST | `/api/users` | `{ name, email, profile?, skills? }` | Create a user; no password field |
| GET | `/api/users/:id` | — | Get a user by MongoDB ObjectId |
| GET | `/api/communities` | Optional `?search=name` | List communities; filter by name |
| GET | `/api/communities/:id` | — | Get a community by ObjectId |
| POST | `/api/communities` | `{ name, description, type, userId }` | Create community and assign creator admin membership |
| POST | `/api/communities/:id/members` | `{ userId }` | Add an existing user as a member |

### Data integrity and validation

- MongoDB is connected through `MONGODB_URI` (defaults to `mongodb://127.0.0.1:27017/umoja-community`).
- Community `slug` is generated from its name, is unique, and has a unique index.
- A text index is defined on community `name` and `description`.
- Membership has a compound unique index on `{ userId, communityId }`.
- DTO validation rejects unknown fields and malformed request bodies.
- `ParseObjectIdPipe` returns HTTP 400 for invalid path IDs.
- MongoDB duplicate-key errors (`E11000`) are translated to HTTP 409 Conflict.
- Missing users or communities return HTTP 404.
