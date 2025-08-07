const express = require("express");
const fs = require("fs");
const { exec } = require("child_process");
const path = require("path");
const { v4: uuid } = require("uuid");

const app = express();
app.use(express.json()); // to parse JSON body

// ---- POST /submit-code route ----
app.post("/submit-code", (req, res) => {
  const { language, code } = req.body;

  if (language !== "python") {
    return res.status(400).json({ error: "Only Python supported for now." });
  }

  // Create a unique folder to store this code
  const jobId = uuid();
  const tempDir = path.join(__dirname, "temp", jobId);
  fs.mkdirSync(tempDir, { recursive: true });

  // Save the code to a file
  const filePath = path.join(tempDir, "script.py");
  fs.writeFileSync(filePath, code);

  // Run Docker
  const dockerCommand = `docker run --rm -v "${tempDir}:/code" python:3.9 python /code/script.py`;

  exec(dockerCommand, (error, stdout, stderr) => {
    if (error) {
      return res.json({ output: stderr || error.message });
    }
    res.json({ output: stdout });
  });
});

// Start server
app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});
