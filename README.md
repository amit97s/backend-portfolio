# backend-portfolio

Portfolio Backend built with Node.js, Express, and MongoDB.

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables in `.env` (see `.env.example` for reference).
3. Run the server:
   - Development (auto-reload): `npm run dev`
   - Production: `npm start`

## API Endpoints

### Health
- `GET /api/health` — Server and MongoDB connection status

### Auth
- `POST /api/auth/signup` — Register a new user (`{ name, email, password }`)
- `POST /api/auth/login` — Log in and receive a JWT (`{ email, password }`)
- `GET /api/auth/me` — Get current logged-in user *(Protected: `Authorization: Bearer <token>`)*

### Projects
- `GET /api/projects` — List projects (supports `?featured=true`)
- `GET /api/projects/:id` — Get a project by ID
- `POST /api/projects` — Create a project *(Protected; accepts `multipart/form-data` with file field `image` or JSON with `imageUrl`, plus `link`)*
- `PUT /api/projects/:id` — Update a project *(Protected; supports replacing `image` upload or `imageUrl` and `link`)*
- `DELETE /api/projects/:id` — Delete a project *(Protected; cleans up uploaded image if present)*

Uploaded project images are served statically at `/uploads/projects/<filename>`.

### Contact
- `POST /api/contact` — Submit a contact message
- `GET /api/contact` — List contact messages *(Protected)*
