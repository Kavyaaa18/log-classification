import React, { useState } from "react";
import axios from "axios";

function UploadLogs() {
  const [file, setFile] = useState(null);
  const [logMessage, setLogMessage] = useState("");
  const [responseMsg, setResponseMsg] = useState("");

  const API_BASE = "https://9wktlgd0pf.execute-api.eu-north-1.amazonaws.com/dev";

  // ==============================
  // FILE SELECT
  // ==============================
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // ==============================
  // FILE UPLOAD (optional)
  // ==============================
  const handleUpload = async () => {
    if (!file) {
      setResponseMsg("Please select a file");
      return;
    }

    try {
      const reader = new FileReader();

      reader.onload = async () => {
        const base64Data = reader.result.split(",")[1];

        await axios.post(`${API_BASE}/logs`, {
          file: base64Data,
          fileName: file.name,
        });

        setResponseMsg("Upload successful ✅");
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setResponseMsg("Upload failed ❌");
    }
  };

  // ==============================
  // PREDICT (🔥 FIXED)
  // ==============================
  const handlePredict = async () => {
    if (!logMessage) {
      setResponseMsg("Please enter a log message");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/predict`, {
        message: logMessage,
      });

      let data = res.data;

      // 🔥 FIX: handle API Gateway body
      if (data.body) {
        data = JSON.parse(data.body);
      }

      // 🔥 FIX: use correct key → level
      setResponseMsg(
        `Level: ${data.level} | Confidence: ${data.confidence}`
      );

    } catch (error) {
      console.error("ERROR:", error);

      if (error.response) {
        setResponseMsg(
          `Error: ${JSON.stringify(error.response.data)}`
        );
      } else {
        setResponseMsg("Prediction failed (network error) ❌");
      }
    }
  };

  // ==============================
  // UI
  // ==============================
  return (
    <div style={{ textAlign: "center", padding: "40px" }}>
      <h1>🚀 Log Classification System</h1>

      <h3>Enter Log Message</h3>

      <textarea
        rows="4"
        cols="60"
        placeholder="Enter log message..."
        value={logMessage}
        onChange={(e) => setLogMessage(e.target.value)}
      />

      <br /><br />

      <button onClick={handlePredict}>
        Predict
      </button>

      <hr style={{ margin: "30px 0" }} />

      <h3>OR Upload Log File (.txt / .csv)</h3>

      <input type="file" onChange={handleFileChange} />

      <br /><br />

      <button onClick={handleUpload}>Upload File</button>

      <p style={{ marginTop: "20px", fontWeight: "bold" }}>
        {responseMsg}
      </p>
    </div>
  );
}

export default UploadLogs;