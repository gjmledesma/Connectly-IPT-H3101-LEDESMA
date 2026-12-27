# Connectly v1.1.1 - IPT Project

Connectly is a basic social media web application used as the common base project for Integrative Programming and Technologies (IPT).

The application is already functional at the start of the course. During IPT, you will continue working with Connectly as you apply system integration concepts and extend its capabilities.

## Current Features

Connectly currently supports:

- viewing a community feed
- creating posts
- editing and deleting your own posts
- liking and unliking posts
- viewing and adding comments
- viewing user profiles
- editing the current user's profile
- searching for people and posts through Discover
- displaying locally stored images in posts

## Added Features

Starting v1.1.0, the new features Connectly now support are:

- Attaching a specific location in a post using Geoapify Geocoding API.
- Content moderation for posts, comments, and profile info using Vettly REST API.

## Technologies

Connectly uses:

- HTML
- CSS
- JavaScript
- Node.js
- Express
- JSON files for lightweight data persistence
- External integrations for location and content moderation

## Running Connectly

### 1. Install dependencies

From the Connectly project folder, run in your IDE's terminal:

```bash
npm install
```

### 2. Open the ```.env``` file found in the project folder
- Read the comments inside the file for further instructions. This step is important for the two service integrations (location and content moderation) to work. 

### 3. Start the application

Run:

```bash
npm start
```

### 4. Open Connectly

In your browser, go to:

```text
http://localhost:3000
```

## Project Structure

```text
Connectly/
├── data/
│   ├── posts.json
│   └── users.json
├── public/
│   ├── images/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .env
├── .gitignore
├── moderation.js
├── package-lock.json
├── package.json
├── README.md
└── server.js
```

## Starting Point

Connectly v1.0.0 is provided as a working application. You are not expected to rebuild the base application before beginning IPT work.

This copy will become your continuing IPT project. As the course progresses, you will extend and strengthen the same Connectly application as you apply the integration concepts and requirements introduced in IPT.

Keep your project working as you progress. The integrations and improvements you make during guided practice and independent tasks become part of the Connectly system you will continue developing in later weeks.