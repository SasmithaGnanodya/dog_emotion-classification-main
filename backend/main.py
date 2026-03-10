from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import json
import os
import google.generativeai as genai
import librosa
import soundfile as sf
import tempfile
from datetime import datetime
from jose import JWTError, jwt

from models import UserCreate, UserInDB, Token, PredictionModel, PredictionResponse
from database import users_collection, predictions_collection
from auth import verify_password, get_password_hash, create_access_token, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from bson import ObjectId

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await users_collection.find_one({"username": username})
    if user is None:
        raise credentials_exception
    return UserInDB(**user)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables
model = None
labels = []
gemini_model_name = None

# Audio model variables
audio_model = None
audio_labels = []

TARGET_SR = 22050
N_MFCC    = 40
N_MELS    = 40
N_CHROMA  = 12
N_CONTRAST = 7

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("Warning: GEMINI_API_KEY not set.")

@app.on_event("startup")
async def load_model():
    global model, labels, gemini_model_name, audio_model, audio_labels
    model_path = "dog_emotion_model.h5"
    labels_path = "emotion_labels.json"
    audio_model_path = "dog_bark_emotion.h5"
    audio_labels_path = "class_names.json"
    
    try:
        print(f"Loading image model from {model_path}...")
        model = tf.keras.models.load_model(model_path)
        print("Model loaded successfully.")
        
        with open(labels_path, "r") as f:
            labels = json.load(f)
        print(f"Image labels loaded: {labels}")
        
    except Exception as e:
        print(f"Error loading image model or labels: {e}")

    try:
        print(f"Loading audio model from {audio_model_path}...")
        audio_model = tf.keras.models.load_model(audio_model_path)
        print("Audio model loaded successfully.")
        
        with open(audio_labels_path, "r") as f:
            audio_labels = json.load(f)
        print(f"Audio labels loaded: {audio_labels}")
        
    except Exception as e:
        print(f"Error loading audio model or labels: {e}")

    # Discover Gemini Model
    if GEMINI_API_KEY:
        try:
            print("Listing available Gemini models...")
            for m in genai.list_models():
                print(f"Found model: {m.name}")
                if 'generateContent' in m.supported_generation_methods:
                    gemini_model_name = m.name
                    print(f"Selected Gemini model: {gemini_model_name}")
                    break
            if not gemini_model_name:
                print("No suitable Gemini model found for generateContent.")
        except Exception as e:
            print(f"Error listing Gemini models: {e}")

@app.get("/")
def read_root():
    return {"message": "Dog Emotion Classification API is running"}

@app.post("/register", response_model=Token)
async def register(user: UserCreate):
    existing_user = await users_collection.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    user_dict = {"username": user.username, "hashed_password": hashed_password}
    await users_collection.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await users_collection.find_one({"username": form_data.username})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/history", response_model=list[PredictionResponse])
async def get_prediction_history(current_user: UserInDB = Depends(get_current_user)):
    cursor = predictions_collection.find({"user_id": current_user.username}).sort("timestamp", -1)
    predictions = await cursor.to_list(length=100)
    
    for pred in predictions:
        pred["id"] = str(pred["_id"])
    return predictions

