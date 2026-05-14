import pandas as pd
import numpy as np

def analyze_dataset(file_path: str) -> dict:
    try:
        df = pd.read_csv(file_path)
        
        target_col = df.columns[-1] if not df.empty else None
        
        columns_info = []
        for col in df.columns:
            dtype = str(df[col].dtype)
            missing = int(df[col].isnull().sum())
            unique = int(df[col].nunique())
            
            columns_info.append({
                "name": col,
                "type": dtype,
                "missing": missing,
                "unique": unique
            })
            
        return {
            "rows": int(df.shape[0]),
            "columns": int(df.shape[1]),
            "columns_info": columns_info,
            "target_variable": target_col
        }
    except Exception as e:
        raise Exception(f"Failed to analyze dataset: {str(e)}")
