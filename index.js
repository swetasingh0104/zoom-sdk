const express = require("express");
const { query } = require("express-validator");
const axios = require("axios");
const app = express();
const session = require("./session");
const { zoomApp } = require("./config.js");
const codeMin = 32;
const codeMax = 64;

// Validate the Authorization Code sent from Zoom
const validateQuery = [
  query("code")
    .isString()
    .withMessage("code must be a string")
    .isLength({ min: codeMin, max: codeMax })
    .withMessage(`code must be > ${codeMin} and < ${codeMax} chars`)
    .escape(),
  query("state")
    .isString()
    .withMessage("state must be a string")
    .custom((value, { req }) => value === req.session.state)
    .withMessage("invalid state parameter")
    .escape(),
];

async function getToken(code, verifier) {
  try {
    console.log(verifier);
    const tokenUrl = `${zoomApp.host}/oauth/token`;

    const params = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: zoomApp.redirectUrl,
      code_verifier: verifier,
    });

    const authHeader = Buffer.from(
      `${zoomApp.clientId}:${zoomApp.clientSecret}`
    ).toString("base64");

    const response = await axios.post(tokenUrl, params, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "Error fetching access token:",
      error.response?.data || error.message
    );
    throw new Error("Failed to fetch access token");
  }
}

async function getDeeplink(accessToken) {
  const tokenUrl = `${zoomApp.host}/zoomapp/deeplink`;
  try {
    const response = await axios.post(
      tokenUrl,
      {
        action: JSON.stringify({
          url: "/",
          role_name: "Owner",
          verified: 1,
          role_id: 0,
        }),
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching deeplink:",
      error.response?.data || error.message
    );
    throw new Error("Failed to fetch deeplink");
  }
}

app.get("/oauth", session, validateQuery, async (req, res, next) => {
  req.session.state = null;
  try {
    const code = req.query.code;
    const verifier = req.session.verifier;
    req.session.verifier = null;
    console.log(code, verifier);

    const { access_token: accessToken } = await getToken(code, verifier);
    console.log("Access Token:", accessToken);

    // const deeplink = await getDeeplink(accessToken);

    res.json({
      message: "Access Token returned successfully",
      accessToken: accessToken,
    });
  } catch (e) {
    next(e);
  }
});

app.listen(8080, () => {
  console.log("Server is running on http://localhost:8080");
});
