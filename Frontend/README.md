# VisitDesk – Office Visitor Pass React Frontend

A React + Vite frontend for the Spring Boot `OfficeVisitorPassController`.

## Requirements
- Node.js 18+ (recommended)
- Your Spring Boot backend running
- Backend base URL: `http://localhost:8080/api/visitors`

## Run the frontend

1. Extract this ZIP.
2. Open the extracted folder in VS Code.
3. Open a terminal in the project folder.
4. Install packages:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the URL printed by Vite, usually `http://localhost:5173`.

## Configure backend URL

The default API URL is `http://localhost:8080/api/visitors`.

If your backend runs on another port, create a `.env` file in the project root (same folder as `package.json`) and add:

```env
VITE_API_BASE_URL=http://localhost:8080/api/visitors
```

Change `8080` to your Spring Boot server port. Restart `npm run dev` after changing `.env`.

## API endpoints used

| Method | URL | Purpose |
|---|---|---|
| POST | `/api/visitors` | Register visitor |
| GET | `/api/visitors` | List all visitors |
| GET | `/api/visitors/{id}` | Get visitor by ID (available in API client) |
| GET | `/api/visitors/search?visitorName=...&mobileNumber=...&department=...` | Search visitors |
| PUT | `/api/visitors/{id}` | Update visitor |
| DELETE | `/api/visitors/{id}` | Delete visitor |

## Entity fields used

`id`, `visitorName`, `mobileNumber`, `personToMeet`, `department`, `purpose`, `checkInTime`, `checkOutTime`, `status`.

The frontend sends date-time values in ISO local date-time form (`yyyy-MM-ddTHH:mm:ss`) to match Java `LocalDateTime`. When registering a new visitor, the check-in field can be left blank so your entity's `@PrePersist` method supplies the current server time and default `CHECKED_IN` status.

## Important backend notes

- Your controller currently has `@CrossOrigin(origins = "*")`, so the Vite frontend origin should be allowed during development.
- The search endpoint requires all three query parameters. The frontend therefore asks for visitor name, mobile number and department together.
- The form offers `CHECKED_IN` and `CHECKED_OUT`. If your service has additional status rules, align the form options with those rules.
- If Spring Boot uses a different port or context path, update `VITE_API_BASE_URL`.

## Production build

```bash
npm run build
```

The production files are generated in the `dist` folder.
