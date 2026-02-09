"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Play, Pause, Volume2, VolumeX, Maximize2, SkipBack, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"

const API_BASE_URL = "http://localhost:10000"

const VideoPlayerModal = ({ isOpen, onClose, videoUrl, taskId, stutterEvents = [] }) => {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => setCurrentTime(video.currentTime)
    const handleLoadedMetadata = () => {
      setDuration(video.duration)
      setIsLoading(false)
    }
    const handleEnded = () => setIsPlaying(false)

    video.addEventListener("timeupdate", handleTimeUpdate)
    video.addEventListener("loadedmetadata", handleLoadedMetadata)
    video.addEventListener("ended", handleEnded)

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate)
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      video.removeEventListener("ended", handleEnded)
    }
  }, [isOpen])

  useEffect(() => {
    // Reset when modal opens
    if (isOpen && videoRef.current) {
      videoRef.current.currentTime = 0
      setCurrentTime(0)
      setIsPlaying(false)
    }
  }, [isOpen])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
    } else {
      video.play()
    }
    setIsPlaying(!isPlaying)
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return

    video.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const handleSeek = (e) => {
    const video = videoRef.current
    if (!video) return

    const rect = e.currentTarget.getBoundingClientRect()
    const pos = (e.clientX - rect.left) / rect.width
    video.currentTime = pos * duration
  }

  const jumpToTime = (time) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = time
    setCurrentTime(time)
  }

  const formatTime = (time) => {
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleFullscreen = () => {
    const video = videoRef.current
    if (!video) return

    if (video.requestFullscreen) {
      video.requestFullscreen()
    } else if (video.webkitRequestFullscreen) {
      video.webkitRequestFullscreen()
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 backdrop-blur-sm p-4 pt-20"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: -20 }}
          className="relative w-full max-w-4xl bg-card rounded-2xl overflow-hidden shadow-2xl my-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-semibold text-lg">Recording Playback</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="rounded-full h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Video Container */}
          <div className="relative bg-black aspect-video">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
                />
              </div>
            )}
            <video
              ref={videoRef}
              src={videoUrl ? `${API_BASE_URL}${videoUrl.startsWith("/") ? "" : "/"}${videoUrl}` : ""}
              className="w-full h-full object-contain"
              playsInline
            />

            {/* Click to play/pause overlay */}
            <div
              className="absolute inset-0 flex items-center justify-center cursor-pointer group"
              onClick={togglePlay}
            >
              {!isPlaying && !isLoading && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="p-6 rounded-full bg-primary/80 backdrop-blur-sm"
                >
                  <Play className="h-12 w-12 text-white fill-white" />
                </motion.div>
              )}
            </div>
          </div>

          {/* Stutter Events Timeline Markers */}
          {stutterEvents.length > 0 && duration > 0 && (
            <div className="relative h-2 bg-muted mx-4 mt-2 rounded-full overflow-visible">
              {stutterEvents.map((event, idx) => {
                const eventTime = event.start || 0
                const position = (eventTime / duration) * 100
                return (
                  <div
                    key={idx}
                    className="absolute -top-1 w-3 h-4 bg-amber-500 rounded cursor-pointer hover:bg-amber-400 transition-colors"
                    style={{ left: `${position}%` }}
                    onClick={() => jumpToTime(eventTime)}
                    title={`${event.type}: ${event.word} at ${formatTime(eventTime)}`}
                  />
                )
              })}
            </div>
          )}

          {/* Controls */}
          <div className="p-4 space-y-3">
            {/* Progress Bar */}
            <div
              className="h-2 bg-muted rounded-full overflow-hidden cursor-pointer group"
              onClick={handleSeek}
            >
              <div
                className="h-full bg-primary rounded-full transition-all group-hover:bg-primary/80"
                style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
              />
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => jumpToTime(Math.max(0, currentTime - 10))}
                  className="rounded-full"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={togglePlay}
                  className="rounded-full h-10 w-10 p-0 bg-primary text-white hover:bg-primary/80"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => jumpToTime(Math.min(duration, currentTime + 10))}
                  className="rounded-full"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground ml-2">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMute}
                  className="rounded-full"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleFullscreen}
                  className="rounded-full"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Stutter Events List */}
          {stutterEvents.length > 0 && (
            <div className="border-t border-border p-4 max-h-48 overflow-y-auto">
              <h4 className="text-sm font-medium mb-2">Stutter Events</h4>
              <div className="space-y-2">
                {stutterEvents.slice(0, 5).map((event, idx) => (
                  <button
                    key={idx}
                    onClick={() => jumpToTime(event.start)}
                    className="w-full flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {formatTime(event.start)}
                      </span>
                      <span className="text-sm font-medium">{event.type}</span>
                      {event.word && (
                        <span className="text-sm text-muted-foreground">
                          "{event.word}"
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        event.severity === "Severe"
                          ? "bg-red-500/10 text-red-500"
                          : event.severity === "Moderate"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}
                    >
                      {event.severity}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default VideoPlayerModal
