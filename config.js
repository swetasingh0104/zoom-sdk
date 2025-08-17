const { URL } = require("url");

if (process.env.NODE_ENV !== "production") {
  // Load environment variables from .env file
  const dotenv = require("dotenv");
  dotenv.config();
}

const config = process.env;

// List of required environment variables
const deps = [
  "ZM_CLIENT_ID",
  "ZM_CLIENT_SECRET",
  "ZM_REDIRECT_URL",
  "SESSION_SECRET",
];

// Check that all required environment variables are present
let hasMissing = false;
for (const dep of deps) {
  const value = config[dep];
  if (!value || typeof value !== "string") {
    console.error(`${dep} is required`);
    hasMissing = true;
  }
}

if (hasMissing) {
  throw new Error("Missing required .env values...exiting");
}

// Validate the redirect URL
try {
  new URL(config.ZM_REDIRECT_URL);
} catch (e) {
  throw new Error(`Invalid ZM_REDIRECT_URL: ${e.message}`);
}

// Zoom app configuration
const zoomApp = {
  host: config.ZM_HOST || "https://zoom.us/",
  clientId: config.ZM_CLIENT_ID,
  clientSecret: config.ZM_CLIENT_SECRET,
  redirectUrl: config.ZM_REDIRECT_URL,
  sessionSecret: config.SESSION_SECRET,
};

// Export configurations
module.exports = {
  zoomApp,
  appName: config.APP_NAME || "zoom-app",
  redirectUri: zoomApp.redirectUrl,
  port: config.PORT || "3000",
};
