# Cinema Connect

Act as a Senior Frontend React Developer. I am building a "Web-Based Movie Reservation System" web application for a university project (SE2030) using React (Vite), React Router, Tailwind CSS (or Axios/Fetch for API management), and State Management (Context API or Redux Toolkit).

---

### 1. PROJECT SPECIFICATIONS & TECH STACK

- Frontend Stack: React, React Router v6, Tailwind CSS, Axios, Lucide React (Icons).

- Backend Stack: Spring Boot with MySQL (using raw SQL queries, JDBC/JDBCTemplate — NO Hibernate/JPA).

- Target Users: Regular Customers, Theatre Managers, Ticket Counter Staff, Operations Staff, Support Staff[cite: 1].

---

### 2. CORE MODULES TO IMPLEMENT (ASSIGNED COMPONENT BREAKDOWN)

Generate modular, high-quality, clean React components structured as follows:

#### Module 1: Movie & Show Scheduling (Owner: Markas J.J.)[cite: 1]

- Dashboard for Theatre Managers to add, edit, and delete movie details[cite: 1].

- UI to schedule showtimes, assign movies to specific screens/halls, and prevent schedule overlaps[cite: 1].

#### Module 2: Theatre & Seat Management (Owner: Sachinkumar M.)[cite: 1]

- Visual Grid Layout tool to create theatre halls and design seat layouts[cite: 1].

- Interactive seat mapping with categories (Regular, Premium, VIP) and status flags (Available, Reserved, Under Maintenance)[cite: 1].

#### Module 3: Ticket Reservation & Profile (Owner: Athapaththu A.H.L.P.H.)[cite: 1]

- Search and filter movies by genre, language, theatre, or showtime[cite: 1].

- Interactive seat selection screen for customers during booking[cite: 1].

- QR Code E-Ticket generation screen and booking history view[cite: 1].

- Customer profile edit/delete account forms[cite: 1].

#### Module 4: Online Movie Streaming (Owner: Rividini M.S.D.)[cite: 1]

- Movie video player UI with playback controls (quality settings, audio/subtitles)[cite: 1].

- Watchlist manager (add, remove, create custom playlists)[cite: 1].

- "Continue Watching" row and watch history manager with deletion features[cite: 1].

#### Module 5: Movie Recommendation & Feedback (Owner: Welivita W.A.L.V.N.)[cite: 1]

- Movie rating and review submission modal[cite: 1].

- Interactive user review list with edit/delete options for user's own feedback[cite: 1].

- Recommended movies display section based on genres and popularity[cite: 1].

#### Module 6: Help, Support & Promotions (Owner: Saranga P.K.R.)[cite: 1]

- FAQ expandable accordion view[cite: 1].

- Support Ticket creation form and status tracker[cite: 1].

- Admin panel to manage promotions, discounts, and active banners[cite: 1].

---

### 3. OUTPUT EXPECTATIONS

Please provide:

1. **Folder Structure**: Clean, scalable folder layout (`/components`, `/pages`, `/services`, `/context`, `/routes`).

2. **API Service Setup (`/services/api.js`)**: Clean Axios client configured with base URL `http://localhost:8080/api` to connect directly to Spring Boot REST endpoints.

3. **Core App Routing (`App.jsx`)**: Complete React Router v6 setup containing layout wrappers (Navbar, Sidebar for staff, Footer) and routes matching all required modules.

4. **Key Components**: Functional, fully styled React components for:

   - Interactive Seat Layout Selector Component (`SeatMap.jsx`)[cite: 1]

   - E-Ticket Display with simulated QR Code (`ETicket.jsx`)[cite: 1]

   - Video Player Shell with quality/subtitle controls (`VideoPlayer.jsx`)[cite: 1]

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ccd6049f-6c29-40cf-8203-89f825b3e956).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
