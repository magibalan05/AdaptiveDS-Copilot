import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import LabelEncoder, StandardScaler

def preprocess_dataset(file_path: str, target_column: str):
    """
    Cleans the dataset by handling missing values, encoding categoricals, and scaling numerics.
    """
    df = pd.read_csv(file_path)
    
    if target_column not in df.columns:
        target_column = df.columns[-1]

    X = df.drop(columns=[target_column])
    y = df[target_column]

    # Handle Missing Values
    num_cols = X.select_dtypes(include=['int64', 'float64']).columns
    cat_cols = X.select_dtypes(include=['object', 'bool']).columns

    if len(num_cols) > 0:
        num_imputer = SimpleImputer(strategy='mean')
        X[num_cols] = num_imputer.fit_transform(X[num_cols])

    if len(cat_cols) > 0:
        cat_imputer = SimpleImputer(strategy='most_frequent')
        # SimpleImputer returns 2D numpy array, so we wrap it back in DataFrame
        X[cat_cols] = cat_imputer.fit_transform(X[cat_cols])

    # Encode Categoricals
    encoders = {}
    for col in cat_cols:
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col])
        encoders[col] = le

    # Encode Target if categorical
    y_encoder = None
    if y.dtype == 'object' or y.dtype == 'bool':
        y_encoder = LabelEncoder()
        y = y_encoder.fit_transform(y)

    # Scale Numerics
    scaler = None
    if len(num_cols) > 0:
        scaler = StandardScaler()
        X[num_cols] = scaler.fit_transform(X[num_cols])

    return X, y, scaler, encoders, y_encoder
