import os
import sys
import pandas as pd
from sqlalchemy.orm import Session
from math import isnan

# Add the current directory to sys.path so we can import 'app'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.session import SessionLocal
from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff

def get_or_create_college(db: Session, _cache, name: str, code: str):
    if code in _cache:
        return _cache[code]
    college = db.query(College).filter(College.code == code).first()
    if not college:
        college = College(name=name, code=code)
        db.add(college)
        db.commit()
        db.refresh(college)
    _cache[code] = college
    return college

def get_or_create_branch(db: Session, _cache, name: str, code: str):
    if code in _cache:
        return _cache[code]
    branch = db.query(Branch).filter(Branch.code == code).first()
    if not branch:
        branch = Branch(name=name, code=code)
        db.add(branch)
        db.commit()
        db.refresh(branch)
    _cache[code] = branch
    return branch

def process_file(file_path: str, year: int, db: Session):
    print(f"Reading {file_path} for year {year}...")
    df = pd.read_excel(file_path)
    print(f"Parsing {len(df)} rows...")
    
    college_cache = {}
    branch_cache = {}
    
    communities = ["OC", "BC", "BCM", "MBC", "SC", "SCA", "ST"]
    cutoffs_to_insert = []
    
    for idx, row in df.iterrows():
        coc = str(row["coc"]).strip() if pd.notnull(row["coc"]) else ""
        con = str(row["con"]).strip() if pd.notnull(row["con"]) else ""
        brc = str(row["brc"]).strip() if pd.notnull(row["brc"]) else ""
        brn = str(row["brn"]).strip() if pd.notnull(row["brn"]) else ""
        
        if not coc or not brc:
            continue
            
        college = get_or_create_college(db, college_cache, con, coc)
        branch = get_or_create_branch(db, branch_cache, brn, brc)
        
        for comm in communities:
            score = row.get(comm)
            if pd.notnull(score):
                try:
                    score = float(score)
                    if score > 0:
                        cutoffs_to_insert.append(Cutoff(
                            college_id=college.id,
                            branch_id=branch.id,
                            year=year,
                            community=comm,
                            cutoff_score=score
                        ))
                except ValueError:
                    pass
        
        if len(cutoffs_to_insert) >= 5000:
            db.bulk_save_objects(cutoffs_to_insert)
            db.commit()
            cutoffs_to_insert = []
            
    if cutoffs_to_insert:
        db.bulk_save_objects(cutoffs_to_insert)
        db.commit()
        
    print(f"Finished processing {file_path}")

def main():
    db = SessionLocal()
    try:
        process_file('d:/cutoff_data/2024cutoff.xlsx', 2024, db)
        process_file('d:/cutoff_data/2025cutoff.xlsx', 2025, db)
        print("Data import complete!")
    finally:
        db.close()

if __name__ == "__main__":
    main()
