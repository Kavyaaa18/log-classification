import React from "react";
import LogUpload from "./LogUpload";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>🚀 Log Classification App</h1>

      {/* Upload Section */}
      <LogUpload />

      <hr />

      {/* Dashboard Section */}
      <Dashboard />
    </div>
  );
}

export default App;