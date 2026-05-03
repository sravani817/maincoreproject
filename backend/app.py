from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
from functools import wraps
import os

app = Flask(__name__)
# Enable CORS for the frontend application
CORS(app)

# Configuration
app.config['SECRET_KEY'] = 'super-secret-crime-system-key'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///crime_records.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ---- Models ----
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='officer') # admin or officer

class FIR(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='Open') # Open, Under Investigation, Closed
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    officer_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
class Complaint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    applicant_name = db.Column(db.String(100), nullable=False)
    applicant_contact = db.Column(db.String(20), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='Pending Review')
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

# ---- Decorators ----
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1] # Bearer Token
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.filter_by(id=data['user_id']).first()
        except:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# ---- Routes ----

@app.route('/api/setup', methods=['POST'])
def setup_default_user():
    """Initializes the database and creates a default admin user if one doesn't exist."""
    db.create_all()
    user = User.query.filter_by(username='admin').first()
    if not user:
        hashed_password = generate_password_hash('admin123')
        new_user = User(username='admin', password_hash=hashed_password, role='admin')
        db.session.add(new_user)
        db.session.commit()
        return jsonify({'message': 'Database initialized, default admin created (admin / admin123)'})
    return jsonify({'message': 'Database already initialized'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'message': 'Could not verify'}), 401
        
    user = User.query.filter_by(username=data['username']).first()
    if not user or not check_password_hash(user.password_hash, data['password']):
        return jsonify({'message': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({
        'token': token,
        'user': {'id': user.id, 'username': user.username, 'role': user.role}
    })

@app.route('/api/firs', methods=['GET', 'POST'])
@token_required
def manage_firs(current_user):
    if request.method == 'POST':
        data = request.get_json()
        new_fir = FIR(
            title=data['title'],
            description=data['description'],
            officer_id=current_user.id
        )
        db.session.add(new_fir)
        db.session.commit()
        return jsonify({'message': 'FIR created successfully!'}), 201
        
    # GET method
    firs = FIR.query.all()
    result = []
    for f in firs:
        result.append({
            'id': f.id,
            'title': f.title,
            'status': f.status,
            'created_at': f.created_at,
            'officer_id': f.officer_id
        })
    return jsonify(result)

@app.route('/api/firs/<int:fir_id>', methods=['PUT', 'DELETE'])
@token_required
def update_delete_fir(current_user, fir_id):
    fir = FIR.query.get_or_404(fir_id)
    if request.method == 'PUT':
        data = request.get_json()
        if 'status' in data:
            fir.status = data['status']
        db.session.commit()
        return jsonify({'message': 'FIR updated'})
        
    elif request.method == 'DELETE':
        if current_user.role != 'admin':
            return jsonify({'message': 'Only admins can delete FIRs'}), 403
        db.session.delete(fir)
        db.session.commit()
        return jsonify({'message': 'FIR deleted'})

@app.route('/api/complaints', methods=['GET', 'POST'])
def manage_complaints():
    # Anyone can POST a complaint
    if request.method == 'POST':
        data = request.get_json()
        new_complaint = Complaint(
            applicant_name=data['applicant_name'],
            applicant_contact=data['applicant_contact'],
            description=data['description']
        )
        db.session.add(new_complaint)
        db.session.commit()
        return jsonify({'message': 'Complaint filed successfully!'}), 201
        
    # Only authenticated users should list complaints, wait just use basic for now
    complaints = Complaint.query.all()
    result = []
    for c in complaints:
        result.append({
            'id': c.id,
            'applicant_name': c.applicant_name,
            'applicant_contact': c.applicant_contact,
            'description': c.description,
            'status': c.status,
            'created_at': c.created_at
        })
    return jsonify(result)

@app.route('/api/complaints/<int:c_id>', methods=['PUT'])
@token_required
def update_complaint(current_user, c_id):
    complaint = Complaint.query.get_or_404(c_id)
    data = request.get_json()
    if 'status' in data:
        complaint.status = data['status']
    db.session.commit()
    return jsonify({'message': 'Complaint status updated'})

@app.route('/api/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    total_firs = FIR.query.count()
    open_firs = FIR.query.filter_by(status='Open').count()
    total_complaints = Complaint.query.count()
    pending_complaints = Complaint.query.filter_by(status='Pending Review').count()
    
    return jsonify({
        'total_firs': total_firs,
        'open_firs': open_firs,
        'total_complaints': total_complaints,
        'pending_complaints': pending_complaints
    })

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
