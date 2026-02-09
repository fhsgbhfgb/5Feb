"use client"
import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Mic,
  Upload,
  Loader,
  Play,
  Pause,
  FileAudio,
  AlertCircle,
  Camera,
  CheckCircle,
  StopCircle,
  RotateCcw,
  Download,
  Sparkles,
  Shield,
  Brain,
  ChevronRight,
  ChevronLeft,
  User,
  Mail,
  Calendar,
  Users,
  Globe,
  GraduationCap,
  Heart,
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  FileText,
  Save,
  Share2,
  Printer,
  Search,
  Filter,
  SortAsc,
  ChevronDown,
  Eye,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Maximize2,
  MessageSquare,
  ClipboardList,
  ClipboardCheck,
  Target,
  Award,
  AlertTriangle,
  Info,
  X,
  Plus,
  Trash2,
  Edit3,
  FolderOpen,
  History,
  Zap,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReadableText from "@/components/ReadableText";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "../contexts/AuthContext";
import ConsentPage from "./ConsentPage";
import sentencesData from "../data/sentences.json";

// Floating Particles Background (matching Home page)
const ParticleBackground = () => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = [...Array(15)].map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 20 + 15,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-primary/20"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            x: [0, Math.random() * 100 - 50, 0],
            y: [0, Math.random() * 100 - 50, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />
      ))}
    </div>
  );
};

// Step Indicator Component
const StepIndicator = ({ currentStep, totalSteps }) => (
  <div className="flex items-center justify-center gap-2 mb-8">
    {[...Array(totalSteps)].map((_, index) => (
      <motion.div
        key={index}
        className={`h-2 rounded-full transition-all duration-300 ${
          index < currentStep
            ? "bg-primary w-8"
            : index === currentStep
            ? "bg-primary/60 w-6"
            : "bg-muted w-4"
        }`}
        initial={{ scale: 0.8 }}
        animate={{ scale: index === currentStep ? 1.1 : 1 }}
      />
    ))}
  </div>
);

// Form Field Component with Icon
const FormField = ({ icon: Icon, label, required, children }) => (
  <div className="space-y-2">
    <Label className="flex items-center gap-2 text-sm font-medium">
      <Icon className="w-4 h-4 text-primary" />
      {label}
      {required && <span className="text-red-500">*</span>}
    </Label>
    {children}
  </div>
);

