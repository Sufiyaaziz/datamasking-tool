import os
import re
import pytesseract
from PIL import Image
from flask import Flask, render_template, request, redirect, url_for, session, flash
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.secret_key = 'datamask-secret-2024'

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

# ── For Windows: uncomment the line below ────────────────────────────────────
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

# Demo credentials
USERS = {
    "admin@maskpro.com": "password123",
    "demo@maskpro.com":  "demo1234"
}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_text(image_path):
    try:
        img  = Image.open(image_path)
        text = pytesseract.image_to_string(img, config='--psm 6')
        return text.strip() if text.strip() else "No readable text found in this image."
    except Exception as e:
        return f"OCR Error: {str(e)}"

def mask_data(text):
    masked   = text
    findings = []

    # ── Name → show only first letter of each word → R*** S***
    # Matches after labels: Name, Full Name, S/O, D/O, W/O, नाम
    def mask_name(m):
        prefix = m.group(1)
        name   = m.group(2).strip()
        parts  = name.split()
        masked_parts = [p[0] + '***' for p in parts if len(p) > 0]
        mv     = ' '.join(masked_parts)
        findings.append(('Name', name, mv))
        return prefix + mv
    masked = re.sub(
        r'((?:Name|Full\s+Name|Holder\s+Name|Account\s+Name|'
        r'नाम|S\/O|D\/O|W\/O|Father|Mother|Husband)\s*[:\-]?\s*)'
        r'([A-Za-z]+(?:[ \t]+[A-Za-z]+){0,4})',
        mask_name, masked, flags=re.IGNORECASE
    )

    # ── Aadhaar → XXXX XXXX 1234
    def mask_aadhaar(m):
        digits = re.sub(r'[\s\-]', '', m.group(1))
        mv     = f"XXXX XXXX {digits[-4:]}"
        findings.append(('Aadhaar Number', m.group(1), mv))
        return mv
    masked = re.sub(r'\b(\d{4}[\s\-]?\d{4}[\s\-]?\d{4})\b', mask_aadhaar, masked)

    # ── PAN → XXXXX1234X
    def mask_pan(m):
        pan = m.group(1)
        mv  = f"XXXXX{pan[5:9]}X"
        findings.append(('PAN Number', pan, mv))
        return mv
    masked = re.sub(r'\b([A-Z]{5}[0-9]{4}[A-Z]{1})\b', mask_pan, masked)

    # ── Phone → show only last 2 digits → XXXXXXXX10
    # Matches +91 or 91 prefix (optional) + 10 digit number
    def mask_phone(m):
        full   = m.group(0).strip()
        digits = re.sub(r'[\s\-\+]', '', full)
        last2  = digits[-2:]
        mv     = f"XXXXXXXX{last2}"
        findings.append(('Phone Number', full, mv))
        return mv
    # Match Indian numbers with +91/91 prefix
    masked = re.sub(r'\+?91[\s\-]?[6-9]\d{9}', mask_phone, masked)
    # Match plain 10-digit numbers starting with 6-9
    masked = re.sub(r'\b([6-9]\d{9})\b', mask_phone, masked)
    # Match any other 10-digit number
    masked = re.sub(r'\b(\d{10})\b', mask_phone, masked)

    # ── Email → show first letter + **** → r****@gmail.com
    def mask_email(m):
        local  = m.group(1)
        domain = m.group(2)
        mv     = local[0] + '****@' + domain
        findings.append(('Email Address', m.group(0), mv))
        return mv
    masked = re.sub(
        r'\b([a-zA-Z0-9_.+-]+)@([a-zA-Z0-9\-]+\.[a-zA-Z0-9\-.]+)\b',
        mask_email, masked
    )

    return masked, findings

# ── Routes ────────────────────────────────────────────────────────────────────

@app.route('/', methods=['GET', 'POST'])
def login():
    if 'user' in session:
        return redirect(url_for('dashboard'))
    error = None
    if request.method == 'POST':
        email    = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        if email in USERS and USERS[email] == password:
            session['user'] = email
            return redirect(url_for('dashboard'))
        else:
            error = "Invalid email or password. Please try again."
    return render_template('login.html', error=error)

@app.route('/dashboard', methods=['GET', 'POST'])
def dashboard():
    if 'user' not in session:
        return redirect(url_for('login'))
    if request.method == 'POST':
        if 'image' not in request.files:
            flash('No file selected.')
            return redirect(request.url)
        file = request.files['image']
        if file.filename == '':
            flash('No file selected.')
            return redirect(request.url)
        if file and allowed_file(file.filename):
            filename  = secure_filename(file.filename)
            save_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(save_path)
            raw_text              = extract_text(save_path)
            masked_text, findings = mask_data(raw_text)
            session['result'] = {
                'filename':    filename,
                'raw_text':    raw_text,
                'masked_text': masked_text,
                'findings':    findings
            }
            return redirect(url_for('result'))
        else:
            flash('Invalid file type. Use PNG, JPG, JPEG, GIF, BMP or WEBP.')
    return render_template('dashboard.html', user=session['user'])

@app.route('/result')
def result():
    if 'user' not in session:
        return redirect(url_for('login'))
    result_data = session.get('result')
    if not result_data:
        return redirect(url_for('dashboard'))
    return render_template('result.html', user=session['user'], result=result_data)

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

if __name__ == '__main__':
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    app.run(debug=True)