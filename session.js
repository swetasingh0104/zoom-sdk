const cookieSession = require("cookie-session");
const { zoomApp } = require("./config.js");

// Export the cookie-session middleware directly
module.exports = cookieSession({
  name: "session",
  httpOnly: true,
  keys: [zoomApp.sessionSecret],
  maxAge: 24 * 60 * 60 * 1000, // 1 day
  secure: process.env.NODE_ENV === "production",
});
