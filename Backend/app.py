import os
import cv2
import base64
import numpy as np
import pandas as pd
import time
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS  # WAJIB: Untuk koneksi React -> Flask

# --- Impor Model Sklearn ---
from sklearn.metrics import accuracy_score, roc_curve, auc
from sklearn.neural_network import MLPClassifier
from sklearn.naive_bayes import GaussianNB, CategoricalNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import MinMaxScaler, LabelEncoder
from sklearn.model_selection import train_test_split

# --- Matplotlib (Backend Mode) ---
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

# --- Import Module Sendiri ---
# Pastikan folder 'modules' ada di direktori yang sama
try:
    from modules.decision_tree_module import get_decision_tree_data
except ImportError:
    print("WARNING: modules/decision_tree_module.py tidak ditemukan. Route Decision Tree akan error.")
    def get_decision_tree_data(): return {}

try:
    from modules.glcm_module import process_image_file
except ImportError:
    print("WARNING: modules/glcm_module.py tidak ditemukan. Route GLCM akan error.")
    def process_image_file(file, angle):
        return {'status': 'error', 'message': 'Modul GLCM tidak ditemukan'}

# --- Konfigurasi Aplikasi ---
app = Flask(__name__)
CORS(app)  # Izinkan semua domain (termasuk localhost:3000) mengakses API ini

UPLOAD_FOLDER = 'uploads'
DATA_PATH = os.path.join("data", "Skin_NonSkin.txt")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# --- CACHE MODEL (Skin Detection) ---
model_cache = {}

# =========================================================================
# ======================== LOGIKA / FUNGSI BANTU ==========================
# =========================================================================

def train_model(k_value=3, color_space="RGB", model_type="KNN"):
    """Melatih model klasifikasi warna kulit."""
    print(f"--- MEMULAI PELATIHAN: {model_type}, K={k_value} ---")
    start_time = time.time()
    
    try:
        df = pd.read_csv(DATA_PATH, sep="\t", names=["B", "G", "R", "Class"])
        df.dropna(inplace=True)
    except FileNotFoundError:
        print(f"KESALAHAN FATAL: File dataset tidak ditemukan di {DATA_PATH}")
        return None

    pixels = df[["B", "G", "R"]].values
    y = df["Class"].values 
    
    scaler = MinMaxScaler()
    X_scaled = scaler.fit_transform(pixels)

    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    if model_type == "MLP":
        model = MLPClassifier(hidden_layer_sizes=(10,), max_iter=300, random_state=42)
    elif model_type == "NB":
        model = GaussianNB()
    else:  # KNN
        model = KNeighborsClassifier(n_neighbors=k_value, n_jobs=-1)

    model.fit(X_train, y_train)
    
    # Evaluasi
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)
    
    class_index = 0
    if len(model.classes_) > 1 and model.classes_[1] == 1:
        class_index = 1
    y_prob_skin = y_prob[:, class_index]

    acc = accuracy_score(y_test, y_pred)
    fpr, tpr, _ = roc_curve(y_test, y_prob_skin, pos_label=1) 
    roc_auc = auc(fpr, tpr)

    end_time = time.time()
    print(f"--- PELATIHAN SELESAI ({end_time - start_time:.2f} detik) ---")

    return {
        "model": model,
        "scaler": scaler,
        "accuracy": acc,
        "fpr": fpr.tolist(),
        "tpr": tpr.tolist(),
        "roc_auc": roc_auc,
    }

def get_model_from_cache(k_value, color_space, model_type):
    """Mengambil model dari cache atau melatih baru."""
    color_space_key = "BGR"
    if model_type != "KNN":
        k_value = 0 
        
    key = f"{model_type}_{k_value}_{color_space_key}"
    
    if key not in model_cache:
        model_data = train_model(k_value, color_space, model_type) 
        if model_data is None:
            raise Exception(f"Gagal melatih model. File dataset tidak ditemukan.")
        model_cache[key] = model_data
        
    return model_cache[key]

# --- NAIVE BAYES LOGIC ---
def get_nb1_dataframe():
    data = {
        'Penghasilan': ['Tinggi', 'Sedang', 'Rendah', 'Tinggi', 'Sedang', 'Rendah', 'Tinggi', 'Sedang', 'Rendah', 'Tinggi'],
        'Pekerjaan': ['PNS', 'Swasta', 'Mahasiswa', 'Swasta', 'PNS', 'PNS', 'Mahasiswa', 'Swasta', 'Swasta', 'Swasta'],
        'Promo': ['Ada', 'Tidak', 'Ada', 'Ada', 'Tidak', 'Ada', 'Tidak', 'Ada', 'Tidak', 'Ada'],
        'Beli': ['Ya', 'Tidak', 'Ya', 'Ya', 'Tidak', 'Ya', 'Tidak', 'Ya', 'Tidak', 'Ya']
    }
    return pd.DataFrame(data)

