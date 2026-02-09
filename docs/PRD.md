# StutterSense - Product Requirements Document (PRD)

## 1. Executive Summary

**Product Name:** StutterSense  
**Version:** 2.0 (Multilingual Enhancement)  
**Last Updated:** January 23, 2026

StutterSense is an AI-powered speech analysis platform that detects stuttering patterns in speech recordings. The platform serves patients with speech disfluencies and Speech-Language Pathologists (SLPs) who treat them.

---

## 2. Product Vision

Transform StutterSense into the **state-of-the-art multilingual stutter detection platform** with:

- Support for English, Hindi (हिंदी), and Marathi (मराठी)
- Clinical-grade accuracy using IndicConformer for Indian languages
- Premium UI/UX with gamification and real-time feedback
- Research-grade analytics for SLPs

---

## 3. Current State

### 3.1 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
│  Port: 80 | Nginx | Tailwind CSS | Framer Motion            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND (Flask)                         │
│  Port: 10000 | Gunicorn | MongoDB Atlas                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   SPEECH ANALYSIS                            │
│  Whisper (via Replicate API) | Language-specific patterns   │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Tech Stack

| Component        | Technology                                                       |
| ---------------- | ---------------------------------------------------------------- |
| Frontend         | React 18, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts |
| Backend          | Flask, Gunicorn, Python 3.11                                     |
| Database         | MongoDB Atlas                                                    |
| Speech-to-Text   | Whisper (via Replicate API)                                      |
| Containerization | Docker, Docker Compose                                           |
| Audio Processing | FFmpeg, librosa, soundfile                                       |

### 3.3 Current Features

| Feature                           | Status                     |
| --------------------------------- | -------------------------- |
| User authentication (Patient/SLP) | ✅ Complete                |
| Video/Audio recording             | ✅ Complete                |
| File upload analysis              | ✅ Complete                |
| Fluency score calculation         | ✅ Complete                |
| Stutter event detection           | ✅ Complete                |
| Dashboard with statistics         | ✅ Complete                |
| Achievement badges                | ✅ Complete                |
| English language support          | ✅ Complete                |
| Hindi language support            | ⚠️ Via Whisper (7.4% WER)  |
| Marathi language support          | ⚠️ Via Whisper (11.2% WER) |
| IndicConformer integration        | ❌ Not implemented         |

---

## 4. Requirements

### 4.1 Functional Requirements

#### FR-1: IndicConformer Integration

- **Priority:** P0 (Critical)
- **Description:** Implement IndicConformer ASR model for Hindi and Marathi transcription
- **Acceptance Criteria:**
  - Hindi WER < 6%
  - Marathi WER < 9%
  - Model loads within 30 seconds
  - Graceful fallback to Whisper if GPU unavailable

#### FR-2: Hybrid Model Architecture

- **Priority:** P0 (Critical)
- **Description:** Use IndicConformer for Hindi/Marathi, Whisper for English
- **Acceptance Criteria:**
  - Automatic language detection
  - Model routing based on detected language
  - Clear logging of which model is used

#### FR-3: GPU Support in Docker

- **Priority:** P0 (Critical)
- **Description:** Enable NVIDIA GPU support in Docker containers
- **Acceptance Criteria:**
  - Docker container detects GPU
  - CUDA libraries available
  - NeMo toolkit loads models to GPU

#### FR-4: Results Verification

- **Priority:** P1 (High)
- **Description:** Ensure actual analysis results display (not mock data)
- **Acceptance Criteria:**
  - Results page shows real fluency scores
  - Language badge displays detected language
  - No fallback to mock data when actual data exists

### 4.2 Non-Functional Requirements

| Requirement              | Target                           |
| ------------------------ | -------------------------------- |
| Transcription latency    | < 10 seconds for 30-second audio |
| GPU VRAM usage           | < 6GB                            |
| Docker image size        | < 10GB                           |
| Model accuracy (Hindi)   | > 94%                            |
| Model accuracy (Marathi) | > 91%                            |

---

## 5. Technical Specifications

