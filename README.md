# RetinaGuard AI

An AI-powered ophthalmic screening web application for multi-class retinal fundus image analysis (**Cataract**, **Diabetic Retinopathy**, **Glaucoma**, and **Normal / Healthy Retina**), featuring explainable **Grad-CAM** heatmaps, **CLAHE** vessel enhancement, confidence-aware risk triage, screening history persistence, and downloadable clinical **PDF reports**.
## Live Backend & Model Training Notebook
- **Google Colab (PyTorch DenseNet121 + FastAPI):** [Open in Google Colab](https://colab.research.google.com/drive/1csfF6ejZeDWiRjllj4jmvNXU-uRaDdip?usp=sharing)
## Dataset
* **Dataset Name:** Eye Diseases Classification (4 classes: Cataract, Diabetic Retinopathy, Glaucoma, Normal — 4,217 images)
* **Source:** Kaggle (`gunavenkatdoddi/eye-diseases-classification`)
* **Link:** https://www.kaggle.com/datasets/gunavenkatdoddi/eye-diseases-classification
## Tech Stack
- **React 18 + Vite**
- **Tailwind CSS v4**
- **React Router v7**
- **Recharts** (multi-class probability distribution bar chart)
- **Lucide Icons**
- **jsPDF** (client-side clinical PDF report export)

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Connecting Your Python Backend (FastAPI / Flask + PyTorch DenseNet121)

The frontend is decoupled via a single service layer in **`src/services/api.js`**.

1. Open `src/services/api.js`.
2. Update `API_BASE_URL` to your deployed or local server URL (or set `VITE_API_BASE_URL` in `.env`):
   ```js
   export const API_BASE_URL = 'http://localhost:8000';
   export const USE_MOCK_FALLBACK = false;
   ```
3. Implement the `POST /predict` endpoint accepting `multipart/form-data` (`file`, optional `patient_name`, optional `patient_age`) and returning JSON:
   ```json
   {
     "prediction": "Diabetic Retinopathy",
     "confidence": 94.8,
     "probabilities": {
       "Cataract": 1.9,
       "Diabetic Retinopathy": 94.8,
       "Glaucoma": 2.1,
       "Normal": 1.2
     },
     "risk_level": "HIGH",
     "gradcam_image": "data:image/png;base64,...",
     "clahe_image": "data:image/png;base64,..."
   }
   ```

## Model & Research Team
- **Architecture:** DenseNet121 (Transfer Learning, PyTorch) + Grad-CAM + LAB-space CLAHE
- **Dataset:** 4,217 balanced Kaggle retinal fundus images (70% train / 15% validation / 15% test)
- **Metrics:** 94.30% validation accuracy • 93.53% unseen test accuracy • 100% DR recall
- **Team:** Ayesha Javeed (`FA23-BSCS-483`) & Sobia Ibrahim (`FA23-BSCS-481`)

> **Disclaimer:** RetinaGuard AI is an academic & screening-support tool intended solely for preliminary informational use and is not a substitute for professional medical diagnosis.