@app.post("/predict")
async def predict(file: UploadFile = File(...), current_user: UserInDB = Depends(get_current_user)):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Read and preprocess image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        image = image.resize((224, 224))
        img_array = np.array(image)
        img_array = img_array.astype("float32") / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        
        # Predict Emotion
        predictions = model.predict(img_array)
        probabilities = predictions[0]
        predicted_class_index = np.argmax(probabilities)
        predicted_class = labels[predicted_class_index]
        confidence = float(probabilities[predicted_class_index])
        
        # Get Analysis from Gemini
        analysis = "Gemini API Key not configured."
        if GEMINI_API_KEY:
            if gemini_model_name:
                try:
                    gemini_model = genai.GenerativeModel(gemini_model_name)
                    prompt = (f"I have predicted that a dog is feeling '{predicted_class}'. "
                              f"Format the response in Markdown. "
                              f"Use '### 🧠 Insight' for a brief explanation of this emotion. "
                              f"Use '### 📋 Care Tips' for 3 key instructions on how to interact/care for them."
                              f"Keep the tone professional and helpful.")
                    response = gemini_model.generate_content(prompt)
                    analysis = response.text
                except Exception as e:
                    print(f"Gemini Error using {gemini_model_name}: {e}")
                    analysis = f"Could not generate analysis: {str(e)}"
            else:
                 analysis = "No available Gemini model found for this API Key."

        
        result_payload = {
            "emotion": predicted_class,
            "confidence": confidence,
            "analysis": analysis
        }
        
        # Save to MongoDB
        prediction_doc = {
            "user_id": current_user.username,
            "input_type": "image",
            "prediction": predicted_class,
            "confidence": confidence,
            "advice": analysis,
            "timestamp": datetime.utcnow()
        }
        await predictions_collection.insert_one(prediction_doc)

        return result_payload
        
    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def extract_features(audio_path: str):
    try:
        audio, _ = librosa.load(audio_path, sr=TARGET_SR, mono=True, duration=15.0)

        if len(audio) < 2048 or np.max(np.abs(audio)) < 1e-6:
            return None

        mfcc     = librosa.feature.mfcc(y=audio, sr=TARGET_SR, n_mfcc=N_MFCC)
        mfcc_v   = np.concatenate([mfcc.mean(axis=1), mfcc.std(axis=1)])

        chroma   = librosa.feature.chroma_stft(y=audio, sr=TARGET_SR, n_chroma=N_CHROMA)
        chroma_v = np.concatenate([chroma.mean(axis=1), chroma.std(axis=1)])

        mel      = librosa.feature.melspectrogram(y=audio, sr=TARGET_SR, n_mels=N_MELS)
        mel_v    = np.concatenate([
            librosa.power_to_db(mel).mean(axis=1),
            librosa.power_to_db(mel).std(axis=1)
        ])

        contrast   = librosa.feature.spectral_contrast(y=audio, sr=TARGET_SR, n_bands=N_CONTRAST-1)
        contrast_v = np.concatenate([contrast.mean(axis=1), contrast.std(axis=1)])

        rms     = np.array([librosa.feature.rms(y=audio).mean()])
        zcr     = np.array([librosa.feature.zero_crossing_rate(y=audio).mean()])
        rolloff = np.array([librosa.feature.spectral_rolloff(y=audio, sr=TARGET_SR).mean()])

        feat = np.concatenate([mfcc_v, chroma_v, mel_v, contrast_v, rms, zcr, rolloff])
        feat = feat.astype(np.float32)

        std = feat.std()
        if std > 0:
            feat = (feat - feat.mean()) / std

        feat = np.nan_to_num(feat, nan=0.0, posinf=0.0, neginf=0.0)

        return feat

    except Exception:
        return None


@app.post("/predict-audio")
async def predict_audio(file: UploadFile = File(...), current_user: UserInDB = Depends(get_current_user)):
    if audio_model is None:
        raise HTTPException(status_code=500, detail="Audio model not loaded")
    
    tmp_path = None
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            contents = await file.read()
            tmp.write(contents)
            tmp_path = tmp.name
        
        # Extract features
        features = extract_features(tmp_path)
        if features is None:
             raise HTTPException(status_code=400, detail="Failed to extract features from audio. Ensure it is a valid audio file.")
        
        # Reshape for prediction (batch, feature_dim)
        feat_array = np.expand_dims(features, axis=0)

        # Predict Emotion
        predictions = audio_model.predict(feat_array)
        probabilities = predictions[0]
        predicted_class_index = np.argmax(probabilities)
        predicted_class = audio_labels[predicted_class_index]
        confidence = float(probabilities[predicted_class_index])
        
        # Get Analysis from Gemini
        analysis = "Gemini API Key not configured."
        if GEMINI_API_KEY:
            if gemini_model_name:
                try:
                    gemini_model = genai.GenerativeModel(gemini_model_name)
                    prompt = (f"I have predicted that a dog is feeling '{predicted_class}' based on their bark. "
                              f"Format the response in Markdown. "
                              f"Use '### 🧠 Insight' for a brief explanation of this emotion. "
                              f"Use '### 📋 Care Tips' for 3 key instructions on how to interact/care for them."
                              f"Keep the tone professional and helpful.")
                    response = gemini_model.generate_content(prompt)
                    analysis = response.text
                except Exception as e:
                    print(f"Gemini Error using {gemini_model_name}: {e}")
                    analysis = f"Could not generate analysis: {str(e)}"
            else:
                 analysis = "No available Gemini model found for this API Key."

        result_payload = {
            "emotion": predicted_class,
            "confidence": confidence,
            "analysis": analysis
        }
        
        # Save to MongoDB
        prediction_doc = {
            "user_id": current_user.username,
            "input_type": "audio",
            "prediction": predicted_class,
            "confidence": confidence,
            "advice": analysis,
            "timestamp": datetime.utcnow()
        }
        await predictions_collection.insert_one(prediction_doc)

        return result_payload
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Audio prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