def naive_bayes_manual(df, test):
    kelas = df['Beli'].unique()
    prior = {k: len(df[df['Beli'] == k]) / len(df) for k in kelas}

    likelihood = {k: 1 for k in kelas}
    for feature in test.keys():
        for k in kelas:
            subset = df[df['Beli'] == k]
            count_feature_value = len(subset[subset[feature] == test[feature]])
            likelihood[k] *= (count_feature_value / len(subset)) if len(subset) > 0 else 0

    return {k: prior[k] * likelihood[k] for k in kelas}

def nb1_predict(penghasilan, pekerjaan, promo):
    df = get_nb1_dataframe()
    test_case = {'Penghasilan': penghasilan, 'Pekerjaan': pekerjaan, 'Promo': promo}
    posterior = naive_bayes_manual(df, test_case)
    pred_manual = max(posterior, key=posterior.get)

    # Sklearn
    encoders = {}
    df_encoded = df.copy()
    for col in df.columns:
        le = LabelEncoder()
        df_encoded[col] = le.fit_transform(df[col])
        encoders[col] = le

    feature_names = ['Penghasilan', 'Pekerjaan', 'Promo']
    model = CategoricalNB()
    model.fit(df_encoded[feature_names], df_encoded['Beli'])

    test_vals = [
        encoders['Penghasilan'].transform([penghasilan])[0],
        encoders['Pekerjaan'].transform([pekerjaan])[0],
        encoders['Promo'].transform([promo])[0],
    ]
    pred = model.predict([test_vals])[0]
    
    return {
        "test_case": test_case,
        "manual_posterior": posterior,
        "manual_prediction": pred_manual,
        "sklearn_prediction": encoders['Beli'].inverse_transform([pred])[0]
    }

# Dataset NB2
nb2_data = [
    ("Muda", "Rendah", "Ya", "Tidak"), ("Muda", "Rendah", "Tidak", "Tidak"),
    ("Muda", "Sedang", "Tidak", "Ya"), ("Tengah", "Rendah", "Ya", "Ya"),
    ("Tengah", "Sedang", "Tidak", "Ya"), ("Tengah", "Tinggi", "Ya", "Ya"),
    ("Tua", "Sedang", "Tidak", "Tidak"), ("Tua", "Tinggi", "Tidak", "Ya"),
    ("Muda", "Tinggi", "Ya", "Ya"), ("Tua", "Rendah", "Tidak", "Tidak"),
    ("Tengah", "Tinggi", "Tidak", "Ya"), ("Muda", "Sedang", "Ya", "Ya"),
]
nb2_X = [row[:-1] for row in nb2_data]
nb2_y = [row[-1] for row in nb2_data]
nb2_encoders = [LabelEncoder() for _ in range(len(nb2_X[0]))]
nb2_X_encoded = np.column_stack([nb2_encoders[i].fit_transform([r[i] for r in nb2_X]) for i in range(len(nb2_X[0]))])
nb2_y_encoder = LabelEncoder()
nb2_y_encoded = nb2_y_encoder.fit_transform(nb2_y)
nb2_model = CategoricalNB()
nb2_model.fit(nb2_X_encoded, nb2_y_encoded)

def nb2_predict(usia, pendapatan, promo):
    test_raw = [(usia, pendapatan, promo)]
    test_enc = np.column_stack([nb2_encoders[i].transform([r[i] for r in test_raw]) for i in range(3)])
    pred = nb2_model.predict(test_enc)
    return {
        "input": {"Usia": usia, "Pendapatan": pendapatan, "Promo": promo},
        "prediction": nb2_y_encoder.inverse_transform(pred)[0]
    }

# =========================================================================
# ============================== API ROUTES ===============================
# =========================================================================

@app.route('/')
def home():
    """Root Endpoint."""
    return jsonify({
        "status": "online",
        "message": "Backend Flask Berjalan. Gunakan Frontend React untuk akses UI.",
        "routes": ["/process", "/skin_process", "/api/tugas3", "/api/tugas4/predict"]
    })

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    """Serve file gambar agar bisa diakses React."""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# --- MINGGU 1: GLCM ---
@app.route('/process', methods=['POST'])
def process_image_route():
    if 'image' not in request.files:
        return jsonify({'status': 'error', 'message': 'No file part'}), 400
    file = request.files['image']
    angle = int(request.form.get('angle', 0))
    result = process_image_file(file, angle)
    return jsonify(result)

