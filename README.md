# 📸 Instagram Project

A full-stack, Instagram-inspired social media application built with **React 19, Node.js, Express 5, MongoDB, Redis, and ImageKit**.

This project recreates the core social media experience, allowing users to create accounts, share photos, interact with posts, explore profiles, follow other users, and browse Stories and Reels through a responsive interface.

> **Note:** This project is developed for educational and portfolio purposes. It is not affiliated with, endorsed by, or associated with Instagram or Meta.

---

## ✨ Features

### 🔐 Authentication & Security
- User registration with username, email, and password.
- Login using either a username or email address.
- Secure password hashing using `bcrypt`.
- JWT-based authentication with HTTP-only cookies.
- Session restoration through the `get-me` endpoint.
- Secure logout with active token blacklisting using Redis.

### 🖼️ Posts & Personalized Feed
- Create photo posts with captions.
- Upload and store images using ImageKit.
- Fetch the authenticated user's feed.
- Like and unlike posts through the backend API.
- Double-click images to like posts.
- Save posts locally within the current browser session.
- View and add comments through an interactive comments panel.
- Copy post links for sharing.
- Loading, empty-feed, error, and retry states.

### 👤 Profiles & Social Connections
- View personal and other users' profiles.
- Navigate to profiles using usernames.
- Display profile information, bio, post count, followers, and following.
- Follow and unfollow users.
- Browse follower and following lists.
- Backend support for pending follow requests.
- Accept or reject follow requests.
- Discover suggested users through the home page sidebar.

### 📖 Stories & Reels
- Horizontally scrollable Stories carousel.
- Navigate between stories using previous and next controls.
- Track viewed stories within the current session.
- Interactive story viewer with keyboard-friendly closing behavior.
- Vertical, Reels-style video feed.
- Automatic video playback and pausing based on viewport visibility.
- Like, save, comment on, mute, and share reels locally.
- Randomize sample reel ordering.

### 🎨 User Experience
- Responsive, Instagram-inspired interface.
- Sidebar navigation for Home, Reels, Create, Profile, and Logout.
- Search, Explore, Messages, and Notifications UI placeholders.
- Interactive components and intuitive navigation.
- Friendly empty states, loading indicators, and error messages.
- Retry actions for failed requests.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| React Router | Client-side routing |
| Vite | Development server and build tool |
| Axios | HTTP requests and API communication |
| Sass | Styling and responsive layouts |
| Oxlint | Code linting |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API and server-side routing |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Redis | Token blacklisting and session-related operations |
| JWT | Authentication |
| bcrypt | Password hashing |
| Multer | In-memory file uploads |
| ImageKit | Image storage and delivery |
| CORS | Cross-origin request configuration |
| Cookie-based authentication | Secure session handling |

---

## 📁 Project Structure

```text
Instagram-Project/
│
├── Backend/
│   ├── server.js
│   ├── package.json
│   │
│   └── src/
│       ├── app.js
│       ├── config/
│       │   ├── MongoDB configuration
│       │   └── Redis configuration
│       ├── controllers/
│       │   ├── Authentication logic
│       │   ├── User logic
│       │   └── Post logic
│       ├── middlewares/
│       │   └── Authentication middleware
│       ├── models/
│       │   └── Mongoose models
│       └── routes/
│           └── API routes
│
├── Frontend/
│   ├── package.json
│   │
│   └── src/
│       ├── features/
│       │   ├── auth/
│       │   └── Post/
│       ├── App.jsx
│       └── AppRoutes.jsx
│
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (version 20 or newer recommended)
- [npm](https://www.npmjs.com/)
- [MongoDB](https://www.mongodb.com/) (local installation or Atlas)
- [Redis](https://redis.io/) (local installation or hosted instance)
- [ImageKit](https://imagekit.io/) account with a private API key

### 1. Clone the Repository

```bash
git clone https://github.com/paawan-web-ai/Instagram-Project.git

cd Instagram-Project
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd Backend
```

Create a `.env` file from `.env.example` and set `FRONTEND_URLS` to the
exact public URL of the deployed frontend. Multiple origins can be separated
by commas. The URL must include the protocol (`https://`) and must not have a
trailing slash:

```env
FRONTEND_URLS=https://instagram-project-kxmfgu7tw-paawan-web-ais-projects.vercel.app,http://localhost:5173
```

For production authentication, also set `NODE_ENV=production` on Render. The
backend now configures the token cookie as `Secure; SameSite=None` when Render
forwards an HTTPS request, allowing the Vercel frontend to send it on
cross-origin API calls. After changing Render environment variables, redeploy
the backend so the new CORS and cookie settings are loaded.

The frontend now uses same-origin `/api/*` requests through
[Frontend/vercel.json](Frontend/vercel.json). This avoids Safari/iPhone
third-party-cookie restrictions. Redeploy the frontend after changing this
file.

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `Backend/` directory:

```env
MONGO_URI=mongodb://127.0.0.1:27017/instagram_project

JWT_SECRET=your_long_random_secret

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=

IMG_PRIVATE_KEY=your_imagekit_private_key

NODE_ENV=development
```