### 5.1 IndicConformer Models

| Language | Model ID                                            | WER  | Size |
| -------- | --------------------------------------------------- | ---- | ---- |
| Hindi    | `ai4bharat/indicconformer_stt_hi_hybrid_rnnt_large` | 5.5% | ~2GB |
| Marathi  | `ai4bharat/indicconformer_stt_mr_hybrid_rnnt_large` | 8.2% | ~2GB |

### 5.2 Required Dependencies

```txt
nemo_toolkit[asr]==1.23.0
torch>=2.0.0
torchaudio>=2.0.0
omegaconf>=2.3.0
hydra-core>=1.3.0
pytorch-lightning>=2.0.0
```

### 5.3 Docker GPU Requirements

```yaml
# docker-compose.yml
services:
  backend:
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
```

---

## 6. File Structure

```
SD A E F/
├── docker-compose.yml              # Container orchestration
├── README.md                       # Project documentation
│
├── Stutter-Detection-Frontend-main/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Landing page
│   │   │   ├── Login.jsx          # Authentication
│   │   │   ├── Signup.jsx         # Registration
│   │   │   ├── Analyze.jsx        # Recording/upload
│   │   │   ├── Results.jsx        # Analysis results
│   │   │   └── Dashboard.jsx      # User dashboard
│   │   ├── components/
│   │   │   ├── Header.jsx         # Navigation
│   │   │   └── Layout.jsx         # Page layout
│   │   └── contexts/
│   │       ├── AuthContext.jsx    # Auth state
│   │       └── ThemeContext.jsx   # Theme state
│   └── Dockerfile
│
├── Stutter-detection-backend-main/
│   ├── app.py                      # Flask API routes
│   ├── analyzer.py                 # Main analysis orchestrator
│   ├── multilingual_analyzer.py    # Whisper-based analysis (current)
│   ├── src/
│   │   ├── audio/
│   │   │   └── transcription_analyzer.py
│   │   ├── utils/
│   │   │   └── audio_utils.py
│   │   └── visualization/
│   │       └── speech_visualizer.py
│   ├── requirements.txt
│   ├── .env                        # Environment variables
│   └── Dockerfile
```

---

## 7. API Endpoints

| Method | Endpoint                      | Description           |
| ------ | ----------------------------- | --------------------- |
| POST   | `/api/login`                  | User authentication   |
| POST   | `/api/signup`                 | User registration     |
| POST   | `/api/upload_audio/<task_id>` | Upload recording      |
| GET    | `/api/task_status/<task_id>`  | Check analysis status |
| GET    | `/api/get_result/<task_id>`   | Get analysis results  |
| GET    | `/api/dashboard/<user_id>`    | User dashboard data   |
| GET    | `/api/slps`                   | List SLPs             |
| GET    | `/api/tasks`                  | List user tasks       |

---

## 8. Success Metrics

| Metric                         | Current | Target  |
| ------------------------------ | ------- | ------- |
| Hindi transcription accuracy   | 92.6%   | > 94%   |
| Marathi transcription accuracy | 88.8%   | > 91%   |
| Analysis latency               | 15-20s  | < 10s   |
| User satisfaction              | N/A     | > 4.5/5 |

---

## 9. Risks & Mitigations

| Risk                    | Impact | Mitigation              |
| ----------------------- | ------ | ----------------------- |
| No GPU available        | High   | Fallback to Whisper API |
| Large Docker image      | Medium | Multi-stage builds      |
| NeMo compatibility      | Medium | Pin versions            |
| Model download failures | Low    | Cache models in image   |

---

## 10. Timeline

| Phase          | Duration | Tasks                         |
| -------------- | -------- | ----------------------------- |
| Setup          | 1 day    | GPU Docker, NeMo installation |
| Implementation | 2 days   | IndicConformer integration    |
| Testing        | 1 day    | Accuracy verification         |
| Optimization   | 1 day    | Performance tuning            |

---

## 11. Contacts

- **Project Owner:** [Your Name]
- **Repository:** Local (`d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F`)