# --- MINGGU 2: SKIN DETECTION ---
@app.route('/skin_process', methods=['POST'])
def skin_process_route():
    if 'image' not in request.files:
        return jsonify({'status': 'error', 'message': 'Tidak ada file gambar.'}), 400
    try:
        file = request.files['image']
        # Menerima form-data dari React
        k = int(request.form.get('k_value', 3))
        color_space = request.form.get('color_space', 'RGB')
        model_type = request.form.get('algorithm', 'knn').upper()

        model_data = get_model_from_cache(k, color_space, model_type)
        model = model_data['model']
        scaler = model_data['scaler']

        filestr = file.read()
        npimg = np.frombuffer(filestr, np.uint8)
        img_bgr = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

        h, w, _ = img_bgr.shape
        pixels_scaled = scaler.transform(img_bgr.reshape(-1, 3))
        predictions = model.predict(pixels_scaled)

        mask = (predictions == 1).reshape(h, w).astype(np.uint8)
        segmented_img = cv2.bitwise_and(img_bgr, img_bgr, mask=mask)

        ts = int(time.time())
        original_fn = f"original_{ts}.jpg"
        segmented_fn = f"segmented_{ts}.jpg"
        
        cv2.imwrite(os.path.join(UPLOAD_FOLDER, original_fn), img_bgr)
        cv2.imwrite(os.path.join(UPLOAD_FOLDER, segmented_fn), segmented_img)

        # Hapus objek non-serializable sebelum return JSON
        response_data = model_data.copy()
        del response_data['model']
        del response_data['scaler']
        
        response_data.update({
            'status': 'success',
            'original_image': f'/uploads/{original_fn}',
            'segmented_image': f'/uploads/{segmented_fn}',
        })
        return jsonify(response_data)

    except Exception as e:
        print(f"Error Skin Process: {e}")
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/skin_camera_process', methods=['POST'])
def skin_camera_process_route():
    # Menerima JSON (bukan form-data) karena base64 string
    data = request.json 
    if not data or 'image' not in data:
        return jsonify({'status': 'error', 'message': 'Gambar tidak ditemukan.'}), 400

    try:
        k = int(data.get('k_value', 3))
        model_type = data.get('algorithm', 'knn').upper()
        
        model_data = get_model_from_cache(k, 'RGB', model_type)
        model = model_data['model']
        scaler = model_data['scaler']

        img_data = base64.b64decode(data['image'].split(',')[1])
        npimg = np.frombuffer(img_data, np.uint8)
        img_bgr = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

        h, w, _ = img_bgr.shape
        predictions = model.predict(scaler.transform(img_bgr.reshape(-1, 3)))
        
        mask = (predictions == 1).reshape(h, w).astype(np.uint8)
        segmented_img = cv2.bitwise_and(img_bgr, img_bgr, mask=mask)
        
        _, buffer = cv2.imencode('.jpg', segmented_img)
        img_result_base64 = base64.b64encode(buffer).decode('utf-8')

        response_data = model_data.copy()
        del response_data['model']
        del response_data['scaler']
        
        response_data.update({
            'status': 'success',
            'image': f'data:image/jpeg;base64,{img_result_base64}'
        })
        return jsonify(response_data)
        
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

# --- MINGGU 3: DECISION TREE ---
@app.route('/api/tugas3')
def api_tugas3():
    """Mengembalikan data analisis Decision Tree."""
    try:
        data = get_decision_tree_data()
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- MINGGU 4: NAIVE BAYES ---
@app.route('/api/tugas4/predict', methods=['POST'])
def api_tugas4_predict():
    """Menerima input JSON untuk prediksi Naive Bayes."""
    data = request.json # React mengirim JSON, bukan Form Data
    
    # Ambil Input
    penghasilan = data.get('penghasilan')
    pekerjaan = data.get('pekerjaan')
    promo1 = data.get('promo1')

    usia = data.get('usia')
    pendapatan = data.get('pendapatan')
    promo2 = data.get('promo2')

    result_nb1 = None
    result_nb2 = None

    # Proses jika data ada
    if penghasilan and pekerjaan and promo1:
        result_nb1 = nb1_predict(penghasilan, pekerjaan, promo1)
    
    if usia and pendapatan and promo2:
        result_nb2 = nb2_predict(usia, pendapatan, promo2)

    return jsonify({
        'result_nb1': result_nb1,
        'result_nb2': result_nb2
    })

# --- MAIN ---
if __name__ == '__main__':
    if not os.path.exists(DATA_PATH):
        print(f"PERINGATAN: '{DATA_PATH}' tidak ditemukan. Fitur Skin Detection mungkin gagal.")
    
    app.run(debug=True, port=5000)