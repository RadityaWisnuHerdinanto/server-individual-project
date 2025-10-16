# Individual-Project
by tidarskuy

# Genshin API Documentation

## Base URL

isi domain nanti abis deploy

---
## Endpoints
**List of available endpoints:**
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST   | /register | Register a new user |
| POST   | /login | Login user |
| GET    | /characters | Get all Genshin characters from external API |
| GET    | /favorites-characters | Get all favorite characters of logged-in user |
| POST   | /favorites-characters/:characterId | Add a character to user's favorites |
| PATCH  | /favorites-characters/:characterId | Update the level of a favorite character |
| DELETE | /favorites-characters/:characterId | Delete a favorite character |
---

## 1. POST /register
- Request Body:
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```
- Response (201 - Created)
```json
{
  "id": 1,
  "email": "user@example.com"
}
```
- Response (400 - Bad Request)
```json
{
  "message": "Username required"
}
OR
{
  "message": "Email required"
}
OR
{
  "message": "Invalid email format"
}
OR
{
    "message": "Email already taken"
}
OR
{
  "message": "Password required"
}
OR
{
  "message": "Password minimum 5 characters"
}
```

## 2. POST /login
- Request Body:
```json
{
  "email": "string",
  "password": "string"
}
```
- Response (200 - OK)
```json
{
  "access_token": "string"
}
```
- Response (400 - Bad Request)
```json
{
  "message": "Please input email or password"
}
```
- Response (401 - Unauthorized)
```json
{
  "message": "Invalid email or password"
}
```

## 3. GET /characters

**Description**: \
Get all Genshin characters from external API.

- Request Headers:
```json
{
  "access_token": "string"
}
```
- Response (200 - OK)
```json
{
  "message": "All Genshin characters",
  "data": {
    "page": 1,
    "results" [/*object character*/]
  }
}
```
- Response (401 - Unauthorized)
```json
{
  "message": "Please login first"
}
```

## 4. GET /favorite-characters

**Description:**\
Get all favorite characters of logged-in user.

- Request Headers
```json
{
  "access_token": "string"
}
```
- Response (200 - OK)
```json
[
    {
        "id": 1,
        "UserId": 1,
        "CharacterId": 2,
        "obtainedAt": "2025-10-14T12:55:32.337Z",
        "level": 1
    },
]
```
- Response (401 - Unauthorized)
```json
{
  "message": "Please login first"
}
```
## 5. POST /favorites-characters/:characterId

**Description:**\
Add a character to user's favorites.

- Request Headers:
```json
{
  "access_token": "string"
}
```
Response (201 - Created)
```json
{
  "id": 1,
  "UserId": 1,
  "CharacterId": 1,
  "level": 1
}
```
- Response (401 - Unauthorized)
```json
{
  "message": "Please login first"
}
```
- Response (409 - Conflict)
```json
{
  "message": "Character already favorited"
}
```
## 6. PATCH /favorites/:characterId/level

**Description:**\
Update the level of a favorite character.

- Request Headers:
```json
{
  "access_token": "string"
}
```
- Request Body:
```json
{
    "level": "integer"
}
```
- Response (200 - OK)
```json
{
    "message": "Favorite character level updated"
}
```
- Response (400 - Bad Request)
```json
{
  "message": "Please input level"
}
```
- Response (401 - Unauthorized)
```json
{
  "message": "Please login first"
}
```
- Respone (404 - Not Found)
```json
{
    "message": "Data not found"
}
```
## 7. DELETE /favorites-characters/:characterId
**Description:**\
Delete a favorite character by id.
- Request Headers:
```json
{
  "access_token": "string"
}
```
- Response (200 - OK)
```json
{
  "message": "Favorite character deleted"
}
```
- Response (401 - Unauthorized)
```json
{
  "message": "Please login first"
}
```
- Respone (404 - Not Found)
```json
{
    "message": "Data not found"
}
```
## Global Error
- Response (500 - Internal Server Error)
```json
{
  "message": "Internal server error"
}
```