**Important:** Keep your `.env` file private. Never commit database credentials, JWT secrets, or ImageKit private keys to GitHub.

Start the backend server:

```bash
node server.js
```

The backend runs at:

```text
http://localhost:3000
```

Check whether the server is running:

[http://localhost:3000/api/health](http://localhost:3000/api/health)

### 3. Set Up the Frontend

Open a new terminal from the project root:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the application in your browser:

[http://localhost:5173](http://localhost:5173)

### 4. Required Services

Before using the application, ensure that:

- MongoDB is running and accessible.
- Redis is running and accessible.
- The backend environment variables are configured correctly.
- Your ImageKit private key is valid.
- The backend server is running before making frontend API requests.

---

## 📡 API Documentation

The backend exposes RESTful API endpoints at:

```text
http://localhost:3000
```

Most endpoints require authentication through the HTTP-only `token` cookie.

### Health Check

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | No | Check API availability |

### Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login using username/email and password |
| GET | `/api/auth/get-me` | Yes | Retrieve the authenticated user |
| POST | `/api/auth/logout` | Cookie | Logout and blacklist the active token |

### Posts

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/post` | Yes | Create a post with an image and caption |
| GET | `/api/post` | Yes | Fetch posts for the authenticated user |
| GET | `/api/post/details/:postId` | Intended for authenticated use | Retrieve post details |
| POST | `/api/post/like/:postId` | Yes | Like a post |

**Post creation:** The `POST /api/post` endpoint uses `multipart/form-data` with the following fields:

- `image` — Uploaded image file.
- `caption` — Post caption.

### Users & Social Connections

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/user/profile/:username` | Yes | Retrieve a user profile and relationship data |
| POST | `/api/user/follow/:username` | Yes | Follow a user or initiate a follow request |
| POST | `/api/user/unfollow/:username` | Yes | Unfollow a user |
| GET | `/api/user/pending` | Yes | Retrieve pending follow requests |
| POST | `/api/user/accept/:requestId` | Yes | Accept a follow request |
| POST | `/api/user/reject/:requestId` | Yes | Reject a follow request |

> **Authentication note:** API clients must send cookies with authenticated requests after login. Configure Axios with `withCredentials: true` where required.

---

## 📜 Available Scripts

### Frontend

Run these commands inside `Frontend/`:

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Generate the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

### Backend

Run these commands inside `Backend/`:

| Command | Description |
|---|---|
| `node server.js` | Start the Express backend |
| `npm test` | Placeholder test script; automated backend tests are not configured yet |

---

## 🚧 Current Implementation & Limitations

Some features are currently implemented using local browser state or sample data rather than persistent backend storage.

| Feature | Current Implementation |
|---|---|
| Authentication | Backend authentication with JWT and Redis |
| Post creation | Backend API with ImageKit storage |
| Post likes | Persisted through the backend |
| Saved posts | Browser-session state |
| Post comments | Browser-session state |
| Stories | Sample content and local state |
| Reels | Sample content and local state |
| Search | UI placeholder |
| Explore | UI placeholder |
| Messages | UI placeholder |
| Notifications | UI placeholder |

**Additional notes:**
- The backend requires MongoDB and Redis to be available.
- The application is currently configured for local development.
- The frontend uses `http://localhost:3000` as its API base URL.
- The backend CORS configuration must allow the frontend origin.
- Follow-request endpoints are available, but the complete private-account workflow may require further integration.

---

## 🔮 Future Improvements

The following enhancements are planned to make the application more complete, scalable, and production-ready.

### Authentication & Security
- Implement protected frontend routes.
- Connect registration directly to the backend API.
- Improve authentication error handling.
- Add stronger input validation and rate limiting.

### Social Features
- Implement persistent comments and saved posts.
- Add a complete notification system.
- Build real-time direct messaging.
- Implement a fully functional Explore page.
- Add search for users and posts.
- Complete private-account and follow-request workflows.

### Performance & Scalability
- Implement pagination and infinite scrolling.
- Optimize image delivery and loading.
- Add caching for frequently accessed data.
- Improve API response handling and error reporting.

### Testing & Deployment
- Add automated frontend and backend tests.
- Configure environment-based API URLs.
- Add production deployment configuration.
- Implement CI/CD workflows.
- Add proper logging and monitoring.

---

## 🔒 Security Considerations

- Passwords are hashed using `bcrypt`.
- Authentication tokens are stored in HTTP-only cookies.
- Redis is used to blacklist logged-out tokens.
- Sensitive credentials are maintained in environment variables.
- Production deployments should use HTTPS and secure cookie settings.
- CORS should allow only trusted frontend origins.

---

## 📄 License

This project currently does not include a formal open-source license.

A `LICENSE` file should be added before allowing external contributions or granting reuse rights.

---

## 👨‍💻 Author

**Paawan**

GitHub: [@paawan-web-ai](https://github.com/paawan-web-ai)

Repository: [Instagram-Project](https://github.com/paawan-web-ai/Instagram-Project)

---

⭐ **If you find this project interesting, consider giving the repository a star!**

Built with ❤️ as a full-stack development learning project.
