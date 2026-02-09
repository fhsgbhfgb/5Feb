# StutterSense - Technical Documentation

## 1. System Architecture

### 1.1 Overview

StutterSense is a containerized web application for AI-powered stutter detection. It consists of:

```
┌────────────────────────────────────────────────────────────────────┐
│                         Docker Compose                              │
├─────────────────────────────┬──────────────────────────────────────┤
│                             │                                       │
│  ┌───────────────────────┐  │  ┌─────────────────────────────────┐ │
│  │   FRONTEND            │  │  │         BACKEND                 │ │
│  │   React + Vite        │  │  │         Flask + Gunicorn        │ │
│  │   Nginx (Port 80)     │──┴──│         Port 10000              │ │
│  │                       │     │                                 │ │
│  │   - Login/Signup      │     │   - REST API                    │ │
│  │   - Recording         │     │   - Audio Processing            │ │
│  │   - Results Display   │     │   - Speech Analysis             │ │
│  │   - Dashboard         │     │   - MongoDB Integration         │ │
│  └───────────────────────┘     └─────────────────────────────────┘ │
│                                              │                      │
└──────────────────────────────────────────────┼──────────────────────┘
                                               │
                               ┌───────────────▼───────────────┐
                               │       External Services        │
                               │                                │
                               │  • MongoDB Atlas (Database)    │
                               │  • Replicate API (Whisper)     │
                               └────────────────────────────────┘
```

### 1.2 Data Flow

```
User Records Speech
        │
        ▼
┌───────────────────┐
│  Frontend         │
│  (Video/Audio)    │
└─────────┬─────────┘
          │ POST /api/upload_audio/<task_id>
          ▼
┌───────────────────┐
│  Backend          │
│  - Save file      │
│  - Create task    │
└─────────┬─────────┘
          │ Background Thread
          ▼
┌───────────────────────────────────────────┐
│  Speech Analyzer                           │
│  ┌─────────────────────────────────────┐  │
│  │  1. Load Audio (librosa)            │  │
│  │  2. Preprocess (noise reduction)    │  │
│  │  3. Transcribe (Whisper/IndicConf)  │  │
│  │  4. Detect Stutters                 │  │
│  │  5. Calculate Fluency Score         │  │
│  │  6. Generate Visualization          │  │
│  └─────────────────────────────────────┘  │
└─────────┬─────────────────────────────────┘
          │ Update MongoDB
          ▼
┌───────────────────┐
│  Results Ready    │
│  status=completed │
└───────────────────┘
          │
          ▼
┌───────────────────┐
│  Frontend Polls   │
│  GET /api/task_status/<task_id>
│  GET /api/get_result/<task_id>
└───────────────────┘
```

---

## 2. Backend Components

### 2.1 File Structure

```
Stutter-detection-backend-main/
├── app.py                          # Flask application & routes
├── analyzer.py                     # Main SpeechAnalyzer class
├── multilingual_analyzer.py        # Whisper-based transcription
├── requirements.txt                # Python dependencies
├── Dockerfile                      # Container definition
├── .env                            # Environment variables
│
└── src/
    ├── audio/
    │   └── transcription_analyzer.py   # Detailed transcription analysis
    ├── utils/
    │   └── audio_utils.py              # Audio loading/preprocessing
    └── visualization/
        └── speech_visualizer.py        # Waveform visualization
```

### 2.2 Key Classes

#### SpeechAnalyzer (analyzer.py)

Main orchestrator for speech analysis.

```python
class SpeechAnalyzer:
    def __init__(self, language: str = None):
        self.transcriber = TranscriptionAnalyzer()
        self.multilingual = MultilingualStutterAnalyzer()
        self.visualizer = SpeechVisualizer()

    def analyze_audio_file(self, file_path: str, language: str = None) -> dict:
        """
        Performs complete analysis:
        1. Load and preprocess audio
        2. Run multilingual transcription
        3. Detect stutter events
        4. Calculate fluency score
        5. Generate visualizations

        Returns:
            {
                "transcription": str,
                "language": str,  # "en", "hi", "mr"
                "fluency_score": float,
                "severity": str,
                "stuttering_events": list,
                "disfluency_types": dict,
                "visualization": str (base64)
            }
        """
```

#### MultilingualStutterAnalyzer (multilingual_analyzer.py)

Handles transcription and stutter detection for all languages.

```python
class MultilingualStutterAnalyzer:
    # Language-specific filler patterns
    FILLER_PATTERNS = {
        "en": ["uh", "um", "er", "ah", "like", "you know"],
        "hi": ["अं", "उम", "हां", "मतलब", "तो", "बस"],
        "mr": ["अं", "उम", "हां", "म्हणजे", "तर", "बस"],
    }

    def transcribe_audio(self, audio_data, sample_rate, language=None):
        """Calls Whisper via Replicate API"""

    def analyze_audio(self, audio_data, sample_rate, language=None):
        """
        Complete analysis pipeline:
        1. Transcribe using appropriate model
        2. Detect fillers (language-specific)
        3. Detect repetitions
        4. Detect prolongations
        5. Detect blocks (pauses)
        6. Calculate fluency score
        """
```

### 2.3 API Routes (app.py)

| Route                         | Method | Description              |
| ----------------------------- | ------ | ------------------------ |
| `/health`                     | GET    | Health check             |
| `/api/login`                  | POST   | Authenticate user        |
| `/api/signup`                 | POST   | Register user            |
| `/api/upload_audio/<task_id>` | POST   | Upload and process audio |
| `/api/task_status/<task_id>`  | GET    | Get task status          |
| `/api/get_result/<task_id>`   | GET    | Get analysis results     |
| `/api/dashboard/<user_id>`    | GET    | Get dashboard data       |
| `/api/tasks`                  | GET    | List tasks               |
| `/api/slps`                   | GET    | List SLPs                |

