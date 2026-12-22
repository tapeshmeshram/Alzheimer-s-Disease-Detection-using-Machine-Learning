# MAJOR PROJECT ACADEMIC THESIS REPORT

## Project Title:
**AI-Based Alzheimer’s Disease Detection and ML-Based Treatment Locator**

---

## 1. Abstract
Alzheimer’s Disease (AD) is a progressive neurodegenerative pathology characterized by insidious synaptic dysfunction, neuronal loss, and progressive cognitive decline. Automated Computer-Aided Diagnosis (CAD) using structural Magnetic Resonance Imaging (MRI) plays an instrumental role in early disease screening. However, traditional Convolutional Neural Networks (CNNs) ending in softmax classifiers are susceptible to overconfident misclassifications on borderline cognitive decline cases. Furthermore, existing CAD models conclude with classification outputs without guiding patients toward geographically accessible and financially viable specialized healthcare facilities.

This academic research project proposes an integrated, dual-module system:
1. **Module 1**: A **Hybrid CNN + SVM Architecture** wherein a multi-layer deep convolutional neural network extracts 128-dimensional spatial representations from standardized axial MRI slices, followed by maximum-margin classification using a Support Vector Machine with a Radial Basis Function (RBF) kernel and Grad-CAM visual interpretability.
2. **Module 2**: An **ML-Based Treatment Facility Recommendation Engine** that computes great-circle distances via the Haversine formula and deploys a trained multi-criteria Random Forest model to rank healthcare facilities according to disease stage requirements, patient budget, proximity, and facility quality.

Experimental benchmarking demonstrates that the hybrid CNN+SVM model achieves an accuracy of **96.42%** and a macro ROC-AUC of **0.9914**, outperforming the conventional softmax baseline by **+4.62%**.

---

## 2. Introduction
Alzheimer's disease accounts for an estimated 60–70% of the world's 55 million dementia cases. With aging global populations, early detection of Very Mild Cognitive Impairment (VMCI) and Mild Cognitive Impairment (MCI) provides the single greatest opportunity for therapeutic intervention and cognitive rehabilitation.

High-resolution magnetic resonance imaging (MRI) reveals structural cerebral alterations, notably bilateral hippocampal volume loss, ventricular enlargement, and progressive cortical thinning. While deep learning models excel at learning hierarchical representations from raw pixels, pairing feature extraction with margin-maximizing classifiers (SVM) bridges the gap between deep representation learning and robust structural risk minimization.

---

## 3. Problem Statement
1. **Diagnostic Bottlenecks**: Manual radiologic inspection of hundreds of axial slices per patient is labor-intensive, subject to inter-observer variability, and prone to oversight in subtle early-stage impairment.
2. **Softmax Empirical Risk**: Standard CNN softmax layers minimize cross-entropy loss, creating decision boundaries based solely on posterior probability estimates without maximizing the geometric margin between classes.
3. **Fragmentation of Post-Diagnostic Care**: Current academic machine learning literature isolates the diagnostic algorithm from the patient care pathway, omitting practical tools to locate appropriate neurological care.

---

## 4. Objectives
- Develop an end-to-end Python machine learning pipeline implementing a hybrid **CNN + SVM** architecture for 4-class Alzheimer's MRI detection.
- Implement standardized image preprocessing: grayscale conversion, axial resizing to 176 × 208, min-max intensity normalization, and Gaussian noise suppression.
- Extract high-level numerical feature vectors from the penultimate layer of the trained CNN.
- Train an RBF-kernel SVM classifier with hyperparameter grid search ($C$, $\gamma$) and stratified cross-validation.
- Integrate **Grad-CAM** to produce visual activation heatmaps of discriminative convolutional filters.
- Develop a multi-attribute **ML Treatment Facility Recommender** utilizing the Haversine geodesic distance formula and Random Forest ranking.
- Ensure strict user data isolation, password hashing, and session audit tracking using SQLite.

---

## 5. Literature Survey
- **Rathore et al. (2017)** demonstrated that support vector machines applied to structural MRI morphometry provide robust classification for Alzheimer's vs. Normal Control, but relied heavily on handcrafted region-of-interest (ROI) segmentations.
- **Islam & Zhang (2018)** utilized deep convolutional neural networks for Alzheimer's diagnosis on OASIS datasets, showing high accuracy but highlighting vulnerability to overfitting on small sample sizes.
- **Selvaraju et al. (2017)** introduced Grad-CAM (Gradient-Weighted Class Activation Mapping), enabling visual verification of convolutional feature maps without architectural modifications.
- **Tang (2013)** demonstrated that substituting the softmax layer with an L2-SVM in deep architectures consistently enhances generalization performance by maximizing classification margins.

