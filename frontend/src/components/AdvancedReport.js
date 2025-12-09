import React, { useState } from "react";
import axios from "axios";
import ReportDesigner from "./ReportDesigner";
import "./AdvancedReport.css";

export default function AdvancedReport() {
  const [showDesigner, setShowDesigner] = useState(false);
  const [designData, setDesignData] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [patientImg, setPatientImg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    mobile: "",
    doctor: "",
    sampleDate: new Date().toISOString().split('T')[0],
    tests: [
      { name: "Hemoglobin", result: "", low: "13", high: "17" },
    ]
  });

  const addTest = () => {
    setForm({
      ...form,
      tests: [...form.tests, { name: "", result: "", low: "", high: "" }]
    });
  };

  const removeTest = (index) => {
    if (form.tests.length > 1) {
      const updated = form.tests.filter((_, i) => i !== index);
      setForm({ ...form, tests: updated });
    }
  };

  const updateTest = (i, field, value) => {
    const updated = [...form.tests];
    updated[i][field] = value;
    setForm({ ...form, tests: updated });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: "error", text: "Image size should be less than 5MB" });
        return;
      }
      setPatientImg(file);
      setImagePreview(URL.createObjectURL(file));
      setMessage(null);
    }
  };

  const getStatusColor = (test) => {
    if (!test.result || !test.low || !test.high) return "#6c757d";
    const result = parseFloat(test.result);
    const low = parseFloat(test.low);
    const high = parseFloat(test.high);
    
    if (isNaN(result) || isNaN(low) || isNaN(high)) return "#6c757d";
    
    if (result < low) return "#ffc107";
    if (result > high) return "#dc3545";
    return "#28a745";
  };

  const getStatusText = (test) => {
    if (!test.result || !test.low || !test.high) return "N/A";
    const result = parseFloat(test.result);
    const low = parseFloat(test.low);
    const high = parseFloat(test.high);
    
    if (isNaN(result) || isNaN(low) || isNaN(high)) return "N/A";
    
    if (result < low) return "LOW";
    if (result > high) return "HIGH";
    return "Normal";
  };

  const submit = async () => {
    // Validation
    if (!form.name.trim()) {
      setMessage({ type: "error", text: "Please enter patient name" });
      return;
    }

    if (form.tests.some(t => !t.name.trim())) {
      setMessage({ type: "error", text: "Please fill all test names" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const fd = new FormData();
      if (patientImg) {
        fd.append("patientImage", patientImg);
      }
      // Include design data (with paper size) if available
      const dataToSend = {
        ...form,
        designData: designData || null
      };
      fd.append("data", JSON.stringify(dataToSend));

      const res = await axios.post(
        "http://localhost:5001/generate-advanced-report",
        fd,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 30000
        }
      );

      if (res.data.success) {
        setMessage({ type: "success", text: "PDF generated successfully!" });
        window.open(res.data.url, "_blank");
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage({
        type: "error",
        text: error.response?.data?.error || "Failed to generate PDF. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  // Show designer if in design mode
  if (showDesigner) {
    return (
      <ReportDesigner
        onSave={(design) => {
          setDesignData(design);
          setShowDesigner(false);
          setMessage({ type: "success", text: "Design saved successfully!" });
        }}
        onBack={() => setShowDesigner(false)}
      />
    );
  }

  return (
    <div className="report-container">
      <div className="report-card">
        <div className="report-header-actions">
          <h1 className="report-title">🏥 Advanced Lab Report System</h1>
          <button
            className="design-report-btn"
            onClick={() => setShowDesigner(true)}
            title="Open Report Designer"
          >
            📐 Design Report
          </button>
        </div>
        <p className="report-subtitle">Generate professional laboratory test reports with PDF export</p>

        {designData && (
          <div className="design-saved-indicator">
            ✅ Custom design loaded: {designData.paperSize?.name || 'A4'} paper size
          </div>
        )}

        {message && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="form-section">
          <h2 className="section-title">Patient Information</h2>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Patient Name *</label>
              <input
                type="text"
                placeholder="Enter patient name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input
                type="text"
                placeholder="Enter age"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Mobile</label>
              <input
                type="text"
                placeholder="Enter mobile number"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Doctor Name</label>
              <input
                type="text"
                placeholder="Enter doctor name"
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Sample Date</label>
              <input
                type="date"
                value={form.sampleDate}
                onChange={(e) => setForm({ ...form, sampleDate: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Patient Photo</h2>
          <div className="image-upload-section">
            <label className="file-upload-label">
              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                style={{ display: "none" }}
              />
              <span className="file-upload-button">📷 Choose Image</span>
            </label>

            {imagePreview && (
              <div className="image-preview-container">
                <img
                  src={imagePreview}
                  alt="Patient preview"
                  className="image-preview"
                />
                <button
                  className="remove-image-btn"
                  onClick={() => {
                    setImagePreview(null);
                    setPatientImg(null);
                  }}
                >
                  ✕ Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <h2 className="section-title">Test Results</h2>
            <button className="add-test-btn" onClick={addTest}>
              + Add Test
            </button>
          </div>

          <div className="tests-container">
            {form.tests.map((test, i) => (
              <div key={i} className="test-row">
                <div className="test-input-group">
                  <label>Test Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Hemoglobin"
                    value={test.name}
                    onChange={(e) => updateTest(i, "name", e.target.value)}
                  />
                </div>

                <div className="test-input-group">
                  <label>Result</label>
                  <input
                    type="text"
                    placeholder="Enter result value"
                    value={test.result}
                    onChange={(e) => updateTest(i, "result", e.target.value)}
                  />
                </div>

                <div className="test-input-group">
                  <label>Low Range</label>
                  <input
                    type="text"
                    placeholder="Min value"
                    value={test.low}
                    onChange={(e) => updateTest(i, "low", e.target.value)}
                  />
                </div>

                <div className="test-input-group">
                  <label>High Range</label>
                  <input
                    type="text"
                    placeholder="Max value"
                    value={test.high}
                    onChange={(e) => updateTest(i, "high", e.target.value)}
                  />
                </div>

                <div className="test-status">
                  <label>Status</label>
                  <div
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(test) }}
                  >
                    {getStatusText(test)}
                  </div>
                </div>

                {form.tests.length > 1 && (
                  <button
                    className="remove-test-btn"
                    onClick={() => removeTest(i)}
                    title="Remove test"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="submit-section">
          <button
            className="generate-btn"
            onClick={submit}
            disabled={loading}
          >
            {loading ? "⏳ Generating PDF..." : "📄 Generate Advanced PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}