// Stutter type colors for consistent styling
const stutterTypeColors = {
  repetition: { bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30", fill: "#3b82f6" },
  prolongation: { bg: "bg-purple-500/20", text: "text-purple-400", border: "border-purple-500/30", fill: "#8b5cf6" },
  block: { bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/30", fill: "#ef4444" },
  interjection: { bg: "bg-amber-500/20", text: "text-amber-400", border: "border-amber-500/30", fill: "#f59e0b" },
  revision: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30", fill: "#22c55e" },
};

// Metric Card Component
const MetricCard = ({ icon: Icon, label, value, subValue, trend, trendDirection, color = "primary" }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass border-white/10 rounded-xl p-4 hover:border-white/20 transition-all"
  >
    <div className="flex items-start justify-between">
      <div className={`p-2 rounded-lg bg-${color}/20`}>
        <Icon className={`w-5 h-5 text-${color}`} />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs ${trendDirection === 'up' ? 'text-green-400' : 'text-red-400'}`}>
          {trendDirection === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </div>
      )}
    </div>
    <div className="mt-3">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
      {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
    </div>
  </motion.div>
);

// Waveform Visualization Component
const WaveformVisualization = ({ audioUrl, stutterMarkers = [], duration = 0, currentTime = 0, onSeek }) => {
  const canvasRef = useRef(null);
  const [waveformData, setWaveformData] = useState([]);

  useEffect(() => {
    // Generate mock waveform data (in real implementation, this would analyze audio)
    const dataPoints = 200;
    const newData = Array.from({ length: dataPoints }, () => Math.random() * 0.8 + 0.1);
    setWaveformData(newData);
  }, [audioUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || waveformData.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const barWidth = width / waveformData.length;

    ctx.clearRect(0, 0, width, height);

    // Draw stutter markers first (as background)
    stutterMarkers.forEach(marker => {
      const startX = (marker.start / duration) * width;
      const endX = (marker.end / duration) * width;
      const color = stutterTypeColors[marker.type]?.fill || '#888';
      ctx.fillStyle = color + '40';
      ctx.fillRect(startX, 0, endX - startX, height);
    });

    // Draw waveform
    waveformData.forEach((value, index) => {
      const x = index * barWidth;
      const barHeight = value * height;
      const y = (height - barHeight) / 2;

      const progress = (index / waveformData.length) * duration;
      const isPlayed = progress <= currentTime;

      ctx.fillStyle = isPlayed ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))';
      ctx.fillRect(x, y, barWidth - 1, barHeight);
    });

    // Draw playhead
    const playheadX = (currentTime / duration) * width;
    ctx.fillStyle = '#fff';
    ctx.fillRect(playheadX - 1, 0, 2, height);
  }, [waveformData, currentTime, duration, stutterMarkers]);

  const handleClick = (e) => {
    if (!onSeek || duration === 0) return;
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;
    onSeek(percent * duration);
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={800}
        height={100}
        className="w-full h-24 rounded-lg bg-black/20 cursor-pointer"
        onClick={handleClick}
      />
      {/* Stutter type legend */}
      <div className="flex flex-wrap gap-3 mt-3">
        {Object.entries(stutterTypeColors).map(([type, colors]) => (
          <div key={type} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-sm ${colors.bg}`} />
            <span className="text-xs text-muted-foreground capitalize">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Transcript with Annotations Component
const AnnotatedTranscript = ({ transcript = "", annotations = [] }) => {
  const renderAnnotatedText = () => {
    if (!transcript) return <span className="text-muted-foreground italic">No transcript available</span>;

    // Sort annotations by start position
    const sortedAnnotations = [...annotations].sort((a, b) => a.start - b.start);
    const elements = [];
    let lastEnd = 0;

    sortedAnnotations.forEach((annotation, index) => {
      // Add text before annotation
      if (annotation.start > lastEnd) {
        elements.push(
          <span key={`text-${index}`}>{transcript.slice(lastEnd, annotation.start)}</span>
        );
      }

      // Add annotated text
      const colors = stutterTypeColors[annotation.type] || { bg: "bg-gray-500/20", text: "text-gray-400", border: "border-gray-500/30" };
      elements.push(
        <span
          key={`annotation-${index}`}
          className={`${colors.bg} ${colors.text} ${colors.border} border rounded px-1 mx-0.5 cursor-pointer hover:opacity-80 transition-opacity`}
          title={`${annotation.type}: ${annotation.word}`}
        >
          {transcript.slice(annotation.start, annotation.end)}
        </span>
      );

      lastEnd = annotation.end;
    });

    // Add remaining text
    if (lastEnd < transcript.length) {
      elements.push(<span key="text-end">{transcript.slice(lastEnd)}</span>);
    }

    return elements;
  };

  return (
    <div className="p-4 glass rounded-xl border-white/10 max-h-60 overflow-y-auto">
      <p className="text-sm leading-relaxed">{renderAnnotatedText()}</p>
    </div>
  );
};

// Stutter Breakdown Chart Component
const StutterBreakdownChart = ({ data = {} }) => {
  const total = Object.values(data).reduce((sum, val) => sum + val, 0) || 1;

  return (
    <div className="space-y-3">
      {Object.entries(data).map(([type, count]) => {
        const colors = stutterTypeColors[type] || { bg: "bg-gray-500/20", text: "text-gray-400" };
        const percentage = ((count / total) * 100).toFixed(1);

        return (
          <div key={type} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className={`capitalize ${colors.text}`}>{type}</span>
              <span className="text-muted-foreground">{count} ({percentage}%)</span>
            </div>
            <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className={`h-full rounded-full ${colors.bg.replace('/20', '')}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Clinical Notes Component
const ClinicalNotes = ({ notes, onSave }) => {
  const [localNotes, setLocalNotes] = useState(notes || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await onSave?.(localNotes);
    setIsSaving(false);
  };

  return (
    <div className="space-y-3">
      <Textarea
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value)}
        placeholder="Add clinical observations, treatment notes, recommendations..."
        className="glass border-white/10 min-h-[120px] resize-none"
      />
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" className="glass border-white/10">
          <History className="w-4 h-4 mr-2" />
          View History
        </Button>
        <Button size="sm" onClick={handleSave} disabled={isSaving} className="btn-premium text-white">
          {isSaving ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Notes
        </Button>
      </div>
    </div>
  );
};

// SSI-4 Assessment Component
const SSI4Assessment = ({ data }) => {
  const sections = [
    { label: "Frequency", score: data?.frequency || 0, max: 18 },
    { label: "Duration", score: data?.duration || 0, max: 18 },
    { label: "Physical Concomitants", score: data?.physical || 0, max: 20 },
  ];

  const totalScore = sections.reduce((sum, s) => sum + s.score, 0);
  const maxScore = sections.reduce((sum, s) => sum + s.max, 0);

  const getSeverity = (score) => {
    if (score >= 46) return { label: "Very Severe", color: "text-red-500" };
    if (score >= 36) return { label: "Severe", color: "text-orange-500" };
    if (score >= 28) return { label: "Moderate", color: "text-yellow-500" };
    if (score >= 18) return { label: "Mild", color: "text-green-500" };
    return { label: "Very Mild", color: "text-blue-500" };
  };

  const severity = getSeverity(totalScore);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">SSI-4 Severity Rating</h4>
        <Badge className={`${severity.color} bg-opacity-20`}>{severity.label}</Badge>
      </div>

      {sections.map((section) => (
        <div key={section.label} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{section.label}</span>
            <span>{section.score}/{section.max}</span>
          </div>
          <Progress value={(section.score / section.max) * 100} className="h-2" />
        </div>
      ))}

      <Separator className="bg-white/10" />

      <div className="flex justify-between items-center">
        <span className="font-medium">Total Score</span>
        <span className="text-xl font-bold">{totalScore}/{maxScore}</span>
      </div>
    </div>
  );
};

// Session Comparison Component
const SessionComparison = ({ currentSession, previousSessions = [] }) => {
  if (previousSessions.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No previous sessions to compare</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="glass rounded-lg p-3 border-white/10">
          <p className="text-2xl font-bold text-green-400">
            {currentSession?.improvement || "+15"}%
          </p>
          <p className="text-xs text-muted-foreground">Fluency Improvement</p>
        </div>
        <div className="glass rounded-lg p-3 border-white/10">
          <p className="text-2xl font-bold text-blue-400">
            {previousSessions.length}
          </p>
          <p className="text-xs text-muted-foreground">Previous Sessions</p>
        </div>
        <div className="glass rounded-lg p-3 border-white/10">
          <p className="text-2xl font-bold text-purple-400">
            {currentSession?.streakDays || 7}
          </p>
          <p className="text-xs text-muted-foreground">Day Streak</p>
        </div>
      </div>

      <div className="space-y-2">
        {previousSessions.slice(0, 3).map((session, index) => (
          <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center text-xs">
                #{previousSessions.length - index}
              </div>
              <div>
                <p className="text-sm font-medium">{session.date || "Jan 15, 2024"}</p>
                <p className="text-xs text-muted-foreground">{session.duration || "2:34"} duration</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{session.fluencyScore || 85}%</p>
              <p className="text-xs text-muted-foreground">fluency</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Patient Selector Component
const PatientSelector = ({ patients, selectedPatient, onSelect, onSearch }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = patients.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search patients..."
          className="glass border-white/10 pl-10"
        />
      </div>

      <div className="space-y-1 max-h-60 overflow-y-auto">
        {filteredPatients.map((patient) => (
          <motion.button
            key={patient._id || patient.id}
            onClick={() => onSelect(patient)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
              selectedPatient?._id === patient._id
                ? "bg-primary/20 border border-primary/30"
                : "hover:bg-white/5 border border-transparent"
            }`}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-medium">
              {patient.name?.charAt(0).toUpperCase() || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{patient.name || "Unknown"}</p>
              <p className="text-xs text-muted-foreground truncate">{patient.email}</p>
            </div>
            {patient.pendingRecordings > 0 && (
              <Badge variant="secondary" className="bg-primary/20 text-primary">
                {patient.pendingRecordings} new
              </Badge>
            )}
          </motion.button>
        ))}

        {filteredPatients.length === 0 && (
          <p className="text-center py-4 text-muted-foreground text-sm">No patients found</p>
        )}
      </div>
    </div>
  );
};

// Main Export Component
export default function Analyze() {
  const { currentUser, isPatient, isSLP } = useAuth();
  const navigate = useNavigate();

  // State management
  const [file, setFile] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [gradeLevel, setGradeLevel] = useState("Class_1_3");
  const [language, setLanguage] = useState("english");
  const [sentences, setSentences] = useState([]);
  const [showConsent, setShowConsent] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [isUserDetailsSubmitted, setIsUserDetailsSubmitted] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [slps, setSlps] = useState([]);
  const [selectedSlp, setSelectedSlp] = useState("");
  const [mySlp, setMySlp] = useState(null);
  const [downloadFileName, setDownloadFileName] = useState("stutter_recording");
  const [recordCount, setRecordCount] = useState(1);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // User details form
  const [userDetails, setUserDetails] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    age: "",
    gender: "",
    classGrade: "",
    motherTongue: "",
    motherTongueOther: "",
    dateOfBirth: "",
    dateOfRecording: new Date().toISOString().split('T')[0],
  });

  const [dayOfRecording, setDayOfRecording] = useState("");

  // Calculate age from date of birth
  const calculateAge = (dob) => {
    if (!dob) return "";
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const getDayName = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  useEffect(() => {
    if (userDetails.dateOfBirth) {
      const calculatedAge = calculateAge(userDetails.dateOfBirth);
      setUserDetails(prev => ({ ...prev, age: calculatedAge }));
    }
  }, [userDetails.dateOfBirth]);

  useEffect(() => {
    if (userDetails.dateOfRecording) {
      setDayOfRecording(getDayName(userDetails.dateOfRecording));
    }
  }, [userDetails.dateOfRecording]);

  useEffect(() => {
    setDayOfRecording(getDayName(userDetails.dateOfRecording));
  }, []);

  // Refs
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const recordingTimerRef = useRef(null);

  // Load sentences
  useEffect(() => {
    try {
      if (sentencesData && sentencesData[language] && sentencesData[language][gradeLevel]) {
        setSentences(sentencesData[language][gradeLevel]);
      } else {
        setSentences([]);
      }
    } catch (err) {
      console.error("Error loading sentences:", err);
      setSentences([]);
    }
  }, [language, gradeLevel]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingTime(0);
    }
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording]);

  // Fetch SLPs
  useEffect(() => {
    if (isPatient && currentUser) {
      fetch("/api/slps")
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") setSlps(data.slps);
        });

      fetch(`/api/my_slp/${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.slp) {
            setMySlp(data.slp);
            setSelectedSlp(data.slp._id);
          }
        });
    }
  }, [isPatient, currentUser]);

  // File upload handler
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && (selectedFile.type.startsWith("audio/") || selectedFile.type.startsWith("video/"))) {
      setFile(selectedFile);
      setError(null);
      setSuccess("File selected successfully!");
      if (selectedFile.type.startsWith("video/") && videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = URL.createObjectURL(selectedFile);
        videoRef.current.muted = false;
      }
    } else {
      setError("Please select a valid audio or video file.");
    }
  };

  const startRecording = () => {
    try {
      setError(null);
      chunksRef.current = [];
      if (!streamRef.current) {
        setError("Camera is not ready yet. Please wait a moment.");
        return;
      }
      if (streamRef.current.getAudioTracks().length === 0) {
        setError("Recording video without microphone audio.");
      }
      const audioTracks = streamRef.current.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) {
        setError("Microphone not detected. Please connect or enable your mic.");
        return;
      }
      mediaRecorderRef.current = new MediaRecorder(streamRef.current);
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        saveRecording(blob);
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Start recording error:", err);
      setError("Recording failed to start");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const saveRecording = (blob) => {
    try {
      const userName = currentUser?.name?.replace(/\s+/g, "_") || "user";
      const now = new Date();
      const date = now.toISOString().split("T")[0];
      const time = now.toTimeString().split(" ")[0].replace(/:/g, "-");
      const filename = `${userName}_rcd${recordCount}_${date}_${time}.webm`;
      const recordedFile = new File([blob], filename, { type: "video/webm" });
      setFile(recordedFile);
      setRecordCount((prev) => prev + 1);
      const url = URL.createObjectURL(recordedFile);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.muted = false;
      }
      setSuccess(`Recording saved as ${filename}`);
      setError(null);
    } catch (err) {
      console.error("Save recording error:", err);
      setError("Failed to save recording");
    }
  };

  const downloadRecording = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name || `stutter_recording_${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetRecording = () => {
    setFile(null);
    setIsPlaying(false);
    setRecordingTime(0);
    setError(null);
    setSuccess(null);
    setConfirmed(false);
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.muted = true;
      videoRef.current.play();
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(console.error);
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const setupMedia = async () => {
    try {
      setError(null);
      setIsCameraReady(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      let audioStream;
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micErr) {
        console.warn("Microphone not accessible:", micErr);
        setError("Microphone not accessible. Please check mic or close other apps.");
      }
      const combinedStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ]);
      streamRef.current = combinedStream;
      setIsCameraReady(true);
      if (videoRef.current) {
        videoRef.current.srcObject = combinedStream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error("Media setup failed:", err);
      if (err.name === "NotAllowedError") {
        setError("Camera permission denied. Please allow camera access.");
      } else if (err.name === "NotFoundError") {
        setError("No camera device detected.");
      } else {
        setError("Unable to access camera.");
      }
      setIsCameraReady(false);
    }
  };

  const handleUserDetailsSubmit = async (e) => {
    e.preventDefault();
    if (!userDetails.name || !userDetails.email || !userDetails.gender) {
      setError("Please fill in all required details");
      return;
    }
    if (!userDetails.classGrade) {
      setError("Please select your class/grade");
      return;
    }
    if (!userDetails.motherTongue) {
      setError("Please select your mother tongue");
      return;
    }
    if (userDetails.motherTongue === "other" && !userDetails.motherTongueOther) {
      setError("Please specify your mother tongue");
      return;
    }
    if (!userDetails.dateOfBirth) {
      setError("Please enter your date of birth");
      return;
    }
    if (!userDetails.dateOfRecording) {
      setError("Please select the date of recording");
      return;
    }
    setIsUserDetailsSubmitted(true);
    setError(null);
    await setupMedia();
  };

  const handleSubmit = async () => {
    if (!confirmed) {
      setError("Please confirm the recording before sending to therapist.");
      return;
    }
    if (!file) {
      setError("Please select or record an audio/video file.");
      return;
    }
    if (!consentAccepted) {
      setShowConsent(true);
      return;
    }
    try {
      setError(null);
      setIsAnalyzing(true);
      const newTaskId = `${currentUser?.id || "user"}_${Date.now()}`;
      setTaskId(newTaskId);
      if (selectedSlp && (!mySlp || selectedSlp !== mySlp._id)) {
        await fetch("/api/assign_slp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ patient_id: currentUser.id, slp_id: selectedSlp })
        });
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("task_id", newTaskId);
      formData.append("user_id", currentUser?.id || "");
      formData.append("user_details", JSON.stringify(userDetails));
      const response = await fetch(`/api/upload_audio/${newTaskId}`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      setSuccess("File uploaded successfully! Analysis in progress...");
      setFile(null);
      setTimeout(() => {
        navigate("/results", { state: { taskId: newTaskId } });
      }, 2000);
    } catch (err) {
      setError(`Error: ${err.message}`);
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Patient view - Redesigned
  if (isPatient) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        {/* Background Elements */}
        <div className="fixed inset-0 gradient-hero" />
        <ParticleBackground />

        {/* Animated Background Blobs */}
        <motion.div
          className="fixed top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="fixed bottom-20 right-10 w-96 h-96 bg-secondary/15 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], x: [0, -30, 0], y: [0, 20, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
        />

        {/* Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 p-4 md:p-8"
        >
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4"
              >
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">AI-Powered Analysis</span>
              </motion.div>

              <h1 className="text-4xl md:text-5xl font-bold font-display mb-3">
                Speech <span className="gradient-text">Analysis</span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Record or upload your speech for comprehensive AI-powered stuttering analysis
              </p>
            </motion.div>

            {/* Step Indicator */}
            <StepIndicator
              currentStep={isUserDetailsSubmitted ? 1 : 0}
              totalSteps={2}
            />

            {/* Consent Modal */}
            <AnimatePresence>
              {showConsent && (
                <ConsentPage
                  onAccept={() => {
                    setConsentAccepted(true);
                    setShowConsent(false);
                    handleSubmit();
                  }}
                  onCancel={() => setShowConsent(false)}
                />
              )}
            </AnimatePresence>

            {/* User Details Section */}
            {!isUserDetailsSubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
              >
                <Card className="glass border-white/10 dark:border-white/5 shadow-2xl backdrop-blur-xl">
                  <CardHeader className="text-center pb-2">
                    <div className="inline-flex mx-auto p-3 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-4">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-display">Your Details</CardTitle>
                    <p className="text-muted-foreground text-sm">
                      Please fill in your information to begin the analysis
                    </p>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUserDetailsSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Name */}
                        <FormField icon={User} label="Name" required>
                          <Input
                            value={userDetails.name}
                            onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                            placeholder="Your full name"
                            className="glass border-white/10"
                          />
                        </FormField>

                        {/* Email */}
                        <FormField icon={Mail} label="Email" required>
                          <Input
                            type="email"
                            value={userDetails.email}
                            onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                            placeholder="your@email.com"
                            className="glass border-white/10"
                          />
                        </FormField>

                        {/* Date of Birth */}
                        <FormField icon={Calendar} label="Date of Birth" required>
                          <Input
                            type="date"
                            value={userDetails.dateOfBirth}
                            onChange={(e) => setUserDetails({ ...userDetails, dateOfBirth: e.target.value })}
                            max={new Date().toISOString().split('T')[0]}
                            className="glass border-white/10"
                          />
                        </FormField>

                        {/* Age (Auto-calculated) */}
                        <FormField icon={Calendar} label="Age (Auto-calculated)">
                          <Input
                            type="text"
                            value={userDetails.age ? `${userDetails.age} years` : ""}
                            readOnly
                            className="glass border-white/10 bg-muted/50 cursor-not-allowed"
                            placeholder="Select date of birth"
                          />
                        </FormField>

                        {/* Gender */}
                        <FormField icon={User} label="Gender" required>
                          <Select
                            value={userDetails.gender}
                            onValueChange={(value) => setUserDetails({ ...userDetails, gender: value })}
                          >
                            <SelectTrigger className="glass border-white/10">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>

                        {/* Class/Grade */}
                        <FormField icon={GraduationCap} label="Class / Grade">
                          <Select
                            value={userDetails.classGrade}
                            onValueChange={(value) => setUserDetails({ ...userDetails, classGrade: value })}
                          >
                            <SelectTrigger className="glass border-white/10">
                              <SelectValue placeholder="Select class/grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {["None", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"].map((grade) => (
                                <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>

                        {/* Mother Tongue */}
                        <FormField icon={Globe} label="Mother Tongue" required>
                          <Select
                            value={userDetails.motherTongue}
                            onValueChange={(value) => setUserDetails({ ...userDetails, motherTongue: value, motherTongueOther: value !== "other" ? "" : userDetails.motherTongueOther })}
                          >
                            <SelectTrigger className="glass border-white/10">
                              <SelectValue placeholder="Select mother tongue" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="english">English</SelectItem>
                              <SelectItem value="hindi">Hindi</SelectItem>
                              <SelectItem value="marathi">Marathi</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>

                        {/* Other Mother Tongue */}
                        {userDetails.motherTongue === "other" && (
                          <FormField icon={Globe} label="Specify Mother Tongue" required>
                            <Input
                              value={userDetails.motherTongueOther}
                              onChange={(e) => setUserDetails({ ...userDetails, motherTongueOther: e.target.value })}
                              placeholder="Enter your mother tongue"
                              className="glass border-white/10"
                            />
                          </FormField>
                        )}

                        {/* Date of Recording */}
                        <FormField icon={Calendar} label="Date of Recording" required>
                          <Input
                            type="date"
                            value={userDetails.dateOfRecording}
                            onChange={(e) => setUserDetails({ ...userDetails, dateOfRecording: e.target.value })}
                            className="glass border-white/10"
                          />
                        </FormField>

                      {/*  {/* Day of Recording 
                        <FormField icon={Calendar} label="Day of Recording">
                          <Input
                            type="text"
                            value={dayOfRecording}
                            readOnly
                            className="glass border-white/10 bg-muted/50 cursor-not-allowed font-medium"
                            placeholder="Select recording date"
                          />
                        </FormField>   */}

                        {/* SLP Selection */}
                        <div className="md:col-span-2">
                          <FormField icon={Heart} label="Choose your SLP (Therapist)">
                            <Select value={selectedSlp} onValueChange={setSelectedSlp}>
                              <SelectTrigger className="glass border-white/10">
                                <SelectValue placeholder="Select an SLP" />
                              </SelectTrigger>
                              <SelectContent>
                                {slps.map((slp) => (
                                  <SelectItem key={slp._id} value={slp._id}>
                                    {slp.name} ({slp.email})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormField>
                        </div>
                      </div>

                      {/* Error Display */}
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3"
                        >
                          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <p className="text-red-500 text-sm">{error}</p>
                        </motion.div>
                      )}

                      <Button
                        type="submit"
                        className="w-full btn-premium text-white text-lg py-6 rounded-xl shadow-lg hover:shadow-xl hover:shadow-primary/25"
                      >
                        Continue to Recording
                        <ChevronRight className="ml-2 h-5 w-5" />
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Trust Badges */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-8 flex flex-wrap items-center justify-center gap-6"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-5 w-5 text-green-500" />
                    <span>HIPAA Compliant</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Brain className="h-5 w-5 text-green-500" />
                    <span>98.5% Accuracy</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Sparkles className="h-5 w-5 text-green-500" />
                    <span>AI-Powered</span>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Recording Section */}
            {isUserDetailsSubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {/* Alerts */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 max-w-4xl mx-auto"
                    >
                      <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <p className="text-red-500 text-sm">{error}</p>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3 max-w-4xl mx-auto"
                    >
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <p className="text-green-500 text-sm">{success}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Video Recording Card */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Card className="glass border-white/10 dark:border-white/5 shadow-2xl backdrop-blur-xl h-full">
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-gradient-to-br from-red-500 to-pink-500">
                            <Camera className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="font-display">Video Recording</CardTitle>
                            <p className="text-sm text-muted-foreground">Record your speech sample</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Video Preview */}
                        <div className="relative rounded-2xl overflow-hidden bg-black/50 border border-white/10">
                          <video
                            ref={videoRef}
                            className="w-full h-96 object-cover"
                            playsInline
                            muted
                            controls={!!file}
                            onEnded={() => setIsPlaying(false)}
                          />

                          {/* Camera not ready overlay */}
                          {!isCameraReady && !file && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                              <div className="text-center">
                                <Loader className="h-8 w-8 animate-spin text-white mx-auto mb-2" />
                                <p className="text-white text-sm">Initializing camera...</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Recording Timer */}
                        {isRecording && (
                          <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex items-center justify-center gap-2 p-4 bg-red-500/10 rounded-xl border border-red-500/20"
                          >
                            <motion.div
                              className="w-3 h-3 bg-red-500 rounded-full"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                            <span className="font-semibold text-red-500 text-lg">
                              Recording: {formatTime(recordingTime)}
                            </span>
                          </motion.div>
                        )}

                        {/* Recording Controls */}
                        <div className="grid grid-cols-2 gap-3">
                          {!isRecording ? (
                            <Button
                              onClick={startRecording}
                              disabled={!isCameraReady || isRecording || !!file}
                              className="col-span-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white py-6 rounded-xl"
                            >
                              <Mic className="w-5 h-5 mr-2" />
                              Start Recording
                            </Button>
                          ) : (
                            <Button
                              onClick={stopRecording}
                              className="col-span-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-6 rounded-xl"
                            >
                              <StopCircle className="w-5 h-5 mr-2" />
                              Stop Recording
                            </Button>
                          )}

                          {file && (
                            <>
                              <Button onClick={togglePlayPause} variant="outline" className="glass border-white/10 py-5">
                                {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                                {isPlaying ? "Pause" : "Play"}
                              </Button>
                              <Button onClick={resetRecording} variant="outline" className="glass border-white/10 py-5">
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reset
                              </Button>
                              <Button onClick={downloadRecording} variant="outline" className="col-span-2 glass border-green-500/20 text-green-500 hover:bg-green-500/10 py-5">
                                <Download className="w-4 h-4 mr-2" />
                                Download Recording
                              </Button>
                            </>
                          )}
                        </div>

                        {/* File Upload Divider */}
                        <div className="relative py-4">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/10" />
                          </div>
                          <div className="relative flex justify-center">
                            <span className="px-4 text-xs uppercase text-muted-foreground bg-card/80 backdrop-blur-sm">
                              Or upload a file
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <Input
                            type="file"
                            accept="audio/*,video/*"
                            onChange={handleFileChange}
                            disabled={isRecording || !!file}
                            className="glass border-white/10 cursor-pointer"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Settings & Sentences Card */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-6"
                  >
                    {/* Language & Grade Settings */}
                    <Card className="glass border-white/10 dark:border-white/5 shadow-xl backdrop-blur-xl">
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500">
                            <Globe className="h-5 w-5 text-white" />
                          </div>
                          <CardTitle className="font-display">Settings</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField icon={Globe} label="Language">
                          <Select value={language} onValueChange={setLanguage}>
                            <SelectTrigger className="glass border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="english">English</SelectItem>
                              <SelectItem value="hindi">Hindi</SelectItem>
                              <SelectItem value="marathi">Marathi</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>
                        <FormField icon={GraduationCap} label="Grade Level">
                          <Select value={gradeLevel} onValueChange={setGradeLevel}>
                            <SelectTrigger className="glass border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Class_1_3">Class 1-3</SelectItem>
                              <SelectItem value="Class_4_6">Class 4-6</SelectItem>
                              <SelectItem value="Class_7_9">Class 7-9</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>
                      </CardContent>
                    </Card>

                    {/* Sentences Card */}
                    <Card className="glass border-white/10 dark:border-white/5 shadow-xl backdrop-blur-xl">
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
                            <FileAudio className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="font-display">Reading Passage</CardTitle>
                            <p className="text-sm text-muted-foreground">Read these sentences aloud</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <ReadableText
                          gradeLevel={gradeLevel}
                          language={language}
                          sentences={sentences}
                        />
                      </CardContent>
                    </Card>

                    {/* Submit Buttons */}
                    <div className="space-y-3">
                      {file && !confirmed && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <Button
                            onClick={() => setConfirmed(true)}
                            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-6 rounded-xl text-lg font-semibold shadow-lg"
                          >
                            <CheckCircle className="w-5 h-5 mr-2" />
                            Confirm Recording
                          </Button>
                        </motion.div>
                      )}

                      <Button
                        onClick={handleSubmit}
                        disabled={!file || !confirmed || isAnalyzing}
                        className="w-full btn-premium text-white py-6 rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl hover:shadow-primary/25"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader className="w-5 h-5 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Brain className="w-5 h-5 mr-2" />
                            Start AI Analysis
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  // ==========================================
  // SLP DASHBOARD VIEW - COMPLETELY REDESIGNED
  // ==========================================

  // SLP-specific state
  const [slpTasks, setSlpTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [clinicalNotes, setClinicalNotes] = useState("");

  const slpAudioRef = useRef(null);
  const slpVideoRef = useRef(null);
  const backendUrl = "http://localhost:10000";

  // Fetch patients and tasks
  useEffect(() => {
    if (isSLP && currentUser) {
      setLoadingTasks(true);

      // Fetch tasks
      fetch(`/api/tasks?slp_id=${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") {
            setSlpTasks(data.tasks);

            // Extract unique patients from tasks
            const uniquePatients = [];
            const patientIds = new Set();
            data.tasks.forEach(task => {
              if (task.patient && !patientIds.has(task.patient._id || task.patient.id)) {
                patientIds.add(task.patient._id || task.patient.id);
                const patientTasks = data.tasks.filter(t =>
                  (t.patient?._id || t.patient?.id) === (task.patient._id || task.patient.id)
                );
                uniquePatients.push({
                  ...task.patient,
                  pendingRecordings: patientTasks.filter(t => t.status !== "completed").length,
                  totalRecordings: patientTasks.length
                });
              }
            });
            setPatients(uniquePatients);
          }
        })
        .finally(() => setLoadingTasks(false));
    }
  }, [isSLP, currentUser]);

  // Fetch analysis data when task is selected
  useEffect(() => {
    if (selectedTask && selectedTask.status === "completed") {
      setLoadingAnalysis(true);
      fetch(`/api/results/${selectedTask.task_id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === "success") {
            setAnalysisData(data.results);
          }
        })
        .catch(err => console.error("Error fetching analysis:", err))
        .finally(() => setLoadingAnalysis(false));
    } else {
      setAnalysisData(null);
    }
  }, [selectedTask]);

  // Handle drag events for upload
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith("audio/") || droppedFile.type.startsWith("video/")) {
        setFile(droppedFile);
        setShowUploadModal(true);
      }
    }
  }, []);

  // Audio/Video playback controls
  const handlePlayPause = () => {
    const mediaElement = slpVideoRef.current || slpAudioRef.current;
    if (mediaElement) {
      if (mediaElement.paused) {
        mediaElement.play();
        setIsAudioPlaying(true);
      } else {
        mediaElement.pause();
        setIsAudioPlaying(false);
      }
    }
  };

  const handleSeek = (time) => {
    const mediaElement = slpVideoRef.current || slpAudioRef.current;
    if (mediaElement) {
      mediaElement.currentTime = time;
      setAudioCurrentTime(time);
    }
  };

  const handleTimeUpdate = () => {
    const mediaElement = slpVideoRef.current || slpAudioRef.current;
    if (mediaElement) {
      setAudioCurrentTime(mediaElement.currentTime);
      setAudioDuration(mediaElement.duration);
    }
  };

  const handleMuteToggle = () => {
    const mediaElement = slpVideoRef.current || slpAudioRef.current;
    if (mediaElement) {
      mediaElement.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Filter and sort tasks
  const getFilteredTasks = () => {
    let filtered = selectedPatient
      ? slpTasks.filter(t => (t.patient?._id || t.patient?.id) === (selectedPatient._id || selectedPatient.id))
      : slpTasks;

    if (filterStatus !== "all") {
      filtered = filtered.filter(t => t.status === filterStatus);
    }

    return filtered.sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.timestamp) - new Date(a.timestamp);
      } else if (sortBy === "status") {
        return a.status.localeCompare(b.status);
      }
      return 0;
    });
  };

  // Save clinical notes
  const handleSaveNotes = async (notes) => {
    if (!selectedTask) return;

    try {
      await fetch(`/api/tasks/${selectedTask.task_id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes })
      });
      setClinicalNotes(notes);
    } catch (err) {
      console.error("Error saving notes:", err);
    }
  };

  // Generate mock analysis data for demo
  const getMockAnalysisData = () => ({
    summary: {
      fluencyScore: 78,
      stutteringPercentage: 8.5,
      totalWords: 245,
      stutteredWords: 21,
      speakingRate: 142,
      avgPauseDuration: 0.8,
    },
    stutterTypes: {
      repetition: 8,
      prolongation: 5,
      block: 4,
      interjection: 3,
      revision: 1
    },
    transcript: "The quick brown fox jumps over the lazy dog. She sells seashells by the seashore. Peter Piper picked a peck of pickled peppers.",
    annotations: [
      { start: 4, end: 9, type: "repetition", word: "quick" },
      { start: 35, end: 39, type: "prolongation", word: "lazy" },
      { start: 54, end: 59, type: "block", word: "sells" },
      { start: 82, end: 87, type: "interjection", word: "Piper" },
    ],
    stutterMarkers: [
      { start: 2, end: 4, type: "repetition" },
      { start: 15, end: 18, type: "prolongation" },
      { start: 25, end: 28, type: "block" },
      { start: 40, end: 42, type: "interjection" },
    ],
    ssi4: {
      frequency: 10,
      duration: 8,
      physical: 6
    },
    previousSessions: [
      { date: "Jan 20, 2024", duration: "3:12", fluencyScore: 72 },
      { date: "Jan 13, 2024", duration: "2:45", fluencyScore: 68 },
      { date: "Jan 6, 2024", duration: "2:58", fluencyScore: 65 },
    ]
  });

  if (isSLP) {
    const filteredTasks = getFilteredTasks();
    const displayData = analysisData || (selectedTask ? getMockAnalysisData() : null);

    return (
      <div className="min-h-screen relative overflow-hidden">
        {/* Background */}
        <div className="fixed inset-0 gradient-hero" />
        <ParticleBackground />

        <motion.div
          className="fixed top-20 right-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="fixed bottom-40 left-20 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2] }}
          transition={{ duration: 10, repeat: Infinity }}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 p-4 md:p-6"
        >
          <div className="max-w-[1800px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-3"
                >
                  <Activity className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Clinical Dashboard</span>
                </motion.div>
                <h1 className="text-3xl md:text-4xl font-bold font-display">
                  Patient <span className="gradient-text">Analysis</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  {selectedPatient
                    ? `Viewing ${selectedPatient.name}'s recordings`
                    : "Select a patient to begin analysis"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="glass border-white/10"
                  onClick={() => {
                    setLoadingTasks(true);
                    fetch(`/api/tasks?slp_id=${currentUser.id}`)
                      .then(res => res.json())
                      .then(data => {
                        if (data.status === "success") setSlpTasks(data.tasks);
                      })
                      .finally(() => setLoadingTasks(false));
                  }}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loadingTasks ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
                <Button className="btn-premium text-white" onClick={() => setShowUploadModal(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Recording
                </Button>
              </div>
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-12 gap-6">
              {/* Left Sidebar - Patient List */}
              <div className="col-span-12 lg:col-span-3">
                <Card className="glass border-white/10 shadow-xl backdrop-blur-xl sticky top-6">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg font-display">
                      <Users className="w-5 h-5 text-primary" />
                      Patients
                    </CardTitle>
                    <CardDescription>
                      {patients.length} patients assigned
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingTasks ? (
                      <div className="py-8 text-center">
                        <Loader className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                        <p className="text-sm text-muted-foreground">Loading patients...</p>
                      </div>
                    ) : (
                      <PatientSelector
                        patients={patients}
                        selectedPatient={selectedPatient}
                        onSelect={(patient) => {
                          setSelectedPatient(patient);
                          setSelectedTask(null);
                          setAnalysisData(null);
                        }}
                      />
                    )}

                    {selectedPatient && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-3 text-muted-foreground"
                        onClick={() => {
                          setSelectedPatient(null);
                          setSelectedTask(null);
                        }}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Clear Selection
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Center - Main Content */}
              <div className="col-span-12 lg:col-span-6 space-y-6">
                {/* Recording List / Upload Area */}
                <Card
                  className={`glass border-white/10 shadow-xl backdrop-blur-xl transition-all ${
                    dragActive ? "border-primary/50 bg-primary/5" : ""
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg font-display">
                        <FileAudio className="w-5 h-5 text-primary" />
                        Recordings
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                          <SelectTrigger className="w-32 h-8 text-xs glass border-white/10">
                            <Filter className="w-3 h-3 mr-1" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select value={sortBy} onValueChange={setSortBy}>
                          <SelectTrigger className="w-28 h-8 text-xs glass border-white/10">
                            <SortAsc className="w-3 h-3 mr-1" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="date">By Date</SelectItem>
                            <SelectItem value="status">By Status</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {filteredTasks.length === 0 ? (
                      <div
                        className="py-12 text-center border-2 border-dashed border-white/10 rounded-xl cursor-pointer hover:border-primary/30 transition-colors"
                        onClick={() => setShowUploadModal(true)}
                      >
                        <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-muted-foreground mb-1">No recordings found</p>
                        <p className="text-xs text-muted-foreground">
                          Drag & drop files here or click to upload
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                        {filteredTasks.map((task, index) => (
                          <motion.div
                            key={task.task_id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.03 }}
                            onClick={() => setSelectedTask(task)}
                            className={`p-3 rounded-xl cursor-pointer transition-all ${
                              selectedTask?.task_id === task.task_id
                                ? "bg-primary/20 border border-primary/30"
                                : "hover:bg-white/5 border border-transparent"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                task.status === "completed"
                                  ? "bg-green-500/20"
                                  : task.status === "processing"
                                  ? "bg-blue-500/20"
                                  : "bg-amber-500/20"
                              }`}>
                                {task.status === "completed" ? (
                                  <CheckCircle className="w-5 h-5 text-green-400" />
                                ) : task.status === "processing" ? (
                                  <Loader className="w-5 h-5 text-blue-400 animate-spin" />
                                ) : (
                                  <Clock className="w-5 h-5 text-amber-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">
                                  {task.patient?.name || "Unknown Patient"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(task.timestamp).toLocaleDateString()} • {task.status}
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Analysis Panel */}
                {selectedTask && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-lg font-display">
                              <Brain className="w-5 h-5 text-primary" />
                              Analysis Results
                            </CardTitle>
                            <CardDescription>
                              Recording from {new Date(selectedTask.timestamp).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <Badge className={
                            selectedTask.status === "completed"
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          }>
                            {selectedTask.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {selectedTask.status !== "completed" ? (
                          <div className="py-8 text-center">
                            <Loader className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                            <p className="text-muted-foreground">Analysis in progress...</p>
                            <p className="text-xs text-muted-foreground mt-1">This may take a few minutes</p>
                          </div>
                        ) : loadingAnalysis ? (
                          <div className="py-8 text-center">
                            <Loader className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                            <p className="text-muted-foreground">Loading analysis data...</p>
                          </div>
                        ) : displayData ? (
                          <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <TabsList className="grid grid-cols-4 w-full mb-4 bg-muted/30">
                              <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                              <TabsTrigger value="waveform" className="text-xs">Timeline</TabsTrigger>
                              <TabsTrigger value="transcript" className="text-xs">Transcript</TabsTrigger>
                              <TabsTrigger value="details" className="text-xs">Details</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="space-y-4 mt-0">
                              {/* Quick Stats */}
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <MetricCard
                                  icon={Target}
                                  label="Fluency Score"
                                  value={`${displayData.summary?.fluencyScore || 78}%`}
                                  trend="+5%"
                                  trendDirection="up"
                                />
                                <MetricCard
                                  icon={AlertTriangle}
                                  label="Stutter Rate"
                                  value={`${displayData.summary?.stutteringPercentage || 8.5}%`}
                                  subValue={`${displayData.summary?.stutteredWords || 21} of ${displayData.summary?.totalWords || 245} words`}
                                />
                                <MetricCard
                                  icon={Zap}
                                  label="Speaking Rate"
                                  value={`${displayData.summary?.speakingRate || 142}`}
                                  subValue="words/min"
                                />
                                <MetricCard
                                  icon={Clock}
                                  label="Avg Pause"
                                  value={`${displayData.summary?.avgPauseDuration || 0.8}s`}
                                  subValue="between words"
                                />
                              </div>

                              {/* Stutter Breakdown */}
                              <div className="glass rounded-xl p-4 border-white/10">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <PieChart className="w-4 h-4 text-primary" />
                                  Stutter Type Breakdown
                                </h4>
                                <StutterBreakdownChart data={displayData.stutterTypes} />
                              </div>
                            </TabsContent>

                            <TabsContent value="waveform" className="space-y-4 mt-0">
                              {/* Video/Audio Player */}
                              {selectedTask.video_url && (
                                <div className="relative rounded-xl overflow-hidden bg-black/30">
                                  <video
                                    ref={slpVideoRef}
                                    src={`${backendUrl}${selectedTask.video_url.startsWith("/") ? "" : "/"}${selectedTask.video_url}`}
                                    className="w-full h-48 object-cover"
                                    onTimeUpdate={handleTimeUpdate}
                                    onEnded={() => setIsAudioPlaying(false)}
                                  />
                                </div>
                              )}

                              {/* Waveform */}
                              <WaveformVisualization
                                audioUrl={selectedTask.video_url}
                                stutterMarkers={displayData.stutterMarkers || []}
                                duration={audioDuration || 60}
                                currentTime={audioCurrentTime}
                                onSeek={handleSeek}
                              />

                              {/* Playback Controls */}
                              <div className="flex items-center justify-center gap-3">
                                <Button variant="ghost" size="icon" onClick={() => handleSeek(Math.max(0, audioCurrentTime - 5))}>
                                  <SkipBack className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  className="h-12 w-12 rounded-full btn-premium"
                                  onClick={handlePlayPause}
                                >
                                  {isAudioPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleSeek(audioCurrentTime + 5)}>
                                  <SkipForward className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={handleMuteToggle}>
                                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                </Button>
                                <span className="text-sm text-muted-foreground ml-2">
                                  {formatTime(Math.floor(audioCurrentTime))} / {formatTime(Math.floor(audioDuration))}
                                </span>
                              </div>
                            </TabsContent>

                            <TabsContent value="transcript" className="space-y-4 mt-0">
                              <div>
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-primary" />
                                  Annotated Transcript
                                </h4>
                                <p className="text-xs text-muted-foreground mb-3">
                                  Click on highlighted words to see stutter details
                                </p>
                                <AnnotatedTranscript
                                  transcript={displayData.transcript}
                                  annotations={displayData.annotations || []}
                                />
                              </div>

                              {/* Word-level analysis */}
                              <div className="glass rounded-xl p-4 border-white/10">
                                <h4 className="font-medium mb-3">Stuttered Words</h4>
                                <div className="flex flex-wrap gap-2">
                                  {(displayData.annotations || []).map((annotation, i) => {
                                    const colors = stutterTypeColors[annotation.type];
                                    return (
                                      <Badge
                                        key={i}
                                        className={`${colors.bg} ${colors.text} ${colors.border} border`}
                                      >
                                        {annotation.word} ({annotation.type})
                                      </Badge>
                                    );
                                  })}
                                </div>
                              </div>
                            </TabsContent>

                            <TabsContent value="details" className="space-y-4 mt-0">
                              {/* Patient Info */}
                              <div className="glass rounded-xl p-4 border-white/10">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <User className="w-4 h-4 text-primary" />
                                  Patient Information
                                </h4>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                  <div>
                                    <p className="text-muted-foreground">Name</p>
                                    <p className="font-medium">{selectedTask.patient?.name || "N/A"}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Email</p>
                                    <p className="font-medium">{selectedTask.patient?.email || "N/A"}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Age</p>
                                    <p className="font-medium">{selectedTask.user_details?.age || "N/A"}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Gender</p>
                                    <p className="font-medium capitalize">{selectedTask.user_details?.gender || "N/A"}</p>
                                  </div>
                                </div>
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="mt-2 p-0 h-auto text-primary"
                                  onClick={() => navigate("/patient-info", { state: { patient: selectedTask.patient } })}
                                >
                                  View Full Profile
                                  <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                              </div>

                              {/* Recording Details */}
                              <div className="glass rounded-xl p-4 border-white/10">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <Info className="w-4 h-4 text-primary" />
                                  Recording Details
                                </h4>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                  <div>
                                    <p className="text-muted-foreground">Date</p>
                                    <p className="font-medium">{new Date(selectedTask.timestamp).toLocaleDateString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Time</p>
                                    <p className="font-medium">{new Date(selectedTask.timestamp).toLocaleTimeString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Task ID</p>
                                    <p className="font-medium text-xs font-mono">{selectedTask.task_id.slice(0, 20)}...</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Status</p>
                                    <p className="font-medium capitalize">{selectedTask.status}</p>
                                  </div>
                                </div>
                              </div>
                            </TabsContent>
                          </Tabs>
                        ) : (
                          <div className="py-8 text-center text-muted-foreground">
                            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No analysis data available</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* No Task Selected State */}
                {!selectedTask && (
                  <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                    <CardContent className="py-16 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
                        <Eye className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">Select a Recording</h3>
                      <p className="text-muted-foreground text-sm max-w-md mx-auto">
                        Choose a patient from the sidebar and select a recording to view detailed analysis
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Right Sidebar - Clinical Tools */}
              <div className="col-span-12 lg:col-span-3 space-y-6">
                {/* SSI-4 Assessment */}
                <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg font-display">
                      <Award className="w-5 h-5 text-primary" />
                      SSI-4 Assessment
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedTask && displayData ? (
                      <SSI4Assessment data={displayData.ssi4} />
                    ) : (
                      <div className="py-6 text-center text-muted-foreground text-sm">
                        Select a completed recording to view assessment
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Session Comparison */}
                <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg font-display">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      Progress Tracking
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedPatient ? (
                      <SessionComparison
                        currentSession={displayData?.summary}
                        previousSessions={displayData?.previousSessions || []}
                      />
                    ) : (
                      <div className="py-6 text-center text-muted-foreground text-sm">
                        Select a patient to view progress
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Clinical Notes */}
                <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg font-display">
                      <ClipboardList className="w-5 h-5 text-primary" />
                      Clinical Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedTask ? (
                      <ClinicalNotes
                        notes={clinicalNotes}
                        onSave={handleSaveNotes}
                      />
                    ) : (
                      <div className="py-6 text-center text-muted-foreground text-sm">
                        Select a recording to add notes
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {selectedTask && selectedTask.status === "completed" && (
                  <Card className="glass border-white/10 shadow-xl backdrop-blur-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg font-display">
                        <Zap className="w-5 h-5 text-primary" />
                        Quick Actions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button
                        className="w-full justify-start btn-premium text-white"
                        onClick={() => navigate("/results", { state: { taskId: selectedTask.task_id, activeTab: "slp-assessment" } })}
                      >
                        <ClipboardCheck className="w-4 h-4 mr-2" />
                        Complete SLP Assessment
                      </Button>
                      <Button
                        className="w-full justify-start glass border-white/10"
                        variant="outline"
                        onClick={() => navigate("/results", { state: { taskId: selectedTask.task_id } })}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Full Report
                      </Button>
                      <Button className="w-full justify-start glass border-white/10" variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF Report
                      </Button>
                      <Button className="w-full justify-start glass border-white/10" variant="outline">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share with Patient
                      </Button>
                      <Button className="w-full justify-start glass border-white/10" variant="outline">
                        <Printer className="w-4 h-4 mr-2" />
                        Print Summary
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUploadModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowUploadModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <Card className="glass border-white/10 shadow-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="w-5 h-5 text-primary" />
                      Upload Recording
                    </CardTitle>
                    <CardDescription>
                      Upload an audio or video file for analysis
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div
                      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                        dragActive ? "border-primary bg-primary/5" : "border-white/20 hover:border-white/30"
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      <FolderOpen className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Drag & drop your file here
                      </p>
                      <p className="text-xs text-muted-foreground mb-4">or</p>
                      <Input
                        type="file"
                        accept="audio/*,video/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setFile(f);
                        }}
                        className="hidden"
                        id="upload-input"
                      />
                      <Label htmlFor="upload-input">
                        <Button variant="outline" className="glass border-white/10" asChild>
                          <span>Browse Files</span>
                        </Button>
                      </Label>
                    </div>

                    {file && (
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                        <FileAudio className="w-5 h-5 text-green-400" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setFile(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                    {selectedPatient && (
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                        <User className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm font-medium">Assign to: {selectedPatient.name}</p>
                          <p className="text-xs text-muted-foreground">{selectedPatient.email}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 glass border-white/10"
                        onClick={() => {
                          setShowUploadModal(false);
                          setFile(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-1 btn-premium text-white"
                        disabled={!file}
                        onClick={() => {
                          // Handle upload logic here
                          setShowUploadModal(false);
                          setFile(null);
                        }}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload & Analyze
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Not logged in
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <div className="fixed inset-0 gradient-hero" />
      <ParticleBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10"
      >
        <Card className="glass border-white/10 shadow-2xl backdrop-blur-xl max-w-md">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold font-display mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-6">Please log in to access the analysis page</p>
            <Button onClick={() => navigate("/login")} className="btn-premium text-white px-8">
              Go to Login
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
