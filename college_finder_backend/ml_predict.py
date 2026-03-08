import os
import sys
import numpy as np

# Adjust imports to work standalone
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import select, delete
from sklearn.linear_model import LinearRegression

from app.db.session import SessionLocal
from app.models.cutoff import Cutoff

def generate_predictions():
    print("Starting ML prediction job for 2026 Expected Cutoffs...")
    db = SessionLocal()
    
    # 1. Fetch all existing cutoff data for 2024 and 2025
    records = db.execute(select(Cutoff).where(Cutoff.year.in_([2024, 2025]))).scalars().all()
    
    # Organize data by (college_id, branch_id, community) -> {year: score}
    data_map = {}
    for r in records:
        key = (r.college_id, r.branch_id, r.community)
        if key not in data_map:
            data_map[key] = {}
        
        data_map[key][r.year] = r.cutoff_score
        
    print(f"Loaded {len(records)} records across 2024 and 2025.")
    
    predictions_to_insert = []
    
    # 2. Train model and predict for 2026
    for (col_id, br_id, comm), years_data in data_map.items():
        # Predict if we have both 2024 and 2025 data
        if 2024 in years_data and 2025 in years_data:
            
            score_24 = years_data[2024]
            score_25 = years_data[2025]
            
            # ML Setup: Predicting 2026 based on 2024 and 2025 trend
            X_train = np.array([[2024], [2025]])
            y_train = np.array([score_24, score_25])
            
            model = LinearRegression()
            model.fit(X_train, y_train)
            
            # Predict 2026
            X_test = np.array([[2026]])
            pred_26 = model.predict(X_test)[0]
            
            # Cutoff marks cannot be > 200 or < 0
            pred_26 = max(0.0, min(200.0, float(pred_26)))
            pred_26_rounded = round(pred_26, 2)
            
            new_cutoff = Cutoff(
                college_id=col_id,
                branch_id=br_id,
                community=comm,
                year=2026, # ML Expected Year
                round=1,
                cutoff_score=pred_26_rounded
            )
            predictions_to_insert.append(new_cutoff)
            
        elif 2025 in years_data:
            new_cutoff = Cutoff(
                college_id=col_id,
                branch_id=br_id,
                community=comm,
                year=2026,
                round=1,
                cutoff_score=years_data[2025]
            )
            predictions_to_insert.append(new_cutoff)
            
        elif 2024 in years_data:
            new_cutoff = Cutoff(
                college_id=col_id,
                branch_id=br_id,
                community=comm,
                year=2026,
                round=1,
                cutoff_score=years_data[2024]
            )
            predictions_to_insert.append(new_cutoff)
            
    # 3. Clean existing 2026 data and bulk insert new predictions
    if predictions_to_insert:
        try:
            db.execute(delete(Cutoff).where(Cutoff.year == 2026))
            db.add_all(predictions_to_insert)
            db.commit()
            print(f"✅ Successfully inserted {len(predictions_to_insert)} ML expected cutoffs for the year 2026!")
        except Exception as e:
            db.rollback()
            print(f"❌ Failed to insert predictions: {e}")
    else:
        print("No paired data found to train the ML model.")
        
    db.close()

if __name__ == "__main__":
    generate_predictions()
