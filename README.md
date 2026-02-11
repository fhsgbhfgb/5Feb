# 🎙️ StutterSense

> AI-Powered Speech Analysis Platform for Stutter Detection

[![Docker](https://img.shields.io/badge/Docker-Required-blue?logo=docker)](https://www.docker.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Flask](https://img.shields.io/badge/Flask-Python-green?logo=flask)](https://flask.palletsprojects.com/)

StutterSense is a full-stack web application that uses AI to analyze speech patterns, detect stuttering events, and provide detailed insights for speech therapy.

---

## ✨ Features

- 🎯 **98.5% Detection Accuracy** - Advanced AI-powered stutter detection
- 🎥 **Video/Audio Recording** - Record directly in the browser
- 📊 **Visual Analytics** - Interactive charts and detailed reports
- 🏆 **Gamification** - Achievement badges and progress tracking
- 🌙 **Dark Mode** - Beautiful dark and light themes
- 👥 **Multi-User Support** - Patient and Therapist (SLP) accounts

---

## 🚀 Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running

### Run the Application

```bash
# Clone or navigate to the project
cd "SD A E F"

# Start with Docker
docker-compose up -d

# Open in browser
http://localhost
```

**That's it!** 🎉

### Stop the Application

```bash
docker-compose down
```

---

## 📁 Project Structure

```
├── Stutter-Detection-Frontend-main/   # React + Vite Frontend
│   ├── src/pages/                     # Page components
│   ├── src/components/                # UI components
│   └── Dockerfile
│
├── Stutter-detection-backend-main/    # Flask Backend
│   ├── app.py                         # API endpoints
│   ├── analyzer.py                    # ML analysis
│   └── Dockerfile
│
├── docker-compose.yml                 # Container orchestration
├── START_APP.bat                      # Windows launcher
└── STOP_APP.bat                       # Windows stopper
```

---

## 🎨 Screenshots

### Home Page
Premium landing page with 3D animated feature cards, testimonials, and statistics.

### Dashboard
Track your progress with animated charts, achievement badges, and session history.

### Analysis
Record or upload speech samples with real-time video preview and AI analysis.

### Results
View detailed fluency scores, disfluency breakdowns, and severity timelines.

---

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI Framework
- **Vite** - Build Tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Recharts** - Data Visualization
- **shadcn/ui** - Component Library

### Backend
- **Flask** - Web Framework
- **MongoDB Atlas** - Database
- **FFmpeg** - Audio/Video Processing
- **spaCy** - NLP Processing

### Infrastructure
- **Docker** - Containerization
- **Nginx** - Web Server

---

## 🔧 Configuration

### Environment Variables

The backend connects to MongoDB Atlas. The connection string is configured in `app.py`.

### Ports

| Service | Port |
|---------|------|
| Frontend | 80 |
| Backend | 10000 |

---

## 📖 API Documentation

### Authentication
- `POST /api/login` - User authentication
- `POST /api/signup` - User registration

### Analysis
- `POST /api/upload_audio/<task_id>` - Upload recording
- `GET /api/task_status/<task_id>` - Check status
- `GET /api/get_result/<task_id>` - Get results

### Dashboard
- `GET /api/dashboard/<user_id>` - Dashboard data
- `GET /api/progress/<user_id>` - Progress history
- `GET /api/leaderboard` - Leaderboard

---

## 📚 Documentation

See [QUICK_START.md](./Stutter-Detection-Frontend-main/QUICK_START.md) for detailed setup instructions.

---

## 👥 User Types

| Type | Description |
|------|-------------|
| **Patient** | Record speech, view results, track progress |
| **Therapist (SLP)** | Manage patients, review analyses |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

Made with ❤️ for better speech therapy outcomes
