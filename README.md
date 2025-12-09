# 🏥 Advanced Lab Report System

A comprehensive laboratory test report generation system with beautiful PDF output, image preview, automatic reference range highlighting, QR codes, and professional formatting.

## ✨ Features

- ✅ **Node.js API** → Generate Advanced PDF Reports
- ✅ **React.js UI** → Beautiful Form with Image Upload Preview
- ✅ **Automatic Reference Range Highlight** → Low/High/Normal status with color coding
- ✅ **Hospital Logo** → Customizable hospital logo in PDF
- ✅ **Patient Photo** → Upload and display patient photo in report
- ✅ **QR Code** → Report verification QR code
- ✅ **Doctor Signature** → Optional doctor signature image
- ✅ **Multiple Test Table** → Dynamic test rows with auto-calculation
- ✅ **Beautiful PDF Layout** → Professional, well-formatted PDF output

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd Report
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm start
   ```
   The server will run on `http://localhost:5000`

2. **Start the Frontend (in a new terminal):**
   ```bash
   cd frontend
   npm start
   ```
   The React app will open in your browser at `http://localhost:3000`

## 📁 Project Structure

```
Report/
├── backend/
│   ├── server.js              # Express server with PDF generation
│   ├── package.json
│   ├── uploads/               # Temporary image uploads (auto-created)
│   ├── reports/               # Generated PDF reports (auto-created)
│   ├── hospital_logo.png     # Optional: Add your hospital logo here
│   └── doctor_sign.png        # Optional: Add doctor signature here
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   ├── index.css
│   │   └── components/
│   │       ├── AdvancedReport.js
│   │       └── AdvancedReport.css
│   └── package.json
│
└── README.md
```

## 🎨 Customization

### Adding Hospital Logo

1. Place your hospital logo image in `backend/hospital_logo.png`
2. Recommended size: 200x200px or similar square aspect ratio
3. Supported formats: PNG, JPG

### Adding Doctor Signature

1. Place your doctor signature image in `backend/doctor_sign.png`
2. Recommended size: 240x120px (width x height)
3. Supported formats: PNG, JPG

## 📝 Usage

1. **Fill Patient Information:**
   - Enter patient name, age, gender, mobile number
   - Enter doctor name and sample date

2. **Upload Patient Photo (Optional):**
   - Click "Choose Image" to upload patient photo
   - Preview will appear immediately
   - Maximum file size: 5MB

3. **Add Test Results:**
   - Fill in test name, result value, low range, and high range
   - Status will automatically update (Normal/LOW/HIGH) with color coding
   - Click "+ Add Test" to add more tests
   - Click "✕" to remove a test row

4. **Generate PDF:**
   - Click "Generate Advanced PDF" button
   - PDF will be generated and opened in a new tab
   - PDF includes all patient info, tests, QR code, and signature

## 🔧 API Endpoints

### POST `/generate-advanced-report`

Generates a PDF report from form data and patient image.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body:
  - `patientImage`: Image file (optional)
  - `data`: JSON string containing form data

**Response:**
```json
{
  "success": true,
  "url": "http://localhost:5000/reports/Advanced_Report_1234567890.pdf",
  "fileName": "Advanced_Report_1234567890.pdf"
}
```

### GET `/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Lab Report API is running"
}
```

## 🎯 Features Explained

### Automatic Reference Range Highlighting

The system automatically calculates test status based on result values:
- **Normal** (Green): Result is within reference range
- **LOW** (Yellow/Orange): Result is below low range
- **HIGH** (Red): Result is above high range

### QR Code Generation

Each report includes a QR code containing:
- Report ID
- Patient name
- Sample date
- Verification timestamp

### PDF Features

- Professional header with hospital logo
- Patient photo display
- Formatted patient information
- Color-coded test results table
- QR code for verification
- Doctor signature section
- Footer with generation timestamp

## 🛠️ Technologies Used

### Backend
- **Express.js** - Web framework
- **PDFKit** - PDF generation
- **QRCode** - QR code generation
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### Frontend
- **React.js** - UI framework
- **Axios** - HTTP client
- **CSS3** - Styling with modern design

## 📦 Dependencies

### Backend
```json
{
  "express": "^4.18.2",
  "pdfkit": "^0.13.0",
  "qrcode": "^1.5.3",
  "multer": "^1.4.5-lts.1",
  "cors": "^2.8.5"
}
```

### Frontend
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-scripts": "5.0.1",
  "axios": "^1.6.0"
}
```

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 is already in use, set a different port:
```bash
PORT=3001 node server.js
```

### Image Upload Issues
- Ensure image file size is less than 5MB
- Supported formats: JPG, PNG, GIF
- Check that `uploads/` directory has write permissions

### PDF Generation Errors
- Ensure `reports/` directory has write permissions
- Check console for specific error messages
- Verify all form fields are properly filled

## 📄 License

This project is open source and available for use.

## 🤝 Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## 📧 Support

For issues or questions, please check the console logs for detailed error messages.

---

**Built with ❤️ for healthcare professionals**