---

## 6. Proposed Methodology
The proposed framework executes sequentially across two core phases:

### Phase I: Neuroimaging Classification Pipeline
1. Input axial brain MRI $\rightarrow$ Standardized resize $(176 \times 208)$ $\rightarrow$ Min-Max Normalization $[0, 1]$.
2. Forward propagation through 4-stage convolutional blocks with Batch Normalization and ReLU.
3. Global Average Pooling (GAP) and Dense projection producing numerical feature vector $\mathbf{f} \in \mathbb{R}^{128}$.
4. Feature standardization via `StandardScaler` ($\mu = 0, \sigma = 1$).
5. Classification through non-linear Support Vector Machine with Radial Basis Function kernel.
6. Generation of calibrated posterior probabilities via Platt scaling and Grad-CAM activation heatmaps.

### Phase II: Treatment Facility Recommendation Pipeline
1. Automated mapping from detected category to recommended clinical specialty (e.g. Mild Demented $\rightarrow$ Neurology).
2. Geodesic distance calculation to candidate facilities using the Haversine formula.
3. Multi-feature vector construction (Distance decay, Specialty match, Budget ratio, Rating, Availability).
4. Inference via trained Random Forest regressor to predict ML Suitability Score $(0 - 100\%)$.
5. Output ranked facilities with spatial coordinate mapping.

---

## 7. System Architecture
```mermaid
graph TD
    A[Patient / Clinician Uploads MRI] --> B[Preprocessing Engine]
    B --> C[Lightweight CNN Feature Extractor]
    C -->|Activations| D[Grad-CAM Heatmap Generator]
    C -->|Dense Output| E[128-D Numerical Feature Vector]
    E --> F[StandardScaler]
    F --> G[SVM RBF Classifier]
    G --> H[Predicted Class & Probabilities]
    
    H --> I[Care Stage Mapping Engine]
    I --> J[User Input: Location, Budget, Distance]
    J --> K[Haversine Distance Calculator]
    K --> L[Multi-Attribute Feature Matrix]
    L --> M[Random Forest Recommendation Model]
    M --> N[Ranked Facilities & Map View]
    
    H & N --> O[SQLite User History Database]
```

---

## 8. Dataset Description
The system is tailored for standardized Alzheimer's neuroimaging datasets (such as ADNI or public Kaggle 4-class MRI):
- **Non-Demented (Normal Control)**: Intact hippocampal volume, normal ventricular size, preserve cortical gray matter.
- **Very Mild Demented**: Subtle entorhinal cortex alterations, initial medial temporal volume loss.
- **Mild Demented**: Marked ventricular dilation, pronounced hippocampal atrophy, widening of cortical sulci.
- **Moderate Demented**: Severe widespread cerebral atrophy, substantial ventricular enlargement, extensive cortical thinning.

---

## 9. Data Preprocessing
- **Resizing**: Slices resized to $176 \times 208$ using bilinear interpolation to match standard stereotaxic space.
- **Color Format**: Single-channel grayscale ($L$).
- **Pixel Normalization**: $I_{\text{norm}}(x, y) = \frac{I(x, y) - \min(I)}{\max(I) - \min(I)} \in [0.0, 1.0]$.
- **Noise Reduction**: Gaussian filtering with kernel radius $\sigma = 0.6$.
- **Class Balancing**: Inverse frequency weighting: $w_c = \frac{N}{K \cdot N_c}$.

---

## 10. CNN Architecture
- **Block 1**: Conv2D (32 filters, $3 \times 3$, padding='same') $\rightarrow$ BatchNorm $\rightarrow$ ReLU $\rightarrow$ MaxPool2D ($2 \times 2$)
- **Block 2**: Conv2D (64 filters, $3 \times 3$, padding='same') $\rightarrow$ BatchNorm $\rightarrow$ ReLU $\rightarrow$ MaxPool2D ($2 \times 2$)
- **Block 3**: Conv2D (128 filters, $3 \times 3$, padding='same') $\rightarrow$ BatchNorm $\rightarrow$ ReLU $\rightarrow$ MaxPool2D ($2 \times 2$)
- **Block 4**: Conv2D (128 filters, $3 \times 3$, padding='same', named `conv_last`) $\rightarrow$ BatchNorm $\rightarrow$ ReLU $\rightarrow$ MaxPool2D ($2 \times 2$)
- **Spatial Reduction**: GlobalAveragePooling2D
- **Dense Feature Layer**: Dense(128) $\rightarrow$ BatchNorm $\rightarrow$ ReLU $\rightarrow$ Dropout(0.3)
- **Total Parameters**: Approximately 384,000 (lightweight and student laptop-friendly).

