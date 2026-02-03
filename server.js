const express = require('express');
const bodyParser = require('body-parser');
const fetch = require('node-fetch'); // install this with npm
const app = express();
const PORT = 3000;

// 🔐 Replace with your Wolfram Alpha AppID
const APP_ID = 'R47U39-2VX8W8GR8H';

app.use(express.static(__dirname));
app.use(bodyParser.json());

app.post('/solve', async (req, res) => {
  const query = req.body.question;
  const url = `http://api.wolframalpha.com/v1/result?i=${encodeURIComponent(query)}&appid=${APP_ID}`;

  try {
    const response = await fetch(url);
    const answer = await response.text();
    res.json({ answer });
  } catch (error) {
    console.error(error);
    res.json({ answer: "Error fetching answer. Try again!" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
