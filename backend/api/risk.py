from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import os
import pandas as pd
import numpy as np

router = APIRouter()

class RiskRequest(BaseModel):
    files_changed: int
    lines_changed: int
    complexity: float
    past_bugs: int

class RiskResponse(BaseModel):
    risk_score: int
    risk_level: str
    confidence: float

ML_MODEL = None

def load_model():
    global ML_MODEL
    if ML_MODEL is None:
        try:
            model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'model', 'model.pkl')
            ML_MODEL = joblib.load(model_path)
        except Exception as e:
            print(f"Error loading model: {e}")
            ML_MODEL = None
    return ML_MODEL

@router.post("/predict-risk", response_model=RiskResponse)
async def predict_risk(request: RiskRequest):
    model = load_model()
    if not model:
        raise HTTPException(status_code=500, detail="Risk Prediction ML Model is not trained or loaded yet.")

    # The columns must match what was given to the model during training
    input_data = pd.DataFrame([{
        'files_changed': request.files_changed,
        'lines_changed': request.lines_changed,
        'complexity': request.complexity,
        'past_bugs': request.past_bugs
    }])

    # With Random Forest / XGBoost Regressor trained on [0, 1] label
    # The raw prediction acts as probabilities of defect.
    probability = float(model.predict(input_data)[0])
    
    # Clip prob to [0, 1] range to be safe
    probability = float(np.clip(probability, 0.0, 1.0))

    risk_score = int(probability * 100)

    # Risk level classification
    if risk_score <= 30:
        risk_level = "Low"
    elif risk_score <= 70:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return RiskResponse(
        risk_score=risk_score,
        risk_level=risk_level,
        confidence=round(probability, 2)
    )