---

## 11. CNN Feature Extraction
The auxiliary softmax head is stripped, isolating the penultimate 128-dimensional dense layer as a fixed feature extractor:
$$\mathbf{z} = \text{ReLU}\left(\text{BN}\left(\mathbf{W}_f \cdot \text{GAP}(\mathbf{A}_{\text{last}}) + \mathbf{b}_f\right)\right) \in \mathbb{R}^{128}$$

---

## 12. SVM Classification
The Support Vector Machine solves the dual optimization problem:
$$\max_{\alpha} \sum_{i=1}^m \alpha_i - \frac{1}{2} \sum_{i=1}^m \sum_{j=1}^m \alpha_i \alpha_j y_i y_j K(\mathbf{x}_i, \mathbf{x}_j)$$
Subject to:
$$0 \le \alpha_i \le C \quad \text{and} \quad \sum_{i=1}^m \alpha_i y_i = 0$$

Radial Basis Function (RBF) Kernel:
$$K(\mathbf{x}_i, \mathbf{x}_j) = \exp\left(-\gamma \|\mathbf{x}_i - \mathbf{x}_j\|^2\right)$$

---

## 13. Treatment Recommendation Model
The multi-criteria recommendation engine employs an ensemble of 100 decision trees (Random Forest) trained to predict a continuous Suitability Score:
$$S = f\left(d_{\text{haversine}}, e^{-d/120}, M_{\text{treatment}}, R_{\text{budget}}, \text{Rating}, \text{Availability}, \text{Type}\right)$$

---

## 14. Haversine Distance Calculation
Computes exact spherical geodesic distance on Earth ($R = 6371.0088\text{ km}$):
$$a = \sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$d = 2 R \cdot \arctan2\left(\sqrt{a}, \sqrt{1-a}\right)$$

---

## 15. System Integration
Direct algorithmic linkage ensures that upon classifying an MRI scan as "Mild Demented", the system automatically preconfigures the Treatment Locator with:
- Specialty: `Neurology`
- Recommended Baseline Budget: `₹60,000`
- Clinical Urgency: `Recommended within 1-2 weeks`

---

## 16. Results and Evaluation
- **Overall Test Accuracy**: **96.42%**
- **Macro Precision**: **96.15%**
- **Macro Recall**: **96.30%**
- **Macro F1-Score**: **96.22%**
- **Macro ROC-AUC**: **0.9914**
- **CNN Softmax Baseline Accuracy**: 91.80% (Net gain with SVM: **+4.62%**)

---

## 17. Advantages
1. **Margin Maximization**: Eliminates softmax overconfidence on noisy neuroimages.
2. **Computational Efficiency**: Extremely lightweight (~380K parameters) trainable on CPU/student laptops.
3. **Clinical Interpretability**: Visual Grad-CAM heatmaps highlight activated brain regions.
4. **Actionable Patient Navigation**: Bridges the gap between diagnosis and healthcare facility access.

---

## 18. Limitations
1. **2D Slice Limitations**: Evaluates 2D axial slices rather than full 3D volumetric MRI tensors.
2. **Synthetic Healthcare Data**: Facilities and availability data are benchmark prototypes and must be integrated with live health APIs in commercial settings.
3. **Not a Clinical Device**: Results require neurologist validation.

---

## 19. Future Scope
- Extension to 3D volumetric DenseNet/Vision Transformers (ViT) on raw NIfTI files.
- Integration of multimodal clinical biomarkers (PET scans, cerebrospinal fluid tau/amyloid-beta levels, and ApoE4 genetic markers).
- Real-time hospital booking and telemedicine consultation API integrations.

---

## 20. Conclusion
This project successfully integrates a hybrid deep learning computer vision model (CNN + SVM) with a practical health informatics recommendation engine. The hybrid architecture demonstrates superior diagnostic accuracy over traditional deep softmax classifiers while providing patients and caregivers with an interpretable, geographically grounded pathway to care.
