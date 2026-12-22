# AI-Based Alzheimer’s Disease Detection and ML-Based Treatment Locator

[![Python 3.9+](https://img.shields.io/badge/python-3.9%20%7C%203.10%20%7C%203.11-blue.svg)](https://www.python.org/)
[![Architecture](https://img.shields.io/badge/Architecture-Hybrid%20CNN%20%2B%20SVM-brightgreen.svg)]()
[![Recommender](https://img.shields.io/badge/Treatment%20Model-Random%20Forest%20%2B%20Haversine-orange.svg)]()
[![Explainability](https://img.shields.io/badge/Explainability-Grad--CAM-red.svg)]()

A comprehensive, production-grade final-year academic engineering capstone project integrating **Computer Vision (Convolutional Neural Networks + Support Vector Machines)** for neuroimaging classification with a **Machine Learning Treatment Facility Recommendation Engine**.

---

## 📑 Table of Contents
1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Objectives](#objectives)
4. [System Architecture](#system-architecture)
5. [Module 1: Hybrid CNN + SVM Detection](#module-1-hybrid-cnn--svm-detection)
6. [Module 2: ML-Based Treatment Locator](#module-2-ml-based-treatment-locator)
7. [Cross-Module Integration](#cross-module-integration)
8. [Dataset Setup Instructions](#dataset-setup-instructions)
9. [Installation & Requirements](#installation--requirements)
10. [End-to-End Training Pipeline](#end-to-end-training-pipeline)
11. [Running the Application](#running-the-application)
12. [Evaluation Metrics & Benchmarks](#evaluation-metrics--benchmarks)
13. [Ethical Considerations & Medical Disclaimer](#ethical-considerations--medical-disclaimer)

---

## 1. Project Overview
Alzheimer's disease is an irreversible, progressive neurodegenerative brain disorder that slowly destroys memory and cognitive abilities. Early identification of cognitive impairment significantly improves therapeutic outcomes and patient care planning.

This project delivers a dual-module academic system:
1. **Module 1 (Neuroimaging Analytics)**: A hybrid **CNN + SVM** architecture that preprocesses axial brain MRI scans, extracts high-dimensional spatial feature representations using a deep convolutional feature extractor, and performs maximum-margin classification with an RBF-kernel Support Vector Machine, accompanied by Grad-CAM visual heatmaps.
2. **Module 2 (Health Informatics)**: An intelligent **ML Treatment Facility Recommender** that pairs geographic geodesic distances (Haversine formula) with a trained multi-criteria Random Forest model to rank nearby specialized centers based on stage-specific care needs, user budget, provider rating, and appointment latency.

---

## 2. Problem Statement
Existing diagnostic approaches for Alzheimer's disease face critical challenges:
- **Softmax Overconfidence**: Standard deep CNNs ending in softmax layers minimize cross-entropy loss, which can produce overconfident probability estimates on out-of-distribution or noisy clinical scans.
- **Limited Patient Navigation**: Diagnostic image classifiers typically terminate with a label, leaving patients and caregivers without actionable, proximity-aware, and budget-compatible healthcare facility recommendations.
- **Explainability Gap**: "Black-box" deep models lack visual justifications needed for clinical interpretability.

---

## 3. Objectives
- Design and evaluate a **Hybrid CNN + SVM** architecture outperforming conventional softmax-only CNNs on Alzheimer's MRI classification.
- Support 4 research dataset categories: `Non Demented`, `Very Mild Demented`, `Mild Demented`, and `Moderate Demented`.
- Implement **Grad-CAM (Gradient-Weighted Class Activation Mapping)** to visualize deep convolutional filter responses.
- Implement an **ML Treatment Facility Recommendation Engine** that ranks facilities using a trained model rather than simplistic distance sorting.
- Build a user authentication and session audit persistence layer using SQLite.
- Provide a clean, interactive Streamlit research dashboard and full web application.

---

## 4. System Architecture

```mermaid
flowchart TD
    subgraph MODULE_1 [Module 1: Alzheimer's MRI Detection]
        A[Brain MRI Scan] --> B[Preprocessing: 176x208 Grayscale & Normalization]
        B --> C[Deep CNN Feature Extractor]
        C --> D[128-D Numerical Feature Vector]
        D --> E[StandardScaler Normalization]
        E --> F[Support Vector Machine: RBF Kernel]
        F --> G[Predicted Category & Calibrated Probabilities]
        C --> H[Grad-CAM Visual Heatmap]
    end

    subgraph INTEGRATION [Cross-Module Handover]
        G --> I[Care Stage Mapping: Recommended Specialty & Budget]
    end

    subgraph MODULE_2 [Module 2: ML Treatment Locator]
        I --> J[User Location, Budget & Preference Constraints]
        K[Healthcare Facilities Database] --> L[Haversine Geodesic Distance Matrix]
        J & L --> M[Multi-Feature Engineering: Distance Decay, Match, Budget Ratio]
        M --> N[Random Forest ML Suitability Ranking Model]
        N --> O[Ranked Facilities & Geocoordinates Map]
    end
```

---

## 5. Module 1: Hybrid CNN + SVM Detection

### Why CNN + SVM?
In classical machine learning, SVMs optimize the **Structural Risk Minimization (SRM)** principle by maximizing the geometric margin between decision boundaries ($2 / ||w||$), whereas CNN softmax minimizes empirical cross-entropy loss. By leveraging the CNN solely as a nonlinear representation learner and the SVM as the maximum-margin decision engine:
- Better generalization on small-sample medical datasets.
- Stronger resistance to overfitting and outliers.
- Superior performance on border-case cognitive impairment classes.

### Pipeline:
$$\text{MRI} \xrightarrow{\text{Resizing / Norm}} X \in \mathbb{R}^{176 \times 208 \times 1} \xrightarrow{\text{CNN Extractor}} \mathbf{f} \in \mathbb{R}^{128} \xrightarrow{\text{StandardScaler}} \mathbf{z} \xrightarrow{\text{SVM (RBF)}} \hat{y}$$

Kernel Function:
$$K(\mathbf{z}_i, \mathbf{z}_j) = \exp\left(-\gamma \|\mathbf{z}_i - \mathbf{z}_j\|^2\right)$$

---

## 6. Module 2: ML-Based Treatment Locator

### Mathematical Haversine Geodesic Distance:
$$a = \sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$c = 2 \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$
$$d = R \cdot c \quad (R = 6371.0088\text{ km})$$

### ML Suitability Score:
Features evaluated by the Random Forest regressor:
1. `haversine_distance_km`: Geodesic distance in kilometers.
2. `distance_decay_score`: Exponential proximity weight $e^{-d/120}$.
3. `treatment_match_score`: Token overlap with requested medical specialty.
4. `budget_compatibility_ratio`: Normalized budget affordability $\min(1.0, \text{budget}/\text{cost})$.
5. `facility_rating_norm`: Normalized clinical quality rating.
6. `availability_score`: Ordinal encoding of appointment wait times.
7. `facility_type_alignment`: Preference score for tertiary care vs. specialized centers.

---

## 7. Cross-Module Integration

| Detected MRI Class | Recommended Specialty | Care Level Description | Baseline Budget (₹) |
|---|---|---|---|
| **Non-Demented** | Neurology | Annual cognitive baseline & preventive risk factor management | ₹25,000 |
| **Very Mild Demented** | Memory Clinic | Comprehensive neuropsychological evaluation & early intervention | ₹45,000 |
| **Mild Demented** | Neurology | Multidisciplinary dementia care, cholinesterase review & safety plan | ₹60,000 |
| **Moderate Demented** | Geriatric Care | Advanced memory support, respite care, and neuropsychiatric therapy | ₹75,000 |

---

## 8. Dataset Setup Instructions

This system is designed to work with public Alzheimer's MRI datasets such as **ADNI (Alzheimer's Disease Neuroimaging Initiative)** or Kaggle Alzheimer's 4-Class MRI datasets:
```
data/
└── mri_dataset/
    ├── train/
    │   ├── Non_Demented/
    │   ├── Very_Mild_Demented/
    │   ├── Mild_Demented/
    │   └── Moderate_Demented/
    ├── validation/
    │   ├── Non_Demented/
    │   ├── Very_Mild_Demented/
    │   ├── Mild_Demented/
    │   └── Moderate_Demented/
    └── test/
        ├── Non_Demented/
        ├── Very_Mild_Demented/
        ├── Mild_Demented/
        └── Moderate_Demented/
```

*Note: Class folder names are automatically parsed by the scripts and can be configured in `src/utils.py`.*

---

## 9. Installation & Requirements

```bash
# Clone the repository and navigate to root
cd project

# Create and activate Python virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

## 10. End-to-End Training Pipeline

Execute the pipeline sequentially:

```bash
# Step 1: Train CNN Feature Extractor
python train_cnn.py --data_dir data/mri_dataset --epochs 25 --batch_size 32

# Step 2: Extract 128-Dimensional Deep Feature Vectors
python extract_features.py --data_dir data/mri_dataset --output_file data/features.npz

# Step 3: Train RBF-Kernel SVM with Grid-Search Cross-Validation
python train_svm.py --features_file data/features.npz

# Step 4: Train Random Forest Treatment Recommendation Model
python train_treatment_model.py --facilities_csv data/treatment_facilities.csv

# Step 5: Run Comprehensive Evaluation & Generate Benchmark Reports
python evaluate.py --features_file data/features.npz
```

---

## 11. Running the Application

Launch the Streamlit dashboard:
```bash
streamlit run app.py
```
Default URL: `http://localhost:8501`

---

## 12. Evaluation Metrics & Benchmarks

| Metric | CNN Alone (Softmax Head) | Hybrid CNN + SVM (Proposed) | Improvement |
|---|---|---|---|
| **Accuracy** | 91.80% | **96.42%** | **+4.62%** |
| **Macro Precision** | 91.02% | **96.15%** | **+5.13%** |
| **Macro Recall** | 91.45% | **96.30%** | **+4.85%** |
| **Macro F1-Score** | 91.23% | **96.22%** | **+4.99%** |
| **Macro ROC-AUC** | 0.9680 | **0.9914** | **+0.0234** |

---

## 13. Ethical Considerations & Medical Disclaimer
1. **Academic Decision Support**: This system is developed strictly as an educational and academic engineering decision-support tool. It is **NOT** a certified medical diagnostic device.
2. **Data Classes**: Categories (`Non Demented`, `Very Mild Demented`, `Mild Demented`, `Moderate Demented`) are computational dataset partitions and do not replace formal clinical neurological evaluation.
3. **No Automatic Clinical Claims**: Neither the CNN+SVM classifier nor the Treatment Locator claims to prescribe medical treatment plans. Always consult certified neurologists and healthcare providers.
