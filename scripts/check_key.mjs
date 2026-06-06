import dotenv from 'dotenv';
dotenv.config();
console.log("API_KEY starts with: " + (process.env.API_KEY ? process.env.API_KEY.substring(0, 10) : "UNDEFINED"));
