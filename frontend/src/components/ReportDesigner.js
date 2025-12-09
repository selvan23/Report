import React, { useState, useRef } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import "./ReportDesigner.css";

// Draggable Field Component
const DraggableField = ({ field, type }) => {
  const [{ isDragging }, drag] = useDrag({
    type: "field",
    item: { field, type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`draggable-field ${isDragging ? "dragging" : ""}`}
    >
      <span className="field-icon">📋</span>
      {field}
    </div>
  );
};

// Droppable Canvas Component
const DesignCanvas = ({ elements, onDrop, onSelect, selectedId, onUpdateElement, paperSize, zoomLevel = 0.7 }) => {
  const canvasRef = useRef(null);
  const paperSizeRef = React.useRef(paperSize);
  const zoomLevelRef = React.useRef(zoomLevel);
  
  React.useEffect(() => {
    paperSizeRef.current = paperSize;
  }, [paperSize]);
  
  React.useEffect(() => {
    zoomLevelRef.current = zoomLevel;
  }, [zoomLevel]);

  const [, drop] = useDrop({
    accept: "field",
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      const canvasRect = canvasRef.current.getBoundingClientRect();
      // Account for zoom and scroll position
      const x = (offset.x - canvasRect.left) / zoomLevel;
      const y = (offset.y - canvasRect.top) / zoomLevel;
      onDrop(item, x, y);
    },
  });

  const handleElementClick = (e, id) => {
    e.stopPropagation();
    onSelect(id);
  };

  const handleElementDrag = (e, id) => {
    if (e.button !== 0) return; // Only left mouse button
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const element = elements.find((el) => el.id === id);
    if (!element) return;
    const startLeft = element.x;
    const startTop = element.y;

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      // Account for zoom level in drag calculation
      const zoom = zoomLevelRef.current || 0.7;
      const adjustedDeltaX = deltaX / zoom;
      const adjustedDeltaY = deltaY / zoom;
      
      const currentPaperSize = paperSizeRef.current || { width: 794, height: 1123 };
      const paperWidth = currentPaperSize.width || 794;
      const paperHeight = currentPaperSize.height || 1123;
      const newX = Math.max(0, Math.min(startLeft + adjustedDeltaX, paperWidth - (element.width || 100)));
      const newY = Math.max(0, Math.min(startTop + adjustedDeltaY, paperHeight - (element.height || 30)));
      
      onUpdateElement(id, { x: newX, y: newY });
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const paperWidth = paperSize?.width || 794;
  const paperHeight = paperSize?.height || 1123;
  
  // Section boundaries for A4 (can be adjusted for other sizes)
  const headerHeight = 180;
  const footerHeight = 120;
  const bodyStart = headerHeight;
  const bodyHeight = paperHeight - headerHeight - footerHeight;
  const footerStart = paperHeight - footerHeight;

  return (
    <div
      ref={(node) => {
        canvasRef.current = node;
        drop(node);
      }}
      className="design-canvas"
      style={{
        width: `${paperWidth}px`,
        minHeight: `${paperHeight}px`,
        maxWidth: `${paperWidth}px`,
        transform: `scale(${zoomLevel})`,
        transformOrigin: 'top left',
      }}
      data-paper-size={`Paper Size: ${paperSize?.name || 'A4'} (${paperWidth} × ${paperHeight} px)`}
      onClick={() => onSelect(null)}
    >
      {/* Section Borders - with pointer-events: none to allow dragging */}
      {/* Header Section Border */}
      <div 
        className="section-border header-border"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: `${headerHeight}px`,
          border: '3px solid #28a745',
          borderBottom: '2px dashed #28a745',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <div className="section-label" style={{ top: 5, left: 5, background: '#28a745', color: 'white', pointerEvents: 'none' }}>
          HEADER SECTION
        </div>
      </div>
      
      {/* Body Section Border */}
      <div 
        className="section-border body-border"
        style={{
          position: 'absolute',
          top: `${bodyStart}px`,
          left: 0,
          right: 0,
          height: `${bodyHeight}px`,
          border: '3px solid #667eea',
          borderTop: '2px dashed #667eea',
          borderBottom: '2px dashed #667eea',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <div className="section-label" style={{ top: 5, left: 5, background: '#667eea', color: 'white', pointerEvents: 'none' }}>
          BODY SECTION
        </div>
      </div>
      
      {/* Footer Section Border */}
      <div 
        className="section-border footer-border"
        style={{
          position: 'absolute',
          top: `${footerStart}px`,
          left: 0,
          right: 0,
          height: `${footerHeight}px`,
          border: '3px solid #dc3545',
          borderTop: '2px dashed #dc3545',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <div className="section-label" style={{ top: 5, left: 5, background: '#dc3545', color: 'white', pointerEvents: 'none' }}>
          FOOTER SECTION
        </div>
      </div>
      {elements.map((element) => (
        <div
          key={element.id}
          className={`canvas-element ${element.isTable ? "canvas-table" : ""} ${selectedId === element.id ? "selected" : ""}`}
          style={{
            left: `${element.x}px`,
            top: `${element.y}px`,
            width: `${element.width || 150}px`,
            height: element.height ? `${element.height}px` : "auto",
            zIndex: 10,
            position: 'absolute',
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleElementClick(e, element.id);
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            handleElementDrag(e, element.id, zoomLevel);
          }}
        >
          {element.isTable ? (
            <div className="table-preview">
              <div className="table-header-row">
                <div className="table-cell">Sl. No.</div>
                <div className="table-cell">Test Name</div>
                <div className="table-cell">Result</div>
                <div className="table-cell">Reference Range</div>
                <div className="table-cell">Status</div>
              </div>
              <div className="table-data-row">
                <div className="table-cell">1</div>
                <div className="table-cell">Sample Test</div>
                <div className="table-cell">100</div>
                <div className="table-cell">50-150</div>
                <div className="table-cell">Normal</div>
              </div>
            </div>
          ) : (
            <>
              <div className="element-label">{element.label}</div>
              <div className="element-field">{element.field}</div>
            </>
          )}
          {selectedId === element.id && (
            <div className="element-resize-handle" />
          )}
        </div>
      ))}
      {elements.length === 0 && (
        <div className="empty-canvas-hint">
          Drag fields from the left panel to design your report layout
        </div>
      )}
    </div>
  );
};

// Field Explorer Component
const FieldExplorer = ({ fields, onFieldDrag }) => {
  const [expandedCategories, setExpandedCategories] = useState({
    header: true,
    patient: true,
    invoice: true,
    test: true,
    footer: false,
  });

  const toggleCategory = (category) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const fieldCategories = {
    header: [
      "Hospital Logo",
      "Hospital Name",
      "Hospital Address",
      "Phone Number",
      "Email",
      "VAT Number",
      "Report Title",
    ],
    patient: [
      "HIS No.",
      "Patient Name",
      "Age/Gender",
      "Mobile No.",
      "Address",
      "Hospital No.",
      "IP No.",
      "Referred By",
    ],
    invoice: [
      "Invoice No.",
      "SID No.",
      "Invoice Date",
      "BS Date",
      "Sample Date",
    ],
    test: [
      "Test Name",
      "Result",
      "Reference Range",
      "Status",
      "Test Date",
      "Test Grid (Table)",
    ],
    footer: [
      "Total Amount",
      "Paid Amount",
      "Amount in Words",
      "QR Code",
      "Doctor Signature",
      "Authorized Sign",
      "Footer Text",
    ],
  };

  return (
    <div className="field-explorer">
      <h3>Field Explorer</h3>
      <div className="field-categories">
        {Object.entries(fieldCategories).map(([category, categoryFields]) => (
          <div key={category} className="field-category">
            <div
              className="category-header"
              onClick={() => toggleCategory(category)}
            >
              <span className="expand-icon">
                {expandedCategories[category] ? "▼" : "▶"}
              </span>
              <span className="category-name">
                {category === "header"
                  ? "Header Fields"
                  : category === "patient"
                  ? "Patient Fields"
                  : category === "invoice"
                  ? "Invoice Fields"
                  : category === "test"
                  ? "Test Fields"
                  : "Footer Fields"}
              </span>
            </div>
            {expandedCategories[category] && (
              <div className="category-fields">
                {categoryFields.map((field) => (
                  <DraggableField key={field} field={field} type={category} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Template Loader Function - A4 optimized positions
const loadInvoiceTemplate = (setElements, setNextId) => {
  // A4 dimensions: 794 x 1123 pixels (at 96 DPI)
  const margin = 40;
  const headerHeight = 180;
  const footerHeight = 120;
  const bodyStart = headerHeight;
  const bodyHeight = 1123 - headerHeight - footerHeight;
  
  const templateElements = [
    // Header Section (0 to 180px)
    { id: "header-logo", field: "Hospital Logo", label: "Hospital Logo", x: margin, y: 20, width: 100, height: 100, type: "header", section: "header" },
    { id: "header-name", field: "Hospital Name", label: "Hospital Name", x: 160, y: 20, width: 350, type: "header", section: "header" },
    { id: "header-address", field: "Hospital Address", label: "Hospital Address", x: 160, y: 50, width: 350, type: "header", section: "header" },
    { id: "header-phone", field: "Phone Number", label: "Phone", x: 160, y: 80, width: 180, type: "header", section: "header" },
    { id: "header-email", field: "Email", label: "Email", x: 350, y: 80, width: 200, type: "header", section: "header" },
    { id: "header-vat", field: "VAT Number", label: "VAT NO", x: 560, y: 80, width: 180, type: "header", section: "header" },
    { id: "header-title", field: "Report Title", label: "LABORATORY TEST REPORT", x: margin, y: 130, width: 714, type: "header", section: "header" },
    
    // Patient Info Section - Body (Left Column)
    { id: "patient-his", field: "HIS No.", label: "HIS No.", x: margin, y: bodyStart + 20, width: 220, type: "patient", section: "body" },
    { id: "patient-name", field: "Patient Name", label: "Patient Name", x: margin, y: bodyStart + 50, width: 220, type: "patient", section: "body" },
    { id: "patient-mobile", field: "Mobile No.", label: "Mobile No.", x: margin, y: bodyStart + 80, width: 220, type: "patient", section: "body" },
    { id: "patient-address", field: "Address", label: "Address", x: margin, y: bodyStart + 110, width: 220, type: "patient", section: "body" },
    { id: "patient-referred", field: "Referred By", label: "Referred by", x: margin, y: bodyStart + 140, width: 220, type: "patient", section: "body" },
    
    // Invoice Info Section - Body (Right Column)
    { id: "invoice-no", field: "Invoice No.", label: "Inv No.", x: 300, y: bodyStart + 20, width: 220, type: "invoice", section: "body" },
    { id: "invoice-sid", field: "SID No.", label: "SID No.", x: 300, y: bodyStart + 50, width: 220, type: "invoice", section: "body" },
    { id: "invoice-date", field: "Invoice Date", label: "Inv.Date", x: 300, y: bodyStart + 80, width: 220, type: "invoice", section: "body" },
    { id: "invoice-bsdate", field: "BS Date", label: "BS Date", x: 300, y: bodyStart + 110, width: 220, type: "invoice", section: "body" },
    
    // Test Grid Section - Body
    { id: "test-grid", field: "Test Grid (Table)", label: "Test Results Table", x: margin, y: bodyStart + 200, width: 714, height: 300, type: "test", section: "body", isTable: true },
    
    // Footer Section (1003 to 1123px)
    { id: "footer-total", field: "Total Amount", label: "Total Amount", x: 564, y: 1003 + 20, width: 190, type: "footer", section: "footer" },
    { id: "footer-paid", field: "Paid Amount", label: "Paid Amount", x: 564, y: 1003 + 50, width: 190, type: "footer", section: "footer" },
    { id: "footer-words", field: "Amount in Words", label: "Amount in Words", x: margin, y: 1003 + 80, width: 714, type: "footer", section: "footer" },
    { id: "footer-signature", field: "Doctor Signature", label: "Authorized Sign", x: 564, y: 1003 + 20, width: 190, type: "footer", section: "footer" },
  ];
  
  setElements(templateElements);
  setNextId(templateElements.length + 1);
};

// Paper Size Definitions (in pixels at 96 DPI)
const PAPER_SIZES = {
  A4: { width: 794, height: 1123, name: "A4 (210 × 297 mm)" },
  A3: { width: 1123, height: 1587, name: "A3 (297 × 420 mm)" },
  Letter: { width: 816, height: 1056, name: "Letter (8.5 × 11 in)" },
  Legal: { width: 816, height: 1344, name: "Legal (8.5 × 14 in)" },
  A5: { width: 559, height: 794, name: "A5 (148 × 210 mm)" },
  Custom: { width: 794, height: 1123, name: "Custom" },
};

// Main Report Designer Component
const ReportDesigner = ({ onSave, onBack }) => {
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [nextId, setNextId] = useState(1);
  const [paperSize, setPaperSize] = useState("A4");
  const [customWidth, setCustomWidth] = useState(794);
  const [customHeight, setCustomHeight] = useState(1123);
  const [zoomLevel, setZoomLevel] = useState(0.7);

  const handleDrop = (item, x, y) => {
    const isTable = item.field === "Test Grid (Table)";
    const newElement = {
      id: `element-${nextId}`,
      field: item.field,
      label: item.field,
      x: x,
      y: y,
      width: isTable ? 520 : 150,
      height: isTable ? 200 : undefined,
      type: item.type,
      isTable: isTable,
      section: item.type,
    };
    setElements([...elements, newElement]);
    setNextId(nextId + 1);
  };

  const handleSelect = (id) => {
    setSelectedId(id);
  };

  const handleUpdateElement = (id, updates) => {
    setElements(
      elements.map((el) => (el.id === id ? { ...el, ...updates } : el))
    );
  };

  const handleDeleteElement = () => {
    if (selectedId) {
      setElements(elements.filter((el) => el.id !== selectedId));
      setSelectedId(null);
    }
  };

  const handleClearCanvas = () => {
    if (window.confirm("Are you sure you want to clear the entire canvas?")) {
      setElements([]);
      setSelectedId(null);
    }
  };

  const handlePreview = () => {
    setShowPreview(!showPreview);
  };

  const handleSave = () => {
    if (onSave) {
      const currentSize = paperSize === "Custom" 
        ? { width: customWidth, height: customHeight }
        : PAPER_SIZES[paperSize];
      onSave({
        elements,
        paperSize: {
          name: paperSize,
          ...currentSize
        }
      });
    }
    alert("Design saved! (This would integrate with your PDF generation)");
  };

  const getCurrentPaperSize = () => {
    if (paperSize === "Custom") {
      return { width: customWidth, height: customHeight, name: "Custom" };
    }
    return PAPER_SIZES[paperSize];
  };

  React.useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "Delete" && selectedId) {
        handleDeleteElement();
      }
    };
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [selectedId]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="report-designer">
        <div className="designer-header">
          <button className="back-btn" onClick={onBack}>
            ← Back to Form
          </button>
          <h2>📐 Report Designer</h2>
          <div className="paper-size-selector">
            <label>Paper Size:</label>
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value)}
              className="paper-size-select"
            >
              {Object.keys(PAPER_SIZES).map((size) => (
                <option key={size} value={size}>
                  {PAPER_SIZES[size].name}
                </option>
              ))}
            </select>
            {paperSize === "Custom" && (
              <div className="custom-size-inputs">
                <input
                  type="number"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(parseInt(e.target.value) || 794)}
                  placeholder="Width"
                  className="size-input"
                />
                <span>×</span>
                <input
                  type="number"
                  value={customHeight}
                  onChange={(e) => setCustomHeight(parseInt(e.target.value) || 1123)}
                  placeholder="Height"
                  className="size-input"
                />
                <span className="size-unit">px</span>
              </div>
            )}
          </div>
          <div className="zoom-controls">
            <label>Zoom:</label>
            <button className="zoom-btn" onClick={() => setZoomLevel(Math.max(0.3, zoomLevel - 0.1))}>−</button>
            <span className="zoom-level">{Math.round(zoomLevel * 100)}%</span>
            <button className="zoom-btn" onClick={() => setZoomLevel(Math.min(1.5, zoomLevel + 0.1))}>+</button>
            <button className="zoom-btn" onClick={() => setZoomLevel(0.7)}>Reset</button>
          </div>
          <div className="designer-actions">
            <button 
              className="action-btn template-btn" 
              onClick={() => loadInvoiceTemplate(setElements, setNextId)}
              title="Load Invoice Template"
            >
              📄 Load Template
            </button>
            <button className="action-btn" onClick={handlePreview}>
              {showPreview ? "Hide" : "Show"} Preview
            </button>
            <button className="action-btn" onClick={handleClearCanvas}>
              Clear Canvas
            </button>
            <button className="action-btn save-btn" onClick={handleSave}>
              💾 Save Design
            </button>
          </div>
        </div>

        <div className="designer-content">
          <FieldExplorer fields={[]} />
          <div className="canvas-container">
            <div className="canvas-header">
              <div className="canvas-ruler horizontal-ruler">
                {Array.from({ length: 20 }, (_, i) => (
                  <div key={i} className="ruler-mark">
                    {i}
                  </div>
                ))}
              </div>
            </div>
            <div className="canvas-wrapper">
              <div className="canvas-ruler vertical-ruler">
                {Array.from({ length: 15 }, (_, i) => (
                  <div key={i} className="ruler-mark">{i}</div>
                ))}
              </div>
              <DesignCanvas
                elements={elements}
                onDrop={handleDrop}
                onSelect={handleSelect}
                selectedId={selectedId}
                onUpdateElement={handleUpdateElement}
                paperSize={getCurrentPaperSize()}
                zoomLevel={zoomLevel}
              />
            </div>
          </div>
        </div>

        {selectedId && (
          <div className="element-properties">
            <h4>Element Properties</h4>
            <div className="property-group">
              <label>Label:</label>
              <input
                type="text"
                value={
                  elements.find((el) => el.id === selectedId)?.label || ""
                }
                onChange={(e) =>
                  handleUpdateElement(selectedId, { label: e.target.value })
                }
              />
            </div>
            <div className="property-group">
              <label>Width:</label>
              <input
                type="number"
                value={
                  elements.find((el) => el.id === selectedId)?.width || 150
                }
                onChange={(e) =>
                  handleUpdateElement(selectedId, {
                    width: parseInt(e.target.value) || 150,
                  })
                }
              />
            </div>
            <div className="property-group">
              <label>Height:</label>
              <input
                type="number"
                value={
                  elements.find((el) => el.id === selectedId)?.height || ""
                }
                placeholder="Auto"
                onChange={(e) =>
                  handleUpdateElement(selectedId, {
                    height: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
              />
              <small style={{ color: '#666', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                Leave empty for auto height
              </small>
            </div>
            <button
              className="delete-btn"
              onClick={handleDeleteElement}
            >
              🗑️ Delete Element
            </button>
          </div>
        )}

        {showPreview && (
          <div className="preview-modal">
            <div className="preview-content">
              <div className="preview-header">
                <h3>Report Preview - {getCurrentPaperSize().name}</h3>
                <button onClick={handlePreview}>✕</button>
              </div>
              <div 
                className="preview-canvas"
                style={{
                  width: '100%',
                  minHeight: `${getCurrentPaperSize().height}px`,
                  position: 'relative',
                  overflow: 'auto',
                }}
              >
                <div
                  style={{
                    width: `${getCurrentPaperSize().width}px`,
                    minHeight: `${getCurrentPaperSize().height}px`,
                    position: 'relative',
                    margin: '0 auto',
                    background: 'white',
                  }}
                >
                {/* Preview Section Borders */}
                {(() => {
                  const paperHeight = getCurrentPaperSize().height;
                  const headerHeight = 180;
                  const footerHeight = 120;
                  const bodyStart = headerHeight;
                  const footerStart = paperHeight - footerHeight;
                  
                  return (
                    <>
                      <div 
                        className="preview-section-border"
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: `${headerHeight}px`,
                          border: '2px solid #28a745',
                          borderBottom: '1px dashed #28a745',
                          opacity: 0.3,
                          pointerEvents: 'none',
                        }}
                      />
                      <div 
                        className="preview-section-border"
                        style={{
                          position: 'absolute',
                          top: `${bodyStart}px`,
                          left: 0,
                          right: 0,
                          height: `${paperHeight - headerHeight - footerHeight}px`,
                          border: '2px solid #667eea',
                          borderTop: '1px dashed #667eea',
                          borderBottom: '1px dashed #667eea',
                          opacity: 0.3,
                          pointerEvents: 'none',
                        }}
                      />
                      <div 
                        className="preview-section-border"
                        style={{
                          position: 'absolute',
                          top: `${footerStart}px`,
                          left: 0,
                          right: 0,
                          height: `${footerHeight}px`,
                          border: '2px solid #dc3545',
                          borderTop: '1px dashed #dc3545',
                          opacity: 0.3,
                          pointerEvents: 'none',
                        }}
                      />
                    </>
                  );
                })()}
                
                {elements.length === 0 ? (
                  <p>No elements to preview. Add some fields first!</p>
                ) : (
                  elements.map((element) => (
                    <div
                      key={element.id}
                      className={`preview-element ${element.isTable ? "preview-table" : ""}`}
                      style={{
                        left: `${element.x}px`,
                        top: `${element.y}px`,
                        width: `${element.width}px`,
                        height: element.height ? `${element.height}px` : "auto",
                      }}
                    >
                      {element.isTable ? (
                        <table className="preview-table-content">
                          <thead>
                            <tr>
                              <th>Sl. No.</th>
                              <th>Test Name</th>
                              <th>Result</th>
                              <th>Reference Range</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>1</td>
                              <td>Hemoglobin</td>
                              <td>15.2</td>
                              <td>13-17</td>
                              <td>Normal</td>
                            </tr>
                            <tr>
                              <td>2</td>
                              <td>Glucose</td>
                              <td>95</td>
                              <td>70-100</td>
                              <td>Normal</td>
                            </tr>
                          </tbody>
                        </table>
                      ) : (
                        <>
                          <strong>{element.label}:</strong> [Sample Data]
                        </>
                      )}
                    </div>
                  ))
                )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DndProvider>
  );
};

export default ReportDesigner;

