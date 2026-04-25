import React, { useEffect, useState } from "react";

function Dashboard() {
  const [allLogs, setAllLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);

  const [selectedLevel, setSelectedLevel] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [aiSuggestion, setAiSuggestion] = useState("");

  const [alertMessage, setAlertMessage] = useState("");
  const [threshold, setThreshold] = useState(3); // default safe value

  const API_URL =
    "https://9wktlgd0pf.execute-api.eu-north-1.amazonaws.com/dev/logs";

  // ==============================
  // FETCH LOGS
  // ==============================
  useEffect(() => {
    fetchLogs();

    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();

      const parsed =
        typeof data.body === "string"
          ? JSON.parse(data.body)
          : data;

      const safe = Array.isArray(parsed) ? parsed : [];

      setAllLogs(safe);
      setFilteredLogs(safe);

    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // ==============================
  // ALERT LOGIC (WITH FIX)
  // ==============================
  useEffect(() => {
    if (allLogs.length === 0) return;

    const criticalLogs = allLogs.filter(
      log => log.level === "CRITICAL"
    );

    const errorCount = allLogs.filter(
      log => log.level === "ERROR" || log.level === "CRITICAL"
    ).length;

    // Reset message first
    let message = "";

    if (criticalLogs.length > 0) {
      message = `⚠ ${criticalLogs.length} CRITICAL logs detected!`;
    }

    if (errorCount >= threshold && threshold > 0) {
      message = `🚨 High error rate! (${errorCount} logs exceed threshold ${threshold})`;
    }

    setAlertMessage(message);

    // Browser notification
    if (
      Notification.permission === "granted" &&
      (criticalLogs.length > 0 || errorCount >= threshold)
    ) {
      new Notification("Log Alert 🚨", {
        body: `Critical: ${criticalLogs.length}, Errors: ${errorCount}`,
      });
    }

  }, [allLogs, threshold]);

  // ==============================
  // FILTER FUNCTION
  // ==============================
  const applyFilters = () => {
    let filtered = [...allLogs];

    if (selectedLevel !== "ALL") {
      filtered = filtered.filter(log => log.level === selectedLevel);
    }

    if (startDate) {
      filtered = filtered.filter(
        log => new Date(log.timestamp) >= new Date(startDate)
      );
    }

    if (endDate) {
      filtered = filtered.filter(
        log => new Date(log.timestamp) <= new Date(endDate)
      );
    }

    setFilteredLogs(filtered);
  };

  // ==============================
  // AI SUGGESTION
  // ==============================
  const generateSuggestion = () => {
    if (allLogs.length === 0) return;

    const levelCount = {};

    allLogs.forEach(log => {
      levelCount[log.level] = (levelCount[log.level] || 0) + 1;
    });

    const mostFrequent = Object.keys(levelCount).reduce((a, b) =>
      levelCount[a] > levelCount[b] ? a : b
    );

    setAiSuggestion(
      `Most logs are ${mostFrequent}. Try filtering by ${mostFrequent}.`
    );
  };

  // ==============================
  // EXPORT CSV
  // ==============================
  const exportToCSV = () => {
    if (filteredLogs.length === 0) {
      alert("No logs to export");
      return;
    }

    const headers = ["ID", "Message", "Level", "Confidence", "Timestamp"];

    const rows = filteredLogs.map(log => [
      log.logId,
      log.message,
      log.level,
      log.confidence,
      log.timestamp
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map(e => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "logs.csv";
    link.click();
  };

  // ==============================
  // EXPORT JSON
  // ==============================
  const exportToJSON = () => {
    if (filteredLogs.length === 0) {
      alert("No logs to export");
      return;
    }

    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(filteredLogs, null, 2));

    const link = document.createElement("a");
    link.href = dataStr;
    link.download = "logs.json";
    link.click();
  };

  // ==============================
  // COLOR
  // ==============================
  const getColor = (level) => {
    switch (level) {
      case "ERROR": return "red";
      case "WARN": return "orange";
      case "INFO": return "green";
      case "CRITICAL": return "darkred";
      default: return "gray";
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📊 Log Dashboard</h2>

      {/* ALERT */}
      <div>
        <h3>⚠ Alerts</h3>

        <label>Threshold: </label>
        <input
          type="number"
          min="1"
          value={threshold}
          onChange={(e) => {
            const value = Number(e.target.value);
            if (value > 0) setThreshold(value);
          }}
        />

        {alertMessage && (
          <div style={{ color: "red", marginTop: "10px" }}>
            {alertMessage}
          </div>
        )}
      </div>

      {/* FILTER */}
      <div>
        <h3>Filters</h3>

        <select onChange={(e) => setSelectedLevel(e.target.value)}>
          <option value="ALL">ALL</option>
          <option value="ERROR">ERROR</option>
          <option value="WARN">WARN</option>
          <option value="INFO">INFO</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        <input type="date" onChange={(e) => setStartDate(e.target.value)} />
        <input type="date" onChange={(e) => setEndDate(e.target.value)} />

        <button onClick={applyFilters}>Apply Filters</button>
        <button onClick={generateSuggestion}>🤖 Suggest</button>

        <p>{aiSuggestion}</p>
      </div>

      {/* EXPORT */}
      <div style={{ marginTop: "20px" }}>
        <h3>Export</h3>
        <button onClick={exportToCSV}>⬇ CSV</button>
        <button onClick={exportToJSON}>⬇ JSON</button>
      </div>

      {/* TABLE */}
      {filteredLogs.length === 0 ? (
        <p>No logs found</p>
      ) : (
        <table border="1" cellPadding="10" style={{ marginTop: "20px" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Message</th>
              <th>Level</th>
              <th>Confidence</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map(log => (
              <tr key={log.logId}>
                <td>{log.logId}</td>
                <td>{log.message}</td>
                <td style={{ color: getColor(log.level), fontWeight: "bold" }}>
                  ● {log.level}
                </td>
                <td>{Number(log.confidence).toFixed(2)}</td>
                <td>{log.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Dashboard;