### 2.4 Database Schema (MongoDB)

```javascript
// users collection
{
  _id: ObjectId,
  name: string,
  email: string,
  password: string (bcrypt hashed),
  userType: "patient" | "slp",
  createdAt: datetime,
  lastLogin: datetime
}

// tasks collection
{
  task_id: string,
  user_id: string,
  status: "processing" | "completed" | "failed",
  timestamp: datetime,
  video_url: string,
  results: {
    transcription: string,
    language: string,
    fluency_score: number,
    stuttering_events: array,
    disfluency_types: object,
    visualization: string (base64)
  },
  patient: {
    name: string,
    email: string,
    age: number,
    gender: string
  }
}
```

---

## 3. Frontend Components

### 3.1 File Structure

```
Stutter-Detection-Frontend-main/
├── src/
│   ├── main.jsx                    # Entry point
│   ├── App.jsx                     # Router setup
│   │
│   ├── pages/
│   │   ├── Home.jsx               # Landing page
│   │   ├── Login.jsx              # Authentication
│   │   ├── Signup.jsx             # Registration
│   │   ├── Analyze.jsx            # Recording interface
│   │   ├── Results.jsx            # Analysis results
│   │   └── Dashboard.jsx          # User statistics
│   │
│   ├── components/
│   │   ├── Header.jsx             # Navigation bar
│   │   ├── Layout.jsx             # Page wrapper
│   │   └── ui/                    # shadcn/ui components
│   │
│   ├── contexts/
│   │   ├── AuthContext.jsx        # Authentication state
│   │   └── ThemeContext.jsx       # Theme management
│   │
│   └── lib/
│       └── utils.js               # Utility functions
│
├── index.html
├── vite.config.js
├── tailwind.config.js
└── Dockerfile
```

### 3.2 Key Pages

#### Results.jsx

Displays analysis results with:

- Animated fluency score circle
- Language badge (English/Hindi/Marathi)
- Stutter events table
- Charts (bar, pie, line)
- Severity indicators

**Important Logic:**

```javascript
// FIXED: Only use mock data in demo mode
const isDemo = !taskId;
const displayResults = isDemo ? mockResults : results;
const showLoading =
  !isDemo && (isLoading || (!results && taskStatus !== "completed"));
```

#### Analyze.jsx

Recording interface with:

- Video/Audio recording
- File upload
- Language selection (English/Hindi/Marathi)
- Sentences to read
- Step-by-step wizard

---

## 4. Current Stutter Detection Logic

### 4.1 Stutter Types Detected

| Type             | Description               | Detection Method              |
| ---------------- | ------------------------- | ----------------------------- |
| **Repetition**   | Repeating words or sounds | Regex pattern matching        |
| **Prolongation** | Extended sounds           | Character repetition analysis |
| **Block**        | Silent pauses mid-speech  | Silence detection in audio    |
| **Interjection** | Filler words              | Language-specific word list   |

### 4.2 Fluency Score Calculation

```python
def calculate_fluency_score(self, result):
    total_words = len(result.text.split())

    # Weighted stutter count
    weighted_stutters = (
        len(result.fillers) * 0.5 +       # Fillers are less severe
        len(result.repetitions) * 1.0 +    # Repetitions moderate
        len(result.prolongations) * 1.2 +  # Prolongations more severe
        len(result.blocks) * 1.5           # Blocks most severe
    )

    stutter_percentage = (weighted_stutters / total_words) * 100
    fluency_score = max(0, min(100, 100 - stutter_percentage * 5))

    # Severity classification
    if fluency_score >= 80: severity = "Mild"
    elif fluency_score >= 60: severity = "Moderate"
    else: severity = "Severe"

    return fluency_score, severity
```

---

## 5. Environment Configuration

### 5.1 Backend (.env)

```env
# Stutter-detection-backend-main/.env
REPLICATE_API_TOKEN=r8_your_token_here
MONGODB_URI=mongodb+srv://admin:admin@stutterdb.hdvzwzs.mongodb.net/
```

### 5.2 Docker Compose

```yaml
version: "3.8"

services:
  backend:
    build:
      context: ./Stutter-detection-backend-main
    ports:
      - "10000:10000"
    environment:
      - PYTHONUNBUFFERED=1
    volumes:
      - ./Stutter-detection-backend-main/.env:/app/.env

  frontend:
    build:
      context: ./Stutter-Detection-Frontend-main
    ports:
      - "80:80"
    depends_on:
      - backend
```

---

## 6. Running the Project

### 6.1 Quick Start

```bash
# Navigate to project root
cd "d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F"

# Start containers
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

### 6.2 Access Points

| Service      | URL                           |
| ------------ | ----------------------------- |
| Frontend     | http://localhost              |
| Backend API  | http://localhost:10000        |
| Health Check | http://localhost:10000/health |

### 6.3 Test Credentials

| Email         | Password | Type    |
| ------------- | -------- | ------- |
| test@test.com | test123  | Patient |
| slp@test.com  | test123  | SLP     |

---

## 7. Known Issues & Limitations

1. **Whisper Accuracy:** Current Whisper-based transcription has ~7% WER for Hindi (vs ~5.5% for IndicConformer)
2. **No GPU Support:** Docker is configured for CPU only
3. **API Dependency:** Relies on Replicate API for transcription
4. **Model Loading:** No on-premise model support

---

## 8. Improvement Opportunities

1. **IndicConformer Integration:** Lower WER for Hindi/Marathi
2. **GPU Docker Support:** Faster inference
3. **Local Model Hosting:** Remove API dependency
4. **Real-time Analysis:** Stream audio processing
5. **More Languages:** Add Tamil, Telugu, Bengali support
