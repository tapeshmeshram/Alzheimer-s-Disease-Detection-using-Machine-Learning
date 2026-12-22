"""
Step 4: Train ML-Based Treatment Recommendation Model
Trains a Random Forest ranking model on simulated clinical constraints
and geographic features (Haversine distance decay, specialty matching,
budget affordability, facility quality ratings, and availability).
"""

import argparse
from pathlib import Path
import pandas as pd
from src.utils import set_seed, get_model_paths
from src.treatment_model import TreatmentRecommendationEngine


def main():
    parser = argparse.ArgumentParser(description="Train ML Treatment Recommendation Engine")
    parser.add_argument("--facilities_csv", type=str, default="data/treatment_facilities.csv", help="Path to facilities CSV")
    parser.add_argument("--samples", type=int, default=2000, help="Number of synthetic interaction query vectors")
    args = parser.parse_args()

    set_seed(42)
    paths = get_model_paths()
    csv_path = Path(args.facilities_csv)

    if not csv_path.exists():
        print(f"Error: Facilities dataset not found at '{csv_path}'.")
        return

    print(f"Loading healthcare facilities database from '{csv_path}'...")
    df = pd.read_csv(csv_path)
    print(f"Loaded {len(df)} specialized facilities across {df['city'].nunique()} regions.")

    engine = TreatmentRecommendationEngine()
    print(f"Training Random Forest Recommender on {args.samples} multidimensional query interactions...")
    engine.train_synthetic_benchmark(df, n_samples=args.samples)

    engine.save(paths["treatment_model"])
    print(f"\nSuccessfully serialized treatment recommendation model to '{paths['treatment_model']}'.")


if __name__ == "__main__":
    main()
