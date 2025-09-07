# Reddit Trend Market 🎮📈  

A full-stack web app that tracks trending Reddit posts and simulates a **fake investment game** where users can invest virtual money into posts they believe will grow in popularity.  

---

## 🚀 Features  
- Scrapes Reddit `/r/all/hot` for the latest trending posts.  
- Stores data snapshots in a local **SQLite database** (`posts` + `snapshots` tables).  
- Exposes a REST API (`/api/trending`) to fetch the latest post data.  

---

## Screenshots
### Frontend
<img width="1316" height="830" alt="Image" src="https://github.com/user-attachments/assets/689209b3-787a-4b36-b220-5135f63722c9" />

### Server Running
<img width="760" height="963" alt="Image" src="https://github.com/user-attachments/assets/00505713-ca48-4f92-abb7-e71e0395ae11" />

---

## 🛠️ Tech Stack  
- **Backend**: Node.js, Express.js, SQLite3  
- **Scheduler**: `node-cron` (fetches Reddit data every 5 minutes)  
- **Scraping**: Reddit’s JSON API (`/r/all/hot.json`)  
- **Frontend**: Static HTML/CSS/JS (served via Express)  

---

## 📂 Project Structure  
reddit-trend-market/
│── server.js # Express server + API routes

│── scraper.js # Fetches Reddit trending posts

│── db.js # SQLite schema + queries

│── trends.db # SQLite database file (auto-created)

│── /public # Static frontend files

│── package.json

## Getting Started
### 1. Clone the repo  
```bash
git clone https://github.com/<your-username>/reddit-trend-market.git
cd reddit-trend-market
```

### 2. Install Dependencies 
```bash
npm install
```

### 3. Run the Server
```bash
npx nodemon server.js
```
The server will then start at http://localhost:300

### 📖 What I Learned

-Designed & implemented relational schemas with SQLite.

-Built REST APIs in Express.js with cron-based scraping.

-Integrated real-world APIs (Reddit) into a custom project.

-Gamified data into a simulation with user state management.
