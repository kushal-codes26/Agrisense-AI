import React, { useState } from "react";
import "./UploadForm.css";

function UploadForm() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [crop, setCrop] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [theme, setTheme] = useState("light");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Upload image first");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);
    formData.append("crop", crop);

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/detect", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      const text = data.result || "";

      const disease = text.match(/Disease:\s*(.*)/)?.[1] || "Unknown";
      const severity = text.match(/Severity:\s*(.*)/)?.[1] || "Unknown";
      const treatment = text.match(/Treatment:\s*(.*)/)?.[1] || "No suggestion";

      setResult({ disease, severity, treatment });

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    if (!severity) return "#757575";
    const s = severity.toLowerCase();
    if (s.includes("mild")) return "#2e7d32";
    if (s.includes("moderate")) return "#e65100";
    if (s.includes("high")) return "#c62828";
    return "#757575";
  };

  const getRisk = (severity) => {
    if (!severity) return 0;
    const s = severity.toLowerCase();
    if (s.includes("mild")) return 30;
    if (s.includes("moderate")) return 60;
    if (s.includes("high")) return 90;
    return 0;
  };

  const MOCK_RESPONSES = [
    "Based on your crop image, I recommend regular monitoring and proper irrigation. Would you like specific treatment steps?",
    "For disease prevention, consider crop rotation and removing infected plant matter early. I can suggest organic options if you prefer.",
    "AgriSense AI can help analyze leaf spots, blight, and nutrient issues. Upload an image for a detailed report.",
  ];

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput("");
    setChatMessages((prev) => {
      const mockReply = MOCK_RESPONSES[prev.length % MOCK_RESPONSES.length];
      return [...prev, { role: "user", text }, { role: "assistant", text: mockReply }];
    });
  };

  return (
    <div className={`agrisense-screen dashboard-layout with-sidebar ${theme === "dark" ? "theme-dark" : ""}`}>
      <div className="dashboard-content">
      <header className="screen-header dashboard-hero">
        <div className="screen-header-inner">
          <div>
            <h1 className="screen-title">🌾 AgriSense AI</h1>
            <p className="screen-subtitle">Crop health analysis powered by AI</p>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="upload-card">
      <form onSubmit={handleSubmit} className="upload-form">
        <label className="file-label">
          <span className="file-label-text">Choose image</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
        </label>
        <input
          type="text"
          placeholder="Enter crop name"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          className="crop-input"
        />
        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? "Analyzing..." : "Analyze Crop"}
        </button>
      </form>
        </section>

      {preview && (
        <section className="preview-section">
          <h3 className="preview-heading">Image preview</h3>
          <div className="preview">
            <img src={preview} alt="Crop preview" />
          </div>
        </section>
      )}

      {result && (
        <section className="result-card dashboard-card">
          <div className="result-header">
            <h2 className="result-disease">🦠 {result.disease}</h2>
            <span
              className="badge"
              style={{ background: getSeverityColor(result.severity) }}
            >
              {result.severity}
            </span>
          </div>

          <div className="risk-bar-wrap">
            <div className="risk-bar-label">Risk level: {getRisk(result.severity)}%</div>
            <div className="risk-bar-track">
              <div
                className="risk-bar-fill"
                style={{
                  width: `${getRisk(result.severity)}%`,
                  background: getSeverityColor(result.severity),
                }}
              />
            </div>
          </div>

          <div className="result-section">
            <h3 className="result-section-title">Treatment</h3>
            <ul className="result-list">
              <li>{result.treatment}</li>
            </ul>
          </div>

          <div className="result-section">
            <h3 className="result-section-title">Preventive tips</h3>
            <ul className="result-list">
              <li>Monitor crop regularly</li>
              <li>Maintain proper irrigation</li>
              <li>Remove infected leaves early</li>
            </ul>
          </div>
        </section>
      )}

      <section className="weather-widget">
        <h3 className="weather-widget-title">Weather Insight</h3>
        <div className="weather-widget-grid">
          <div className="weather-widget-item">
            <span className="weather-widget-label">Temperature</span>
            <span className="weather-widget-value">28°C</span>
          </div>
          <div className="weather-widget-item">
            <span className="weather-widget-label">Humidity</span>
            <span className="weather-widget-value">65%</span>
          </div>
          <div className="weather-widget-item">
            <span className="weather-widget-label">Rain probability</span>
            <span className="weather-widget-value">20%</span>
          </div>
        </div>
      </section>
      </main>
      </div>

      <aside className="chat-sidebar">
        <div className="chat-sidebar-header">AI Assistant</div>
        <div className="chat-messages">
          {chatMessages.length === 0 && (
            <div className="chat-placeholder">Ask about crop health, treatments, or prevention. Responses are demo only.</div>
          )}
          {chatMessages.map((msg, i) => (
            <div key={i} className={`chat-message chat-message--${msg.role}`}>
              <span className="chat-message-text">{msg.text}</span>
            </div>
          ))}
        </div>
        <form onSubmit={handleChatSubmit} className="chat-input-wrap">
          <input
            type="text"
            placeholder="Type a message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="chat-input"
          />
          <button type="submit" className="chat-send-btn">Send</button>
        </form>
      </aside>
    </div>
  );
}

export default UploadForm;