import pandas as pd
import json

files = ['d:/cutoff_data/2024cutoff.xlsx', 'd:/cutoff_data/2025cutoff.xlsx']
for file in files:
    try:
        df = pd.read_excel(file, nrows=5)
        print(f"File: {file}")
        print("Columns:", list(df.columns))
        print("First row:", json.dumps(df.iloc[0].to_dict(), default=str))
        print("-------------")
    except Exception as e:
        print(f"Error reading {file}: {e}")
