# MaskPro — Data Masking Tool

## Setup

1. Install system dependency (Tesseract OCR):
   - **Ubuntu/Debian**: `sudo apt install tesseract-ocr`
   - **macOS**: `brew install tesseract`
   - **Windows**: Download installer from https://github.com/UB-Mannheim/tesseract/wiki

2. Install Python dependencies:
```
pip install -r requirements.txt
```

3. Run the app:
```
python app.py
```

4. Open browser: http://127.0.0.1:5000

## Demo Credentials
- Email: `admin@maskpro.com` | Password: `password123`
- Email: `demo@maskpro.com`  | Password: `demo1234`

## What Gets Masked
| Type          | Pattern Example       | Masked Output       |
|---------------|-----------------------|---------------------|
| Aadhaar       | 1234 5678 9012        | XXXX XXXX 9012      |
| PAN           | ABCDE1234F            | XXXXX1234X          |
| Phone         | 9876543210            | XXXXXXXX10          |
| Email         | john@example.com      | j****@example.com   |
| Name          | Sufiya Aziz           | SXXXXX AXXX         |