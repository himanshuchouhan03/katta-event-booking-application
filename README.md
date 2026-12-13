# Kata Event Booking
Kata is an event booking application with a React frontend and a Django REST API. 
Users can browse upcoming events, book tickets, and manage their bookings. 
Admins can manage events and access protected user and booking APIs.

# Features
- Responsive event homepage with carousel, posters, search, filters, and event cards
- User registration and login using JWT authentication
- Event booking with ticket availability checks
- Personal booking list and cancellation before an event starts
- Admin event creation, editing, deletion, and seat management
- Poster image upload with PNG, JPG, and WebP support, up to 5 MB
- Built-in event category suggestions and custom category text
- Admin-only APIs for listing users and all bookings

#Technology Stack
- Frontend: React, Vite, Tailwind CSS, React Router, Axios
- Backend: Django, Django REST Framework, Simple JWT
- Database: SQLite
- Tests: pytest, pytest-django, pytest-cov

# Requirements
- Python
- Node.js and npm

# Local Setup

### Backend

Open PowerShell at the repository root:

powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env

->Edit backend/.env and set a private DJANGO_SECRET_KEY. For local development, set:
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000

#Frontend
Open a second PowerShell terminal at the repository root:
cd frontend
npm install
npm run dev

#Creating an Admin Account
Create a Django superuser. Enter your own username, email, and password when prompted:
cd backend(venv should be active)
python manage.py createsuperuser

#API Endpoints
All API routes use a trailing slash. Event browsing is public.
Booking, account, and admin operations require JWT authentication as indicated.

# Method	Endpoint	Access	Purpose
POST	/api/auth/register/	Public	Register a regular user
POST	/api/auth/login/	Public	Return JWT access and refresh tokens
GET	/api/events/	Public	List upcoming events
GET	/api/events/search/	Public	Search events by name, venue, category, dates, and price
GET	/api/events/{id}/	Authenticated	View event details
POST	/api/events/	Admin	Create an event
PUT	/api/events/{id}/	Admin	Update an event
DELETE	/api/events/{id}/	Admin	Delete an event
POST	/api/events/{id}/add-seats/	Admin	Add seats to an event
POST	/api/events/{id}/book/	Authenticated	Book tickets
GET	/api/bookings/me/	Authenticated	List the current user's bookings
POST	/api/bookings/{id}/cancel/	Booking owner	Cancel a booking
GET	/api/admin/users/	Admin	List user profiles, excluding passwords
GET	/api/admin/bookings/	Admin	List bookings with user and event details

## My AI Usage

### Tools
- GitHub Copilot (VS Code), used for planning, code generation, debugging, tests and documentation.

### Workflow
I treated AI as a pair programmer, not an autopilot. I stayed in charge of design and decisions, and the AI did the typing.

1. **Rules first.** Before writing any code, I created an `AGENTS.md` file at the repo root. It defines how every AI agent must behave:
   - Ask for approval before editing any file or running a major command.
   - Never delete or change database data without permission.
   - Follow TDD (red, green, refactor), SOLID and clean code practices.
   - Never touch secrets or `.env`, and add a `Co-authored-by` trailer to every AI-assisted commit.
2. **Frontend by design brief.** I described the layout, color palette, dark theme, navbar, poster carousel and event cards in short prompts. Copilot generated the React and Tailwind code, and I reviewed and adjusted it.
3. **Backend module by module.** I built auth, events and bookings one at a time. For each module:
   - I wrote a scoped prompt based on the business rules in the kata.
   - Tests were written first and run in small steps.
   - The business logic lives in service functions, so it is easy to test and review.
4. **Connecting both sides.** I used Copilot to wire the React app to the Django REST APIs and to investigate integration bugs.
5. **Review loop.** I approved each change before it was applied. I checked important behavior with tests and builds, and kept commits small and clear.

### Where I Did Not Trust AI Blindly
- Booking rules such as ticket limits, past events, cancellation and overselling protection, which I verified with tests.
- Permissions and security, such as admin-only routes and owner-only cancellation.

### Reflection
AI helped me move faster through boilerplate, debugging and documentation. It was a good starting point, but not a substitute for checking the application. The biggest gains came from clear rules, small scoped prompts and verifying every result with tests. I can explain every part of the code I submitted.

### Transparency
- Every AI-assisted commit carries a `Co-authored-by` trailer.
- Full, unedited chat history is saved in the `prompts/` folder.

### Development Notes
- SQLite data is local to the development environment. A fresh checkout may not include the local event records.
- Uploaded media is stored locally for development. Configure production media storage separately before deployment.
- Keep `.env` and uploaded user data private. Never commit secrets.

