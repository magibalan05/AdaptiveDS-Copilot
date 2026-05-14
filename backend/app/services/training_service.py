from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.metrics import accuracy_score, f1_score, mean_squared_error, r2_score
import numpy as np
import pandas as pd

def train_model(X, y, problem_type: str, model_name: str = "Random Forest"):
    # Convert problem_type to simple flag
    is_classification = "classification" in problem_type.lower()
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Instantiate Model
    name_lower = model_name.lower()
    if is_classification:
        if "gradient" in name_lower or "xgboost" in name_lower: # We map XGBoost to GradientBoosting for MVP
            model = GradientBoostingClassifier(random_state=42)
            model_used = "Gradient Boosting Classifier"
        elif "logistic" in name_lower or "linear" in name_lower:
            model = LogisticRegression(random_state=42, max_iter=1000)
            model_used = "Logistic Regression"
        else:
            model = RandomForestClassifier(n_estimators=100, random_state=42)
            model_used = "Random Forest Classifier"
    else:
        if "gradient" in name_lower or "xgboost" in name_lower:
            model = GradientBoostingRegressor(random_state=42)
            model_used = "Gradient Boosting Regressor"
        elif "linear" in name_lower or "logistic" in name_lower:
            model = LinearRegression()
            model_used = "Linear Regression"
        else:
            model = RandomForestRegressor(n_estimators=100, random_state=42)
            model_used = "Random Forest Regressor"
        
    # Train
    model.fit(X_train, y_train)
    
    # Predict
    y_pred = model.predict(X_test)
    
    # Calculate Metrics
    metrics = {}
    if is_classification:
        metrics['Accuracy'] = f"{float(accuracy_score(y_test, y_pred)) * 100:.2f}%"
        metrics['F1 Score'] = f"{float(f1_score(y_test, y_pred, average='weighted')) * 100:.2f}%"
    else:
        metrics['RMSE'] = f"{float(np.sqrt(mean_squared_error(y_test, y_pred))):.4f}"
        metrics['R2 Score'] = f"{float(r2_score(y_test, y_pred)):.4f}"
        
    # Get feature importance if available
    feature_importance = None
    cols = X.columns if isinstance(X, pd.DataFrame) else [f"Feature {i}" for i in range(X.shape[1])]
    
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
        indices = np.argsort(importances)[::-1][:5]
        
        feature_importance = [
            {"feature": cols[i], "importance": f"{float(importances[i]) * 100:.1f}%"}
            for i in indices
        ]
    elif hasattr(model, 'coef_'):
        # For Linear/Logistic Regression
        importances = np.abs(model.coef_[0] if len(model.coef_.shape) > 1 else model.coef_)
        total = np.sum(importances)
        if total > 0:
            importances = importances / total # Normalize
        indices = np.argsort(importances)[::-1][:5]
        
        feature_importance = [
            {"feature": cols[i], "importance": f"{float(importances[i]) * 100:.1f}%"}
            for i in indices
        ]
        
    return {
        "model_used": model_used,
        "metrics": metrics,
        "feature_importance": feature_importance
    }
