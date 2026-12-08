import os
import joblib
import pandas as pd
import numpy as np
from sklearn.datasets import fetch_openml
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor
from xgboost import XGBRegressor
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.pipeline import Pipeline

def main():
    print("Loading the NASA PROMISE JM1 dataset via OpenML...")
    # Fetch JM1 dataset from OpenML (version 1)
    dataset = fetch_openml(name='jm1', version=1, parser='auto')
    
    df = dataset.data
    df['defects'] = dataset.target
    
    # In OpenML, 'defects' is usually categorical ('false', 'true')
    # Convert 'defects' to binary (0/1)
    if df['defects'].dtype == 'O' or df['defects'].dtype.name == 'category':
        df['defects'] = df['defects'].map({'false': 0, 'true': 1}.get)
        # fallback for string booleans
        if df['defects'].isnull().any():
             df['defects'] = df['defects'].fillna(0)
             
    df['defects'] = pd.to_numeric(df['defects'], errors='coerce').fillna(0)

    # Feature Mapping
    # The JSON input has: files_changed, lines_changed, complexity, past_bugs
    # We will map standard software metrics from JM1 to proxy these inputs for training.
    # JM1 features: 
    #   'loc' -> lines_changed
    #   'v(g)' -> complexity
    #   'b' -> past_bugs (Halstead's delivered bugs estimation)
    #   'branchCount' -> files_changed (Structural complexity proxy)
    
    features_mapping = {
        'branchCount': 'files_changed',
        'loc': 'lines_changed',
        'v(g)': 'complexity',
        'b': 'past_bugs'
    }
    
    df = df.rename(columns=features_mapping)
    
    feature_cols = ['files_changed', 'lines_changed', 'complexity', 'past_bugs']
    
    # Handle missing values
    df[feature_cols] = df[feature_cols].apply(pd.to_numeric, errors='coerce')
    df = df.dropna(subset=feature_cols + ['defects'])
    
    X = df[feature_cols]
    y = df['defects'].values
    
    print(f"Dataset shape after preprocessing: {X.shape}")
    print(f"Defect ratio: {np.mean(y):.2f}")
    
    # Train / Test split (80/20)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("\n--- Training Models ---")
    
    # 1. Random Forest Regressor Pipeline
    rf_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('rf', RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42))
    ])
    
    # 2. XGBoost Regressor Pipeline
    xgb_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('xgb', XGBRegressor(n_estimators=100, max_depth=6, learning_rate=0.1, random_state=42))
    ])
    
    pipelines = {
        "Random Forest Regressor": rf_pipeline,
        "XGBoost Regressor": xgb_pipeline
    }
    
    best_model = None
    best_roc_auc = -1
    best_model_name = ""
    
    for name, pipeline in pipelines.items():
        print(f"\nTraining {name}...")
        pipeline.fit(X_train, y_train)
        
        # Predict probability
        y_pred_prob = pipeline.predict(X_test)
        # Ensure probabilities are bounded between 0 and 1
        y_pred_prob = np.clip(y_pred_prob, 0, 1)
        
        # Binary prediction using threshold 0.5 for metrics
        y_pred_bin = (y_pred_prob >= 0.5).astype(int)
        
        # Metrics
        acc = accuracy_score(y_test, y_pred_bin)
        f1 = f1_score(y_test, y_pred_bin)
        try:
            roc_auc = roc_auc_score(y_test, y_pred_prob)
        except ValueError:
            roc_auc = 0.0 # Just in case only one class is present in test set
            
        print(f"Results for {name}:")
        print(f"  Accuracy:  {acc:.4f}")
        print(f"  F1 Score:  {f1:.4f}")
        print(f"  ROC-AUC:   {roc_auc:.4f}")
        
        if roc_auc > best_roc_auc:
            best_roc_auc = roc_auc
            best_model = pipeline
            best_model_name = name
            
    print(f"\n✅ Best model selected: {best_model_name} (ROC-AUC: {best_roc_auc:.4f})")
    
    # Feature Importance Visualization (Console)
    print("\n--- Feature Importance ---")
    scaler = best_model.named_steps['scaler']
    if 'rf' in best_model.named_steps:
        estimator = best_model.named_steps['rf']
    else:
        estimator = best_model.named_steps['xgb']
        
    importances = estimator.feature_importances_
    for col, imp in sorted(zip(feature_cols, importances), key=lambda x: x[1], reverse=True):
        print(f"  {col}: {imp:.4f}")
        
    # Model Saving
    os.makedirs(os.path.dirname(__file__), exist_ok=True)
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    joblib.dump(best_model, model_path)
    print(f"\n💾 Model successfully saved to {model_path}")

if __name__ == "__main__":
    main()
