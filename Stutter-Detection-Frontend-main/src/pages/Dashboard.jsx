"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "../contexts/AuthContext"
import VideoPlayerModal from "../components/VideoPlayerModal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts"
import {
  Mic,
  BarChart2,
  Award,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Zap,
  Calendar,
  ChevronRight,
  Star,
  Trophy,
  Medal,
  Flame,
  CheckCircle2,
  Play,
  Video,
  Eye,
  FileAudio,
  User,
  Settings,
  Bell,
  Crown,
  Sparkles,
  Activity,
  Volume2,
} from "lucide-react"

// Achievement Badge Component with 3D animation
const AchievementBadge = ({ achievement, index }) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: -30 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ delay: index * 0.1, type: "spring" }}
      className="perspective-1000"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className={`relative p-6 rounded-2xl border-2 transition-all duration-300 ${
          achievement.unlocked
            ? "glass border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10"
            : "bg-muted/50 border-muted-foreground/20 opacity-50"
        }`}
        animate={{
          rotateY: isHovered ? 10 : 0,
          rotateX: isHovered ? -5 : 0,
          scale: isHovered ? 1.05 : 1,
        }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Glow effect for unlocked */}
        {achievement.unlocked && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/20 blur-xl -z-10" />
        )}

        <div className="text-center" style={{ transform: "translateZ(20px)" }}>
          <motion.div
            className="text-5xl mb-3"
            animate={{ rotateY: isHovered ? 360 : 0 }}
            transition={{ duration: 0.6 }}
          >
            {achievement.icon}
          </motion.div>
          <h4 className="font-bold text-lg mb-1">{achievement.title}</h4>
          <p className="text-sm text-muted-foreground">{achievement.description}</p>
          {achievement.unlocked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-success/20 text-success text-xs font-medium"
            >
              <CheckCircle2 className="h-3 w-3" />
              Unlocked
            </motion.div>
          )}
        </div>

        {/* Locked overlay */}
        {!achievement.unlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded-2xl">
            <span className="text-4xl">🔒</span>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

// Stat Card with 3D effect
const StatCard = ({ icon: Icon, label, value, trend, trendValue, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ scale: 1.02, rotateY: 5 }}
    className="perspective-1000"
  >
    <Card className="glass border-white/10 dark:border-white/5 overflow-hidden group hover:shadow-lg hover:shadow-primary/10 transition-all">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
            {trend && (
              <div className={`flex items-center gap-1 text-sm ${trend === "up" ? "text-emerald-500" : "text-red-500"}`}>
                {trend === "up" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span>{trendValue}</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
)

// Animated Score Circle
const AnimatedScoreCircle = ({ score, size = 120, label }) => {
  const [animatedScore, setAnimatedScore] = useState(0)
  const radius = (size - 12) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (animatedScore / 100) * circumference

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 1500
      const steps = 60
      const increment = score / steps
      let current = 0
      const interval = setInterval(() => {
        current += increment
        if (current >= score) {
          setAnimatedScore(score)
          clearInterval(interval)
        } else {
          setAnimatedScore(Math.floor(current))
        }
      }, duration / steps)
      return () => clearInterval(interval)
    }, 300)
    return () => clearTimeout(timer)
  }, [score])

  const getColor = () => {
    if (animatedScore >= 80) return "stroke-emerald-500"
    if (animatedScore >= 60) return "stroke-amber-500"
    return "stroke-red-500"
  }

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={12}
          className="fill-none stroke-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={12}
          className={`fill-none ${getColor()}`}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{animatedScore}%</span>
      </div>
      <span className="text-xs text-muted-foreground mt-2">{label}</span>
    </div>
  )
}

