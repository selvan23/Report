const express = require("express");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Ensure directories exist
if (!fs.existsSync("./uploads")) fs.mkdirSync("./uploads", { recursive: true });
if (!fs.existsSync("./reports")) fs.mkdirSync("./reports", { recursive: true });

// Upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Paper size mapping
const PAPER_SIZES = {
  A4: 'A4',
  A3: 'A3',
  A5: 'A5',
  Letter: 'LETTER',
  Legal: 'LEGAL',
  Custom: 'A4' // Default to A4 for custom
};

app.post("/generate-advanced-report", upload.single("patientImage"), async (req, res) => {
  try {
    const data = JSON.parse(req.body.data);
    const imagePath = req.file?.path;
    const designData = data.designData || {};
    const paperSizeData = designData.paperSize || { name: 'A4' };

    const fileName = `Advanced_Report_${Date.now()}.pdf`;
    const filePath = path.join("./reports", fileName);

    // Determine PDF paper size
    let pdfSize = PAPER_SIZES[paperSizeData.name] || 'A4';
    
    // For custom sizes, use dimensions
    const pdfOptions = {
      margin: 40
    };

    if (paperSizeData.name === 'Custom' && paperSizeData.width && paperSizeData.height) {
      // Convert pixels to points (1 point = 1/72 inch, assuming 96 DPI: 1 pixel = 0.75 points)
      pdfOptions.size = [paperSizeData.width * 0.75, paperSizeData.height * 0.75];
    } else {
      pdfOptions.size = pdfSize;
    }

    const doc = new PDFDocument(pdfOptions);
    
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Hospital Logo (optional)
    const logoPath = path.join(__dirname, "hospital_logo.png");
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 450, 20, { width: 100, height: 100 });
    }

    // Title Section
    doc.fontSize(22)
       .font("Helvetica-Bold")
       .fillColor("#1a1a1a")
       .text("LABORATORY TEST REPORT", { align: "center" })
       .moveDown(1);

    // Patient Photo Section
    let photoY = 100;
    if (imagePath && fs.existsSync(imagePath)) {
      try {
        doc.image(imagePath, 40, photoY, { 
          width: 80, 
          height: 80,
          fit: [80, 80]
        });
      } catch (err) {
        console.log("Error loading patient image:", err.message);
      }
    }

    // Patient Details Section
    doc.fontSize(12)
       .font("Helvetica")
       .fillColor("#333333")
       .text(`Patient Name : ${data.name || "N/A"}`, 40, photoY);
    
    doc.text(`Age/Gender   : ${data.age || "N/A"} / ${data.gender || "N/A"}`, 40);
    doc.text(`Mobile       : ${data.mobile || "N/A"}`, 40);
    doc.text(`Doctor       : ${data.doctor || "N/A"}`, 40);
    doc.text(`Sample Date  : ${data.sampleDate || "N/A"}`, 40);
    doc.moveDown(1.5);

    // Table Header
    const tableTop = doc.y;
    doc.fontSize(14)
       .font("Helvetica-Bold")
       .fillColor("#1a1a1a")
       .text("Test Results", { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(11)
       .font("Helvetica-Bold")
       .fillColor("#555555");
    
    doc.text("Test Name", 40, doc.y);
    doc.text("Result", 200, doc.y);
    doc.text("Reference Range", 300, doc.y);
    doc.text("Status", 450, doc.y);
    
    doc.moveDown(0.3);
    doc.moveTo(40, doc.y)
       .lineTo(550, doc.y)
       .lineWidth(1)
       .strokeColor("#cccccc")
       .stroke();
    
    doc.moveDown(0.3);

    // Table Rows with Auto Reference Range Highlighting
    data.tests.forEach((t, index) => {
      const rowY = doc.y;
      let status = "Normal";
      let statusColor = "#28a745"; // Green for normal
      
      if (t.result && t.low && t.high) {
        const result = parseFloat(t.result);
        const low = parseFloat(t.low);
        const high = parseFloat(t.high);
        
        if (!isNaN(result) && !isNaN(low) && !isNaN(high)) {
          if (result < low) {
            status = "LOW";
            statusColor = "#ffc107"; // Yellow/Orange for low
          } else if (result > high) {
            status = "HIGH";
            statusColor = "#dc3545"; // Red for high
          }
        }
      }

      // Test Name
      doc.font("Helvetica")
         .fontSize(10)
         .fillColor("#333333")
         .text(t.name || "N/A", 40, rowY);
      
      // Result
      doc.text(t.result || "N/A", 200, rowY);
      
      // Reference Range
      doc.text(`${t.low || "N/A"} - ${t.high || "N/A"}`, 300, rowY);
      
      // Status with color
      doc.fillColor(statusColor)
         .font("Helvetica-Bold")
         .text(status, 450, rowY)
         .fillColor("#333333");
      
      doc.moveDown(0.5);
      
      // Row separator
      if (index < data.tests.length - 1) {
        doc.moveTo(40, doc.y)
           .lineTo(550, doc.y)
           .lineWidth(0.5)
           .strokeColor("#e0e0e0")
           .stroke();
        doc.moveDown(0.3);
      }
    });

    doc.moveDown(1.5);

    // QR Code Section
    try {
      const qrData = `Report ID: ${fileName}\nPatient: ${data.name}\nDate: ${data.sampleDate}\nVerified: ${new Date().toISOString()}`;
      const qr = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'H',
        width: 200
      });
      const qrImage = qr.replace(/^data:image\/png;base64,/, "");
      
      doc.font("Helvetica")
         .fontSize(10)
         .fillColor("#333333")
         .text("Scan For Verification:", 40, doc.y);
      
      doc.image(Buffer.from(qrImage, "base64"), 40, doc.y + 5, { 
        width: 100, 
        height: 100 
      });
    } catch (err) {
      console.log("Error generating QR code:", err.message);
    }

    // Doctor Signature Section
    const signaturePath = path.join(__dirname, "doctor_sign.png");
    const signatureY = doc.y - 50;
    
    if (fs.existsSync(signaturePath)) {
      try {
        doc.image(signaturePath, 400, signatureY, { 
          width: 120, 
          height: 60 
        });
        doc.font("Helvetica")
           .fontSize(10)
           .fillColor("#333333")
           .text("Authorized Sign", 400, signatureY + 70);
      } catch (err) {
        console.log("Error loading signature:", err.message);
      }
    } else {
      // Placeholder for signature
      doc.font("Helvetica")
         .fontSize(10)
         .fillColor("#666666")
         .text("Authorized Sign", 400, signatureY + 30);
    }

    // Footer
    doc.fontSize(8)
       .fillColor("#999999")
       .text(
         `Generated on ${new Date().toLocaleString()} | This is a computer-generated report.`,
         40,
         750,
         { align: "center", width: 520 }
       );

    doc.end();

    stream.on("finish", () => {
      // Clean up uploaded image after PDF generation
      if (imagePath && fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
      
      res.json({
        success: true,
        url: `http://localhost:5000/reports/${fileName}`,
        fileName: fileName
      });
    });

    stream.on("error", (err) => {
      console.error("Stream error:", err);
      res.status(500).json({ success: false, error: "Failed to generate PDF" });
    });

  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Failed to generate report" 
    });
  }
});

// Serve static files
app.use("/reports", express.static("reports"));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Lab Report API is running" });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, (err) => {
  if (err) {
    console.error(`❌ Error starting server:`, err);
    if (err.code === 'EADDRINUSE') {
      console.log(`💡 Port ${PORT} is in use. Try: PORT=5002 npm start`);
    }
    process.exit(1);
  }
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📄 Reports will be saved in ./reports/`);
  console.log(`📸 Uploads will be saved in ./uploads/`);
});

