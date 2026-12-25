# Lost And Found

## Project Description:
The Lost and Found Bulletin Board project is a community-driven initiative that aims to make a positive impact in our local community. Its primary goal is to help individuals who have lost items, pets, or belongings by providing a simple and accessible platform to post information about their lost possessions. It also serves those who have found items and wish to return them to their rightful owners.

## Project Objectives
- **Create a User-Friendly Platform:** Develop and maintain a user-friendly website that allows community members to easily post information about lost or found items.
- **Foster Community Support:** Encourage community members to support each other in finding and reuniting with their lost items.
- **Reunite Owners with Lost Belongings:** Facilitate the reunification of lost items, pets, and belongings with their owners.
- **Promote Community Engagement:** Actively engage with the local community to promote the use of the Lost and Found Bulletin Board.
- **Provide Ongoing Support:** Continuously maintain and improve the platform to ensure it remains a valuable resource for the community.
  
### Languages Used:
#### Front end : ![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB) ![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=flat&logo=css3&logoColor=white) 
#### Backend : ![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=flat&logo=node.js&logoColor=white) ![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=flat&logo=express&logoColor=%2361DAFB)
#### Database : ![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=flat&logo=mongodb&logoColor=white) <br />




## Deployment
- Railway: set the API service root to `/Backend`, set health check to `/health`, and run `npm start`. Use a fresh `MONGO_URL` and set a randomly generated `JWT_SECRET` (32 characters minimum) in Railway. Revoke any previously published database credentials in Atlas.
- Set `GOOGLE_CLIENT_ID` to the web client ID if Google login is enabled. Register the frontend origin in Google Cloud.
- Vercel: set the frontend project's `REACT_APP_API_URL` to the HTTPS API URL and rebuild. Alternatively, configure a reverse proxy for `/api`. Local development defaults to `http://localhost:8000`.
- After configuring the API, check `/health`, then open `/find` signed out. An empty result is distinct from a request failure.