export default function Dashboard() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  // Fetch dashboard data from backend
  useEffect(() => {
    const fetchDashboard = async () => {
      if (!currentUser?.id) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`/api/dashboard/${currentUser.id}`)
        if (response.ok) {
          const data = await response.json()
          if (data.status === "success") {
            setDashboardData(data)
          }
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err)
        setError("Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [currentUser])

  // Default/Demo data if no backend data
  const defaultData = {
    user: {
      name: currentUser?.name || "User",
      email: currentUser?.email || "user@example.com",
      userType: currentUser?.userType || "patient",
      memberSince: "2025-01-01",
    },
    stats: {
      totalAnalyses: 15,
      avgFluencyScore: 78,
      improvement: 12,
      streak: 5,
      totalDuration: 450,
    },
    progress: [
      { date: "Jan 10", score: 65 },
      { date: "Jan 12", score: 68 },
      { date: "Jan 14", score: 72 },
      { date: "Jan 15", score: 70 },
      { date: "Jan 16", score: 75 },
      { date: "Jan 17", score: 78 },
    ],
    achievements: [
      { id: "first_analysis", title: "First Steps", description: "Completed your first speech analysis", icon: "🎯", unlocked: true },
      { id: "ten_analyses", title: "Dedicated Learner", description: "Completed 10 speech analyses", icon: "📊", unlocked: true },
      { id: "high_fluency", title: "Fluency Champion", description: "Achieved average fluency score above 80%", icon: "⭐", unlocked: false },
      { id: "perfect_score", title: "Perfect Performance", description: "Achieved a fluency score of 95%+", icon: "💎", unlocked: false },
      { id: "streak_7", title: "Week Warrior", description: "Maintained a 7-day streak", icon: "🔥", unlocked: false },
      { id: "fifty_analyses", title: "Speech Master", description: "Completed 50 speech analyses", icon: "🏆", unlocked: false },
    ],
    recentTasks: [
      { task_id: "task_1", timestamp: "2025-01-17T10:30:00Z", status: "completed", results: { fluency_score: 78 } },
      { task_id: "task_2", timestamp: "2025-01-16T14:15:00Z", status: "completed", results: { fluency_score: 75 } },
      { task_id: "task_3", timestamp: "2025-01-15T11:45:00Z", status: "completed", results: { fluency_score: 72 } },
    ],
  }

  const data = dashboardData || defaultData

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold font-display">
                Welcome back, <span className="gradient-text">{data.user?.name?.split(" ")[0] || "User"}</span>!
              </h1>
              <p className="text-muted-foreground mt-1">
                {currentUser?.userType === "slp" 
                  ? "Manage your patients and review their recordings"
                  : "Track your progress and unlock achievements"
                }
              </p>
            </div>
            <div className="flex items-center gap-3">
              {currentUser?.userType === "slp" && (
                <Button variant="outline" className="rounded-xl border-primary/20 hover:bg-primary/10" onClick={() => navigate("/patients")}>
                  <User className="h-4 w-4 mr-2" />
                  My Patients
                </Button>
              )}
              <Button variant="outline" className="rounded-xl" onClick={() => navigate("/settings")}>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button className="btn-premium text-white rounded-xl" onClick={() => navigate("/analyze")}>
                <Mic className="h-4 w-4 mr-2" />
                New Analysis
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={BarChart2}
            label="Total Analyses"
            value={data.stats?.totalAnalyses || 0}
            delay={0.1}
            color="from-blue-500 to-cyan-500"
          />
          <StatCard
            icon={Target}
            label="Avg. Fluency"
            value={`${data.stats?.avgFluencyScore || 0}%`}
            trend={data.stats?.improvement > 0 ? "up" : "down"}
            trendValue={`${data.stats?.improvement > 0 ? "+" : ""}${data.stats?.improvement || 0}%`}
            delay={0.2}
            color="from-emerald-500 to-green-500"
          />
          <StatCard
            icon={Flame}
            label="Current Streak"
            value={`${data.stats?.streak || 0} days`}
            delay={0.3}
            color="from-orange-500 to-amber-500"
          />
          <StatCard
            icon={Clock}
            label="Total Practice"
            value={`${Math.round((data.stats?.totalDuration || 0) / 60)} min`}
            delay={0.4}
            color="from-purple-500 to-pink-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Progress Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <Card className="glass border-white/10 dark:border-white/5 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Progress Over Time
                </CardTitle>
                <CardDescription>Your fluency score trend</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={data.progress || []}>
                    <defs>
                      <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      fill="url(#progressGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="glass border-white/10 dark:border-white/5 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center gap-6 py-4">
                <AnimatedScoreCircle score={data.stats?.avgFluencyScore || 0} label="Average Score" />
                
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                    <span className="text-sm text-muted-foreground">Best Score</span>
                    <span className="font-bold text-emerald-500">92%</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                    <span className="text-sm text-muted-foreground">This Week</span>
                    <span className="font-bold">3 sessions</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                    <span className="text-sm text-muted-foreground">Rank</span>
                    <span className="font-bold text-amber-500">Top 15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <Card className="glass border-white/10 dark:border-white/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    Achievements
                  </CardTitle>
                  <CardDescription>Unlock badges by reaching milestones</CardDescription>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-sm font-medium">
                  <Star className="h-4 w-4 fill-amber-500" />
                  {(data.achievements || []).filter((a) => a.unlocked).length} / {(data.achievements || []).length}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {(data.achievements || []).map((achievement, index) => (
                  <AchievementBadge key={achievement.id} achievement={achievement} index={index} />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="glass border-white/10 dark:border-white/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Your latest speech analyses</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate("/results")}>
                  View All
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(data.recentTasks || []).slice(0, 5).map((task, index) => (
                  <motion.div
                    key={task.task_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/results?task_id=${task.task_id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <FileAudio className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Speech Analysis</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(task.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        (task.results?.fluency_score || 0) >= 80
                          ? "bg-emerald-500/10 text-emerald-500"
                          : (task.results?.fluency_score || 0) >= 60
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-red-500/10 text-red-500"
                      }`}>
                        {task.results?.fluency_score || 0}%
                      </div>
                      <div className="flex items-center gap-2">
                        {task.video_url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-full h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedTask(task)
                              setIsVideoModalOpen(true)
                            }}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                    </div>
                  </motion.div>
                ))}

                {(!data.recentTasks || data.recentTasks.length === 0) && (
                  <div className="text-center py-8">
                    <Mic className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No analyses yet</p>
                    <Button className="mt-4" onClick={() => navigate("/analyze")}>
                      Start Your First Analysis
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* My Recordings Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-6"
        >
          <Card className="glass border-white/10 dark:border-white/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Video className="h-5 w-5 text-primary" />
                    My Recordings
                  </CardTitle>
                  <CardDescription>View and playback your speech recordings</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(data.recentTasks || [])
                  .filter((task) => task.video_url)
                  .slice(0, 6)
                  .map((task, index) => (
                    <motion.div
                      key={task.task_id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 * index }}
                      className="group relative rounded-xl overflow-hidden bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer border border-border/50 hover:border-primary/50"
                      onClick={() => {
                        setSelectedTask(task)
                        setIsVideoModalOpen(true)
                      }}
                    >
                      {/* Video Thumbnail/Preview */}
                      <div className="aspect-video bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center relative">
                        <Video className="h-12 w-12 text-muted-foreground/50" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
                          <motion.div
                            initial={{ scale: 0 }}
                            whileHover={{ scale: 1.1 }}
                            className="p-3 rounded-full bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Play className="h-6 w-6 text-white fill-white" />
                          </motion.div>
                        </div>
                        {/* Fluency Score Badge */}
                        <div
                          className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold ${
                            (task.results?.fluency_score || 0) >= 80
                              ? "bg-emerald-500/90 text-white"
                              : (task.results?.fluency_score || 0) >= 60
                              ? "bg-amber-500/90 text-white"
                              : "bg-red-500/90 text-white"
                          }`}
                        >
                          {task.results?.fluency_score || 0}%
                        </div>
                      </div>
                      {/* Recording Details */}
                      <div className="p-3">
                        <p className="font-medium text-sm truncate">
                          Recording {task.task_id?.slice(0, 8)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(task.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-muted-foreground">
                            {task.results?.analysis_details?.language === "hi" ? "🇮🇳 Hindi" :
                             task.results?.analysis_details?.language === "mr" ? "🇮🇳 Marathi" :
                             "🇬🇧 English"}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/results?task_id=${task.task_id}`)
                            }}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Details
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>

              {(data.recentTasks || []).filter((t) => t.video_url).length === 0 && (
                <div className="text-center py-8">
                  <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No recordings yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Record your speech to see it here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Video Player Modal */}
      <VideoPlayerModal
        isOpen={isVideoModalOpen}
        onClose={() => {
          setIsVideoModalOpen(false)
          setSelectedTask(null)
        }}
        videoUrl={selectedTask?.video_url}
        taskId={selectedTask?.task_id}
        stutterEvents={selectedTask?.results?.stuttering_events || []}
      />
    </div>
  )
}
