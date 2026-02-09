# 🎯 MASTER PROMPT: StutterSense IndicConformer Integration

## Your Role

You are a senior machine learning engineer tasked with integrating **IndicConformer** ASR models into the **StutterSense** application for improved Hindi and Marathi speech recognition.

---

## 🔴 CRITICAL: First Steps

Before making ANY changes, you MUST:

1. **Analyze the complete project structure:**

```
d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F\
```

2. **Read these documentation files:**
   - `docs/PRD.md` - Product Requirements Document
   - `docs/TECHNICAL_DOCS.md` - Technical Documentation
   - `README.md` - Project overview
   - `QUICK_START.md` (in Frontend folder) - Setup guide

3. **Understand the current implementation:**
   - `Stutter-detection-backend-main/analyzer.py` - Main orchestrator
   - `Stutter-detection-backend-main/multilingual_analyzer.py` - Current Whisper-based implementation
   - `Stutter-detection-backend-main/app.py` - API routes
   - `Stutter-Detection-Frontend-main/src/pages/Results.jsx` - Results display

---

## 📋 Task Overview

### Current State

- Application uses **Whisper (via Replicate API)** for all languages
- Hindi WER: ~7.4% | Marathi WER: ~11.2%
- No GPU support in Docker
- Works but not optimal for Indian languages

### Target State

- Use **IndicConformer** for Hindi and Marathi (local GPU inference)
- Keep **Whisper** for English (fallback)
- Hindi WER: ~5.5% | Marathi WER: ~8.2%
- GPU-enabled Docker containers

---

## 🛠️ Implementation Requirements

### 1. Create GPU-enabled Docker Setup

**New file: `Stutter-detection-backend-main/Dockerfile.gpu`**

```dockerfile
FROM nvidia/cuda:12.0-runtime-ubuntu22.04

# Install Python 3.11
RUN apt-get update && apt-get install -y \
    python3.11 python3.11-venv python3-pip \
    ffmpeg libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install -r requirements.txt

# Install NeMo toolkit
RUN pip install nemo_toolkit[asr]==1.23.0

# Download IndicConformer models
RUN python3 -c "import nemo.collections.asr as nemo_asr; \
    nemo_asr.models.ASRModel.from_pretrained('ai4bharat/indicconformer_stt_hi_hybrid_rnnt_large')"
RUN python3 -c "import nemo.collections.asr as nemo_asr; \
    nemo_asr.models.ASRModel.from_pretrained('ai4bharat/indicconformer_stt_mr_hybrid_rnnt_large')"

COPY . .

CMD ["gunicorn", "app:app", "-b", "0.0.0.0:10000"]
```

### 2. Update docker-compose.yml

Add GPU support:

```yaml
services:
  backend:
    build:
      context: ./Stutter-detection-backend-main
      dockerfile: Dockerfile.gpu
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
```

### 3. Create IndicConformer Analyzer

**New file: `Stutter-detection-backend-main/indic_conformer_analyzer.py`**

Implement:

- Model loading for Hindi and Marathi
- Transcription method
- Logging for verification
- Graceful fallback if GPU unavailable

### 4. Update analyzer.py

Modify `SpeechAnalyzer` class:

- Check for GPU availability
- Route Hindi/Marathi to IndicConformer
- Route English to Whisper
- Log which model is being used

### 5. Update requirements.txt

Add:

```txt
nemo_toolkit[asr]==1.23.0
torch>=2.0.0
torchaudio>=2.0.0
```

---

## 📁 Key Files to Analyze

| Priority | File                                                      | Purpose                        |
| -------- | --------------------------------------------------------- | ------------------------------ |
| P0       | `Stutter-detection-backend-main/analyzer.py`              | Main analysis orchestrator     |
| P0       | `Stutter-detection-backend-main/multilingual_analyzer.py` | Current Whisper implementation |
| P0       | `docker-compose.yml`                                      | Container orchestration        |
| P1       | `Stutter-detection-backend-main/app.py`                   | Flask API routes               |
| P1       | `Stutter-detection-backend-main/Dockerfile`               | Current Docker config          |
| P2       | `Stutter-Detection-Frontend-main/src/pages/Results.jsx`   | Results display                |

---

## ✅ Acceptance Criteria

1. **IndicConformer Working:**
   - Hindi transcription uses `ai4bharat/indicconformer_stt_hi_hybrid_rnnt_large`
   - Marathi transcription uses `ai4bharat/indicconformer_stt_mr_hybrid_rnnt_large`
   - Models load on GPU if available

2. **Verification Logging:**
   - Clear logs showing which model is used
   - Example: `"🎯 Using IndicConformer for Hindi on cuda:0"`

3. **Fallback Behavior:**
   - If GPU unavailable, fall back to Whisper
   - If IndicConformer fails, fall back to Whisper
   - Log all fallbacks

4. **No Breaking Changes:**
   - English analysis still works
   - API response format unchanged
   - Frontend compatibility maintained

5. **Docker Builds Successfully:**
   - `docker-compose up -d --build` works
   - Backend starts without errors
   - Models pre-downloaded in image

---

## 🧪 Testing Instructions

After implementation:

1. **Build and start:**

```bash
cd "d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F"
docker-compose down
docker-compose up -d --build
docker-compose logs -f backend
```

2. **Verify model loading in logs:**

```
INFO:indic_conformer_analyzer:Loading IndicConformer for Hindi...
INFO:indic_conformer_analyzer:Model loaded on cuda:0
```

3. **Test via browser:**
   - Go to http://localhost
   - Login with test@test.com / test123
   - Navigate to Analyze
   - Select Hindi language
   - Record/upload audio
   - Check backend logs for model info

4. **Verify results page shows:**
   - Actual fluency score (not 78)
   - Language badge: "🇮🇳 Hindi (हिंदी)"
   - Transcription in Hindi

---

## 🚨 Important Notes

1. **GPU Requirement:** If you don't have an NVIDIA GPU, implement the code but test with Whisper fallback.

2. **Model Size:** IndicConformer models are ~2GB each. Docker image will be large (~10GB).

3. **NeMo Compatibility:** Use nemo_toolkit version 1.23.0 for stability.

4. **Don't Break Existing Features:**
   - Keep Whisper for English
   - Maintain API compatibility
   - Results page should work without changes

5. **Logging is Critical:** Add detailed logs so we can verify which model is processing each request.

---

## 📚 Reference Documentation

- IndicConformer: https://huggingface.co/ai4bharat
- NeMo ASR: https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/stable/asr/intro.html
- NVIDIA Container Toolkit: https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/

---

## 🎬 Start Here

1. Run this command to see the full project structure:

```
dir /s /b "d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F"
```

2. Read `docs/PRD.md` and `docs/TECHNICAL_DOCS.md`

3. Analyze `analyzer.py` and `multilingual_analyzer.py`

4. Begin implementation!

---

**Good luck! 🚀**
