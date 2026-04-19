from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mysqldb import MySQL
import bcrypt
import jwt
import datetime
import re
from functools import wraps
import random

app = Flask(__name__)
CORS(app)

# ─── Config ────────────────────────────────────────────────
app.config['SECRET_KEY'] = 'mysecretkey123'
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'Cobrayt100k'
app.config['MYSQL_DB'] = 'fraud_detection_db'

mysql = MySQL(app)

# ─── JWT Auth Decorator ─────────────────────────────────────
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        if not token:
            return jsonify({'error': 'Token missing'}), 401
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user_id = data['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except Exception:
            return jsonify({'error': 'Invalid token'}), 401
        return f(current_user_id, *args, **kwargs)
    return decorated

# ─── Auth Routes ────────────────────────────────────────────
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'error': 'All fields required'}), 400
    if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
        return jsonify({'error': 'Invalid email format'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    cur = mysql.connection.cursor()
    try:
        cur.execute("INSERT INTO users (name, email, password) VALUES (%s, %s, %s)", (name, email, hashed))
        mysql.connection.commit()
        return jsonify({'message': 'Registered successfully'}), 201
    except Exception as e:
        return jsonify({'error': 'Email already registered'}), 409
    finally:
        cur.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    cur = mysql.connection.cursor()
    cur.execute("SELECT id, name, email, password FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()

    if not user or not bcrypt.checkpw(password.encode('utf-8'), user[3].encode('utf-8')):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user[0],
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm='HS256')

    return jsonify({'token': token, 'user': {'id': user[0], 'name': user[1], 'email': user[2]}})

# ─── Fraud Detection Logic ──────────────────────────────────
def analyze_transaction(amount, transaction_type, location, hour):
    """Simple rule-based fraud detection logic"""
    risk_score = 0
    flags = []

    if amount > 10000:
        risk_score += 40
        flags.append("Very high transaction amount")
    elif amount > 5000:
        risk_score += 20
        flags.append("High transaction amount")

    suspicious_hours = list(range(0, 6))
    if hour in suspicious_hours:
        risk_score += 25
        flags.append("Transaction at unusual hours (12AM–6AM)")

    high_risk_locations = ['unknown', 'foreign', 'international']
    if any(loc in location.lower() for loc in high_risk_locations):
        risk_score += 20
        flags.append("High-risk or unknown location")

    if transaction_type == 'wire_transfer':
        risk_score += 15
        flags.append("Wire transfer transactions are higher risk")

    risk_score += random.randint(0, 10)
    risk_score = min(risk_score, 100)

    if risk_score >= 70:
        status = 'FRAUD'
    elif risk_score >= 40:
        status = 'SUSPICIOUS'
    else:
        status = 'SAFE'

    return risk_score, status, flags

@app.route('/api/transactions', methods=['POST'])
@token_required
def add_transaction(current_user_id):
    data = request.get_json()
    amount = float(data.get('amount', 0))
    transaction_type = data.get('transaction_type', '')
    location = data.get('location', '')
    description = data.get('description', '')
    hour = datetime.datetime.now().hour

    risk_score, status, flags = analyze_transaction(amount, transaction_type, location, hour)
    flags_str = ', '.join(flags) if flags else 'None'

    cur = mysql.connection.cursor()
    cur.execute("""
        INSERT INTO transactions (user_id, amount, transaction_type, location, description, risk_score, status, flags)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """, (current_user_id, amount, transaction_type, location, description, risk_score, status, flags_str))
    mysql.connection.commit()
    new_id = cur.lastrowid
    cur.close()

    return jsonify({
        'id': new_id,
        'risk_score': risk_score,
        'status': status,
        'flags': flags,
        'message': f'Transaction analyzed: {status}'
    }), 201

@app.route('/api/transactions', methods=['GET'])
@token_required
def get_transactions(current_user_id):
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT id, amount, transaction_type, location, description, risk_score, status, flags, created_at
        FROM transactions WHERE user_id = %s ORDER BY created_at DESC LIMIT 50
    """, (current_user_id,))
    rows = cur.fetchall()
    cur.close()

    transactions = []
    for row in rows:
        transactions.append({
            'id': row[0], 'amount': float(row[1]),
            'transaction_type': row[2], 'location': row[3],
            'description': row[4], 'risk_score': row[5],
            'status': row[6], 'flags': row[7],
            'created_at': str(row[8])
        })
    return jsonify(transactions)

@app.route('/api/dashboard/stats', methods=['GET'])
@token_required
def dashboard_stats(current_user_id):
    cur = mysql.connection.cursor()
    cur.execute("SELECT COUNT(*), status FROM transactions WHERE user_id=%s GROUP BY status", (current_user_id,))
    rows = cur.fetchall()
    cur.execute("SELECT AVG(risk_score) FROM transactions WHERE user_id=%s", (current_user_id,))
    avg = cur.fetchone()
    cur.close()

    stats = {'SAFE': 0, 'SUSPICIOUS': 0, 'FRAUD': 0, 'avg_risk': 0}
    for row in rows:
        stats[row[1]] = row[0]
    stats['avg_risk'] = round(avg[0] or 0, 1)
    return jsonify(stats)

if __name__ == '__main__':
    app.run(debug=True)
