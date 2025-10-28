var admin = require("firebase-admin");
require("dotenv").config();

var serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://android-two-app-effi-gever-default-rtdb.firebaseio.com"
});


module.exports = admin;