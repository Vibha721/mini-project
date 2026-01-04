"use client"

import React, { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { 
  Calendar, TrendingUp, Smile, Meh, Frown, Heart, Plus, Brain, Clock, Users, Award, 
  ArrowRight, CheckCircle, Play, AlertCircle, Sparkles, Moon, BookOpen, Star, 
  Volume2, BookMarked, Pause, Square, PlayCircle, Loader2, Flower2, Wind, 
  Waves, Sun, Leaf, Activity, Timer, Zap
} from "lucide-react"
import Link from "next/link"
import quizService from "@/services/quiz"
import { useToast } from "@/components/ui/use-toast"
import { getToken } from "@/services/auth"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Dummy mood data for the chart
const moodData = [
  { date: "Jan 15", mood: 7, label: "Good" },
  { date: "Jan 16", mood: 5, label: "Okay" },
  { date: "Jan 17", mood: 8, label: "Great" },
  { date: "Jan 18", mood: 6, label: "Good" },
  { date: "Jan 19", mood: 4, label: "Low" },
  { date: "Jan 20", mood: 7, label: "Good" },
  { date: "Jan 21", mood: 9, label: "Excellent" },
]

const moodOptions = [
  { value: 1, label: "Very Low", icon: Frown, color: "text-red-500" },
  { value: 2, label: "Low", icon: Frown, color: "text-red-400" },
  { value: 3, label: "Poor", icon: Meh, color: "text-orange-500" },
  { value: 4, label: "Below Average", icon: Meh, color: "text-orange-400" },
  { value: 5, label: "Okay", icon: Meh, color: "text-yellow-500" },
  { value: 6, label: "Good", icon: Smile, color: "text-green-400" },
  { value: 7, label: "Very Good", icon: Smile, color: "text-green-500" },
  { value: 8, label: "Great", icon: Smile, color: "text-green-600" },
  { value: 9, label: "Excellent", icon: Smile, color: "text-blue-500" },
  { value: 10, label: "Amazing", icon: Smile, color: "text-blue-600" },
]

// Bedtime stories data
const bedtimeStories = [
  {
    id: 1,
    title: "The Peaceful Forest",
    description: "A calming journey through a serene forest where worries fade away",
    duration: "5 min",
    category: "Nature",
    content: `Once upon a time, in a land far away, there was a peaceful forest where the trees whispered gentle secrets to anyone who would listen.

As you walk along the soft, moss-covered path, you notice how the sunlight filters through the leaves, creating dancing patterns on the ground. The air is fresh and cool, filled with the sweet scent of wildflowers.

You find a comfortable spot beneath an ancient oak tree, its branches spreading wide like protective arms. As you sit down, you feel the earth supporting you, grounding you in this moment of peace.

The forest sounds begin to surround you—the gentle rustle of leaves, the distant song of birds, the soft murmur of a nearby stream. Each sound is like a note in a lullaby, helping your mind to slow down and find rest.

You close your eyes and take a deep breath. With each exhale, you release the worries of the day. With each inhale, you breathe in the calm and tranquility of this magical place.

The forest wraps you in its embrace, and you feel safe, secure, and at peace. Your body begins to relax, your mind grows quiet, and you drift into a state of deep, restorative rest.

In this peaceful forest, all is well, and you are exactly where you need to be.`,
    readingTime: 5,
    mood: "Calming"
  },
  {
    id: 2,
    title: "The Starlit Sky",
    description: "A gentle story about finding peace under a blanket of stars",
    duration: "6 min",
    category: "Cosmic",
    content: `Imagine yourself lying on a soft blanket in a meadow, looking up at a sky filled with countless stars.

The night is clear and still. Above you, the stars twinkle like distant candles, each one a tiny light in the vast darkness. The moon, round and gentle, casts a soft silver glow over everything.

As you gaze upward, you begin to feel smaller in the best way—not insignificant, but connected to something much larger than yourself. The universe stretches out infinitely, and you are a part of it.

You notice how your breathing naturally slows to match the peaceful rhythm of the night. The worries that seemed so big during the day now feel small and distant, like the stars themselves.

Each star seems to whisper a message of peace: "You are safe. You are loved. All is well."

The gentle breeze carries the scent of night-blooming flowers, and you feel completely at ease. Your eyelids grow heavy, and you know it's time to rest.

As you drift off to sleep, you carry with you the peace of the starlit sky, knowing that tomorrow will bring new possibilities and new light.`,
    readingTime: 6,
    mood: "Peaceful"
  },
  {
    id: 3,
    title: "The Ocean's Lullaby",
    description: "Let the gentle waves wash away your stress and bring you tranquility",
    duration: "7 min",
    category: "Ocean",
    content: `Picture yourself on a beautiful beach at sunset. The sand is warm beneath your feet, and the ocean stretches out before you in shades of blue and gold.

You sit down and watch as the waves roll gently toward the shore. Each wave is like a breath—coming in, going out, in a steady, calming rhythm.

The sound of the ocean is like nature's own lullaby. The waves whisper secrets of peace and tranquility, telling you that everything will be okay.

As the sun sets, painting the sky in hues of orange, pink, and purple, you feel a deep sense of gratitude. Gratitude for this moment, for this peace, for the beauty that surrounds you.

You take off your shoes and let your toes sink into the soft sand. With each wave that reaches the shore, you feel your stress being carried away, out to sea.

The ocean has been here for millions of years, and it will continue long after this moment. There's something deeply comforting in that constancy, that eternal rhythm.

You lie back on the sand and close your eyes. The sound of the waves becomes your meditation, your anchor, your path to rest.

As darkness falls and the stars begin to appear, you feel completely relaxed and at peace. The ocean's lullaby sings you to sleep, and you drift away on waves of tranquility.`,
    readingTime: 7,
    mood: "Tranquil"
  },
  {
    id: 4,
    title: "The Garden of Dreams",
    description: "A peaceful garden where flowers bloom and worries fade",
    duration: "5 min",
    category: "Nature",
    content: `You find yourself in the most beautiful garden you've ever seen. Flowers of every color bloom around you—roses, lavender, jasmine, and many others you don't recognize but find enchanting.

The garden paths are made of smooth, warm stones that guide you gently forward. Butterflies dance from flower to flower, and bees hum a gentle melody as they work.

You sit on a comfortable bench beneath a flowering archway. The air is filled with the most delightful scents, each one more soothing than the last.

As you breathe in the garden's fragrance, you feel your body begin to relax. Your shoulders drop, your jaw unclenches, and your mind begins to quiet.

The garden seems to understand you. It offers you peace without asking for anything in return. Here, you can simply be—no expectations, no pressures, just presence.

You watch as a gentle breeze moves through the flowers, making them sway in a slow, graceful dance. The movement is hypnotic, calming, and you feel yourself being drawn into a state of deep relaxation.

The sun is warm but not hot, and you feel perfectly comfortable. You close your eyes and let the garden's peace wash over you.

In this garden of dreams, everything is beautiful, everything is safe, and everything is exactly as it should be. You drift into sleep, surrounded by beauty and peace.`,
    readingTime: 5,
    mood: "Serene"
  },
  {
    id: 5,
    title: "The Mountain's Embrace",
    description: "Find strength and peace in the quiet majesty of the mountains",
    duration: "6 min",
    category: "Nature",
    content: `You stand at the base of a magnificent mountain, its peak reaching up into the clouds. The mountain has stood here for thousands of years, solid and unshakeable.

You begin to climb a gentle path that winds its way up the mountainside. The path is not steep or difficult—it's a peaceful journey, one step at a time.

As you climb, you notice how the air becomes fresher and cleaner. Each breath feels like a gift, filling your lungs with pure, mountain air.

The sounds of the world below fade away, replaced by the quiet sounds of nature—the rustle of leaves, the call of a distant bird, the whisper of the wind.

You find a perfect spot to rest—a flat rock that overlooks a beautiful valley. The view is breathtaking, and you feel a sense of perspective returning to you.

From this height, your worries seem small and manageable. The mountain reminds you that you are strong, that you can handle whatever comes your way.

You sit in silence, feeling the mountain's solid presence supporting you. It has weathered countless storms and still stands tall. You can too.

As the sun begins to set, painting the sky in brilliant colors, you feel completely at peace. The mountain's embrace surrounds you, and you know you are safe, strong, and exactly where you need to be.

You close your eyes and rest, feeling the mountain's strength flow through you, giving you peace and confidence for the journey ahead.`,
    readingTime: 6,
    mood: "Empowering"
  }
]

// Mindful activities data
const mindfulActivities = [
  {
    id: 1,
    title: "Breathing Exercise",
    description: "Simple 4-7-8 breathing technique to calm your mind and body",
    duration: "5 min",
    category: "Breathing",
    icon: Wind,
    color: "bg-blue-500",
    steps: [
      "Find a comfortable seated position or lie down",
      "Close your eyes and relax your shoulders",
      "Inhale through your nose for 4 counts",
      "Hold your breath for 7 counts",
      "Exhale through your mouth for 8 counts",
      "Repeat this cycle 4-8 times",
      "Notice how your body feels more relaxed"
    ],
    benefits: "Reduces stress, improves focus, promotes relaxation"
  },
  {
    id: 2,
    title: "Body Scan Meditation",
    description: "Progressive relaxation technique to release tension throughout your body",
    duration: "10 min",
    category: "Meditation",
    icon: Activity,
    color: "bg-purple-500",
    steps: [
      "Lie down comfortably on your back",
      "Close your eyes and take a few deep breaths",
      "Bring your attention to your toes",
      "Notice any sensations without judgment",
      "Slowly move your attention up through your body",
      "Scan each part: feet, legs, torso, arms, head",
      "Release any tension you notice",
      "End with a few deep breaths"
    ],
    benefits: "Reduces physical tension, improves body awareness, promotes deep relaxation"
  },
  {
    id: 3,
    title: "Mindful Walking",
    description: "Walking meditation to connect with your body and surroundings",
    duration: "10 min",
    category: "Movement",
    icon: Leaf,
    color: "bg-green-500",
    steps: [
      "Find a quiet path or space to walk",
      "Start walking at a slower pace than usual",
      "Focus on the sensation of your feet touching the ground",
      "Notice the movement of your legs and body",
      "Pay attention to your breathing as you walk",
      "Observe your surroundings without judgment",
      "If your mind wanders, gently return to your steps",
      "Continue for 5-10 minutes"
    ],
    benefits: "Reduces anxiety, improves mood, connects mind and body"
  },
  {
    id: 4,
    title: "Gratitude Practice",
    description: "Reflect on things you're grateful for to shift your perspective",
    duration: "5 min",
    category: "Reflection",
    icon: Sun,
    color: "bg-yellow-500",
    steps: [
      "Find a quiet, comfortable space",
      "Take three deep breaths to center yourself",
      "Think of three things you're grateful for today",
      "They can be big or small - a person, experience, or simple pleasure",
      "For each one, take a moment to really feel the gratitude",
      "Notice how this makes you feel",
      "Write them down if you'd like to remember them",
      "End with a moment of appreciation"
    ],
    benefits: "Improves mood, reduces stress, increases positive emotions"
  },
  {
    id: 5,
    title: "Progressive Muscle Relaxation",
    description: "Tense and release different muscle groups to achieve deep relaxation",
    duration: "15 min",
    category: "Relaxation",
    icon: Waves,
    color: "bg-teal-500",
    steps: [
      "Lie down or sit comfortably",
      "Take a few deep breaths to begin",
      "Tense the muscles in your feet for 5 seconds, then release",
      "Move to your calves, tense for 5 seconds, then release",
      "Continue up your body: thighs, glutes, abdomen, hands, arms, shoulders",
      "Tense your face muscles, then release",
      "Notice the difference between tension and relaxation",
      "End with a full body scan, feeling completely relaxed"
    ],
    benefits: "Reduces physical tension, improves sleep, decreases anxiety"
  },
  {
    id: 6,
    title: "Loving-Kindness Meditation",
    description: "Cultivate compassion for yourself and others",
    duration: "10 min",
    category: "Meditation",
    icon: Flower2,
    color: "bg-pink-500",
    steps: [
      "Sit comfortably with your eyes closed",
      "Take a few deep, calming breaths",
      "Bring to mind someone you love and care about",
      "Silently repeat: 'May you be happy, may you be healthy, may you be safe, may you be at peace'",
      "Now direct these wishes toward yourself",
      "Extend them to someone neutral in your life",
      "Finally, extend them to all beings everywhere",
      "Notice the warmth and compassion in your heart"
    ],
    benefits: "Increases compassion, reduces negative emotions, improves relationships"
  },
  {
    id: 7,
    title: "5-4-3-2-1 Grounding Technique",
    description: "Use your senses to anchor yourself in the present moment",
    duration: "3 min",
    category: "Grounding",
    icon: Zap,
    color: "bg-orange-500",
    steps: [
      "Take a deep breath and look around you",
      "Name 5 things you can see",
      "Name 4 things you can touch",
      "Name 3 things you can hear",
      "Name 2 things you can smell",
      "Name 1 thing you can taste",
      "Take another deep breath",
      "Notice how you feel more present and grounded"
    ],
    benefits: "Reduces anxiety, stops racing thoughts, brings you to the present"
  },
  {
    id: 8,
    title: "Mindful Eating",
    description: "Practice eating with full awareness and presence",
    duration: "10 min",
    category: "Mindfulness",
    icon: Sun,
    color: "bg-amber-500",
    steps: [
      "Choose a small piece of food (fruit, nut, or small snack)",
      "Before eating, observe it with all your senses",
      "Notice its color, texture, and smell",
      "Take a small bite and place it in your mouth",
      "Chew slowly, noticing the taste and texture",
      "Pay attention to the sensations as you swallow",
      "Continue eating mindfully, one bite at a time",
      "Notice how this changes your relationship with food"
    ],
    benefits: "Improves digestion, increases satisfaction, promotes healthy eating"
  }
]

export default function SelfCarePage() {
  const searchParams = useSearchParams()
  const initialTab = searchParams.get("tab") === "quizzes" ? "quizzes" : searchParams.get("tab") === "stories" ? "stories" : searchParams.get("tab") === "session" ? "session" : "tracker"
  const [activeTab, setActiveTab] = useState(initialTab)
  const [selectedStory, setSelectedStory] = useState<number | null>(null)
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [sessionTimer, setSessionTimer] = useState<number | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speechRate, setSpeechRate] = useState(0.9) // Slightly slower for bedtime stories
  const [speechPitch, setSpeechPitch] = useState(1.0)
  const [speechVolume, setSpeechVolume] = useState(1.0)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  
  // Tracker state
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [notes, setNotes] = useState("")
  const [moodData, setMoodData] = useState<Array<{ date: string; mood: number; label: string }>>([])
  const [moodStats, setMoodStats] = useState<{
    averageMood: number;
    streak: number;
    bestDay: { date: string; mood: number } | null;
  } | null>(null)
  const [loadingMoods, setLoadingMoods] = useState(false)
  
  // Quizzes state
  const [quizzes, setQuizzes] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true)
        const token = getToken()
        if (!token) {
          console.error("No auth token found")
          setAuthError(true)
          return
        }
        
        const response = await quizService.getAllQuizzes()
        if (response.success) {
          setQuizzes(response.data.map((quiz: any) => ({
            ...quiz,
            icon: Brain,
            color: getRandomColor(),
          })))
        }
      } catch (error: any) {
        console.error("Failed to fetch quizzes:", error)
        if (error.response && error.response.status === 401) {
          setAuthError(true)
        } else {
          toast({
            title: "Error",
            description: "Failed to load quizzes. Please try again later.",
            variant: "destructive",
          })
        }
      } finally {
        setLoading(false)
      }
    }

    fetchQuizzes()
  }, [toast, router])

  // Initialize speech synthesis and load voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
      
      const loadVoices = () => {
        const voices = synthRef.current?.getVoices() || []
        if (voices.length > 0) {
          setAvailableVoices(voices)
          // Prefer a female voice for bedtime stories, or default to first available
          if (!selectedVoice) {
            const preferredVoice = voices.find(v => 
              v.name.toLowerCase().includes('female') || 
              v.name.toLowerCase().includes('zira') ||
              v.name.toLowerCase().includes('samantha') ||
              v.name.toLowerCase().includes('karen') ||
              v.name.toLowerCase().includes('susan')
            ) || voices.find(v => v.lang.startsWith('en')) || voices[0]
            setSelectedVoice(preferredVoice || null)
          }
        }
      }
      
      // Try loading immediately
      loadVoices()
      
      // Some browsers load voices asynchronously
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices
      }
      
      // Also try loading after a short delay (some browsers need this)
      const timeoutId = setTimeout(() => {
        loadVoices()
      }, 100)
      
      // Force a refresh of voices (some browsers need this)
      if (synthRef.current.getVoices().length === 0) {
        // Trigger voiceschanged event by speaking and canceling
        const tempUtterance = new SpeechSynthesisUtterance('')
        synthRef.current.speak(tempUtterance)
        synthRef.current.cancel()
      }
      
      return () => {
        clearTimeout(timeoutId)
        // Cleanup: stop any ongoing speech when component unmounts
        if (synthRef.current) {
          synthRef.current.cancel()
        }
      }
    }
  }, [selectedVoice])

  // Cleanup on story change
  useEffect(() => {
    if (selectedStory === null) {
      if (synthRef.current) {
        synthRef.current.cancel()
        setIsPlaying(false)
        setIsPaused(false)
      }
    }
  }, [selectedStory])

  const startSpeech = (text: string) => {
    if (!synthRef.current || !selectedVoice) {
      toast({
        title: "Voice Not Available",
        description: "Text-to-speech is not available in your browser. Please read the story manually.",
        variant: "destructive",
      })
      return
    }

    // Stop any ongoing speech
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = selectedVoice
    utterance.rate = speechRate
    utterance.pitch = speechPitch
    utterance.volume = speechVolume
    utterance.lang = selectedVoice.lang || 'en-US'

    utterance.onstart = () => {
      setIsPlaying(true)
      setIsPaused(false)
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      setIsPlaying(false)
      setIsPaused(false)
      toast({
        title: "Playback Error",
        description: "There was an error playing the story. Please try again.",
        variant: "destructive",
      })
    }

    utteranceRef.current = utterance
    synthRef.current.speak(utterance)
  }

  const pauseSpeech = () => {
    if (synthRef.current && isPlaying) {
      synthRef.current.pause()
      setIsPaused(true)
    }
  }

  const resumeSpeech = () => {
    if (synthRef.current && isPaused) {
      synthRef.current.resume()
      setIsPaused(false)
    }
  }

  const stopSpeech = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsPlaying(false)
      setIsPaused(false)
      utteranceRef.current = null
    }
  }

  const getRandomColor = () => {
    const colors = [
      "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-indigo-500", 
      "bg-orange-500", "bg-teal-500", "bg-pink-500", "bg-red-500"
    ]
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // Load mood data
  useEffect(() => {
    const loadMoodData = async () => {
      try {
        setLoadingMoods(true)
        const statsResponse = await moodService.getMoodStats(7)
        if (statsResponse.success && statsResponse.data) {
          setMoodStats({
            averageMood: statsResponse.data.averageMood,
            streak: statsResponse.data.streak,
            bestDay: statsResponse.data.bestDay
          })
          // Format chart data with proper dates
          const formattedChartData = (statsResponse.data.chartData || []).map((entry: any) => {
            const date = entry.dateISO ? new Date(entry.dateISO) : new Date(entry.date);
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return {
              ...entry,
              date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
              dateISO: entry.dateISO || entry.date
            };
          });
          setMoodData(formattedChartData)
        }
      } catch (error: any) {
        console.error('Failed to load mood data:', error)
        // Use default data if API fails - with 2025 dates
        const today = new Date();
        const currentYear = today.getFullYear();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const defaultData = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          defaultData.push({
            date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
            dateISO: date.toISOString().split('T')[0],
            mood: [7, 5, 8, 6, 4, 7, 9][i],
            label: ['Good', 'Okay', 'Great', 'Good', 'Low', 'Good', 'Excellent'][i]
          });
        }
        setMoodData(defaultData)
      } finally {
        setLoadingMoods(false)
      }
    }

    if (activeTab === 'tracker') {
      loadMoodData()
    }
  }, [activeTab])

  const handleSubmitMood = async () => {
    if (!selectedMood) return

    try {
      setLoadingMoods(true)
      const response = await moodService.logMood(selectedMood, notes)
      
      if (response.success) {
        setSelectedMood(null)
        setNotes("")
        toast({
          title: "Mood Logged",
          description: response.message || "Your mood has been recorded successfully!",
        })
        
        // Immediately reload mood data to show the update
        const statsResponse = await moodService.getMoodStats(7)
        if (statsResponse.success && statsResponse.data) {
          setMoodStats({
            averageMood: statsResponse.data.averageMood,
            streak: statsResponse.data.streak,
            bestDay: statsResponse.data.bestDay
          })
          // Format chart data with proper dates
          const formattedChartData = (statsResponse.data.chartData || []).map((entry: any) => {
            const date = entry.dateISO ? new Date(entry.dateISO) : new Date(entry.date);
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return {
              ...entry,
              date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
              dateISO: entry.dateISO || entry.date
            };
          });
          setMoodData(formattedChartData)
        }
      }
    } catch (error: any) {
      console.error('Failed to log mood:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to log mood. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingMoods(false)
    }
  }

  const averageMood = moodStats?.averageMood || (moodData.length > 0 
    ? moodData.reduce((sum, entry) => sum + entry.mood, 0) / moodData.length 
    : 0)
  const categories = ["All", ...Array.from(new Set(quizzes.map(quiz => quiz.category)))]
  const filteredQuizzes = selectedCategory === "All" ? quizzes : quizzes.filter((quiz) => quiz.category === selectedCategory)
  const completedQuizzes = quizzes.filter((quiz) => quiz.completed).length
  const averageScore = quizzes.filter((quiz) => quiz.completed && quiz.score !== null).length > 0
    ? Math.round(quizzes.filter((quiz) => quiz.completed && quiz.score !== null).reduce((sum, quiz) => sum + (quiz.score || 0), 0) /
      quizzes.filter((quiz) => quiz.completed && quiz.score !== null).length)
    : 0
  const timeInvested = completedQuizzes * 7

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Self Care</h1>
              <p className="text-lg text-muted-foreground">
                Track your mood, explore mental health quizzes, and enjoy calming bedtime stories to support your well-being journey
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-3xl grid-cols-4">
            <TabsTrigger value="tracker" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Mood Tracker
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Quizzes
            </TabsTrigger>
            <TabsTrigger value="session" className="flex items-center gap-2">
              <Flower2 className="w-4 h-4" />
              Mindful Activities
            </TabsTrigger>
            <TabsTrigger value="stories" className="flex items-center gap-2">
              <Moon className="w-4 h-4" />
              Bedtime Stories
            </TabsTrigger>
          </TabsList>

          {/* Tracker Tab */}
          <TabsContent value="tracker" className="space-y-8 mt-8">
            {/* Quick Stats */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Average Mood
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {loadingMoods ? '...' : averageMood > 0 ? `${averageMood.toFixed(1)}/10` : 'N/A'}
                  </div>
                  <p className="text-sm text-muted-foreground">Last 7 days</p>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Tracking Streak
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {loadingMoods ? '...' : moodStats?.streak || 0} days
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {moodStats && moodStats.streak > 0 ? 'Keep it up!' : 'Start tracking today!'}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Best Day
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {loadingMoods ? '...' : moodStats?.bestDay 
                      ? new Date(moodStats.bestDay.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : 'N/A'}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {moodStats?.bestDay 
                      ? `${moodStats.bestDay.mood >= 8 ? 'Excellent' : moodStats.bestDay.mood >= 6 ? 'Good' : 'Okay'} mood`
                      : 'No entries yet'}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Mood Chart */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-xl">Mood Trends</CardTitle>
                  <CardDescription>Your emotional patterns over the past week</CardDescription>
                </CardHeader>
                <CardContent>
                  {moodData.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={moodData}>
                          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                          <XAxis dataKey="date" className="text-xs" />
                          <YAxis domain={[0, 10]} className="text-xs" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "8px",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="mood"
                            stroke="hsl(var(--primary))"
                            strokeWidth={3}
                            dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      <p>No mood data yet. Start logging your mood to see trends!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Today's Mood Entry */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-xl">How are you feeling today?</CardTitle>
                  <CardDescription>Rate your current mood and add any notes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Select your mood (1-10)</Label>
                    <div className="grid grid-cols-5 gap-2">
                      {moodOptions.map((option) => {
                        const Icon = option.icon
                        return (
                          <Button
                            key={option.value}
                            variant={selectedMood === option.value ? "default" : "outline"}
                            className={`h-12 flex flex-col gap-1 ${
                              selectedMood === option.value
                                ? "bg-primary text-primary-foreground"
                                : "bg-transparent hover:bg-accent"
                            }`}
                            onClick={() => setSelectedMood(option.value)}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-xs">{option.value}</span>
                          </Button>
                        )
                      })}
                    </div>
                    {selectedMood && (
                      <Badge variant="secondary" className="w-fit">
                        {moodOptions.find((opt) => opt.value === selectedMood)?.label}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-sm font-medium">
                      Notes (optional)
                    </Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What's on your mind? Any specific events or feelings you'd like to note..."
                      className="bg-background border-border/60 focus:border-primary min-h-20"
                    />
                  </div>

                  <Button
                    onClick={handleSubmitMood}
                    disabled={!selectedMood || loadingMoods}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {loadingMoods ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Logging...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Log Today's Mood
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent Entries */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl">Recent Entries</CardTitle>
                <CardDescription>Your mood history and notes</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingMoods ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : moodData.length > 0 ? (
                  <div className="space-y-4">
                    {moodData
                      .slice()
                      .reverse()
                      .slice(0, 5)
                      .map((entry, index) => {
                        const entryDate = entry.dateISO ? new Date(entry.dateISO) : new Date(entry.date);
                        const currentYear = new Date().getFullYear();
                        return (
                          <div key={index} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <span className="text-sm font-semibold text-primary">{entry.mood}</span>
                              </div>
                              <div>
                                <p className="font-medium text-foreground">{entry.label}</p>
                                <p className="text-sm text-muted-foreground">
                                  {entryDate.toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            <Badge variant="outline">{entry.mood}/10</Badge>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No mood entries yet. Start tracking your mood today!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quizzes Tab */}
          <TabsContent value="quizzes" className="space-y-8 mt-8">
            {authError ? (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Authentication Error</AlertTitle>
                <AlertDescription>
                  Your session has expired or you are not logged in. Please sign in again to access this page.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                {/* Progress Overview */}
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Completed
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">
                        {completedQuizzes}/{quizzes.length}
                      </div>
                      <p className="text-sm text-muted-foreground">Quizzes finished</p>
                    </CardContent>
                  </Card>

                  <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        Average Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{averageScore.toFixed(0)}%</div>
                      <p className="text-sm text-muted-foreground">Great progress!</p>
                    </CardContent>
                  </Card>

                  <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Time Invested
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{timeInvested} min</div>
                      <p className="text-sm text-muted-foreground">Learning time</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category)}
                      className={
                        selectedCategory === category ? "bg-primary text-primary-foreground" : "bg-transparent hover:bg-accent"
                      }
                    >
                      {category}
                    </Button>
                  ))}
                </div>

                {/* Quiz Grid */}
                {loading ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <Card key={i} className="border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                          <div className="h-12 w-12 bg-muted animate-pulse rounded-xl mb-4"></div>
                          <div className="h-6 w-full bg-muted animate-pulse rounded mb-2"></div>
                          <div className="h-16 w-full bg-muted animate-pulse rounded"></div>
                        </CardHeader>
                        <CardContent>
                          <div className="h-24 w-full bg-muted animate-pulse rounded"></div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredQuizzes.map((quiz) => {
                      const Icon = quiz.icon
                      return (
                        <Card
                          key={quiz.id}
                          className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300 group"
                        >
                          <CardHeader className="space-y-4">
                            <div className="flex items-start justify-between">
                              <div className={`w-12 h-12 ${quiz.color} rounded-xl flex items-center justify-center`}>
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              {quiz.completed && (
                                <Badge variant="secondary" className="bg-green-100 text-green-800">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Completed
                                </Badge>
                              )}
                            </div>
                            <div>
                              <CardTitle className="text-lg group-hover:text-primary transition-colors">{quiz.title}</CardTitle>
                              <CardDescription className="mt-2 leading-relaxed">{quiz.description}</CardDescription>
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-4">
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {quiz.duration}
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {quiz.questions} questions
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {quiz.category}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {quiz.difficulty}
                              </Badge>
                            </div>

                            {quiz.completed && quiz.score && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">Your Score</span>
                                  <span className="font-medium text-foreground">{quiz.score}%</span>
                                </div>
                                <Progress value={quiz.score} className="h-2" />
                              </div>
                            )}

                            <Link href={`/dashboard/quizzes/${quiz.id}`}>
                              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                                {quiz.completed ? (
                                  <>
                                    <Award className="w-4 h-4 mr-2" />
                                    Review Results
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-4 h-4 mr-2" />
                                    Start Quiz
                                  </>
                                )}
                                <ArrowRight className="w-4 h-4 ml-2" />
                              </Button>
                            </Link>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}

                {/* Learning Resources */}
                <Card className="border-border/50 bg-gradient-to-r from-primary/5 to-accent/10 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Brain className="w-5 h-5 text-primary" />
                      Why Take Mental Health Quizzes?
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Self-Awareness</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Gain insights into your mental health patterns, triggers, and strengths through structured
                          assessments.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Learn New Skills</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Discover evidence-based techniques for managing stress, anxiety, and improving overall well-being.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Track Progress</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Monitor your growth and understanding over time with retakeable assessments and progress tracking.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Personalized Insights</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Receive tailored recommendations and resources based on your quiz results and learning preferences.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Bedtime Stories Tab */}
          <TabsContent value="stories" className="space-y-8 mt-8">
            {selectedStory ? (
              // Story Reader View
              <div className="space-y-6">
                <Button
                  variant="outline"
                  onClick={() => setSelectedStory(null)}
                  className="mb-4"
                >
                  <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                  Back to Stories
                </Button>
                
                {bedtimeStories.find(s => s.id === selectedStory) && (() => {
                  const story = bedtimeStories.find(s => s.id === selectedStory)!
                  return (
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-2xl flex items-center gap-2">
                              <Moon className="w-6 h-6 text-primary" />
                              {story.title}
                            </CardTitle>
                            <CardDescription className="mt-2">{story.description}</CardDescription>
                          </div>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                            {story.mood}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="prose prose-lg max-w-none dark:prose-invert">
                          <div className="text-foreground leading-relaxed whitespace-pre-line text-lg">
                            {story.content}
                          </div>
                        </div>
                        {/* Voice Controls */}
                        <Card className="mt-8 border-primary/20 bg-primary/5">
                          <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Volume2 className="w-5 h-5 text-primary" />
                              Listen to Story
                            </CardTitle>
                            <CardDescription>
                              Let the story be read to you for a relaxing bedtime experience
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            {/* Voice Selection */}
                            {availableVoices.length > 0 && (
                              <div className="space-y-2">
                                <Label htmlFor="voice-select">Voice</Label>
                                <Select
                                  value={selectedVoice?.name || ''}
                                  onValueChange={(value) => {
                                    const voice = availableVoices.find(v => v.name === value)
                                    setSelectedVoice(voice || null)
                                    if (isPlaying) {
                                      stopSpeech()
                                      startSpeech(story.content)
                                    }
                                  }}
                                >
                                  <SelectTrigger id="voice-select">
                                    <SelectValue placeholder="Select a voice" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {availableVoices
                                      .filter(v => v.lang.startsWith('en'))
                                      .map((voice) => (
                                        <SelectItem key={voice.name} value={voice.name}>
                                          {voice.name} ({voice.lang})
                                        </SelectItem>
                                      ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            {/* Speech Settings */}
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <Label>Speed</Label>
                                  <span className="text-sm text-muted-foreground">{speechRate.toFixed(1)}x</span>
                                </div>
                                <Slider
                                  value={[speechRate]}
                                  onValueChange={([value]) => {
                                    setSpeechRate(value)
                                    if (isPlaying) {
                                      stopSpeech()
                                      startSpeech(story.content)
                                    }
                                  }}
                                  min={0.5}
                                  max={1.5}
                                  step={0.1}
                                  className="w-full"
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <Label>Pitch</Label>
                                  <span className="text-sm text-muted-foreground">{speechPitch.toFixed(1)}</span>
                                </div>
                                <Slider
                                  value={[speechPitch]}
                                  onValueChange={([value]) => {
                                    setSpeechPitch(value)
                                    if (isPlaying) {
                                      stopSpeech()
                                      startSpeech(story.content)
                                    }
                                  }}
                                  min={0.5}
                                  max={2.0}
                                  step={0.1}
                                  className="w-full"
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <Label>Volume</Label>
                                  <span className="text-sm text-muted-foreground">{Math.round(speechVolume * 100)}%</span>
                                </div>
                                <Slider
                                  value={[speechVolume]}
                                  onValueChange={([value]) => setSpeechVolume(value[0])}
                                  min={0}
                                  max={1}
                                  step={0.1}
                                  className="w-full"
                                />
                              </div>
                            </div>

                            {/* Playback Controls */}
                            <div className="flex items-center gap-3">
                              {!isPlaying && !isPaused && (
                                <Button
                                  onClick={() => startSpeech(story.content)}
                                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                                  disabled={!selectedVoice}
                                >
                                  <PlayCircle className="w-5 h-5 mr-2" />
                                  Play Story
                                </Button>
                              )}
                              
                              {isPlaying && !isPaused && (
                                <>
                                  <Button
                                    onClick={pauseSpeech}
                                    variant="outline"
                                    className="flex-1"
                                  >
                                    <Pause className="w-5 h-5 mr-2" />
                                    Pause
                                  </Button>
                                  <Button
                                    onClick={stopSpeech}
                                    variant="outline"
                                  >
                                    <Square className="w-5 h-5" />
                                  </Button>
                                </>
                              )}

                              {isPaused && (
                                <>
                                  <Button
                                    onClick={resumeSpeech}
                                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                                  >
                                    <PlayCircle className="w-5 h-5 mr-2" />
                                    Resume
                                  </Button>
                                  <Button
                                    onClick={stopSpeech}
                                    variant="outline"
                                  >
                                    <Square className="w-5 h-5" />
                                  </Button>
                                </>
                              )}
                            </div>

                            {availableVoices.length === 0 && (
                              <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription className="space-y-2">
                                  <p>
                                    {typeof window !== 'undefined' && 'speechSynthesis' in window
                                      ? "Voices are loading. This may take a few seconds..."
                                      : "Your browser doesn't support text-to-speech. Please use Chrome, Edge, or Safari for voice features."}
                                  </p>
                                  {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        if (synthRef.current) {
                                          const voices = synthRef.current.getVoices()
                                          if (voices.length > 0) {
                                            setAvailableVoices(voices)
                                            const preferredVoice = voices.find(v => 
                                              v.name.toLowerCase().includes('female') || 
                                              v.name.toLowerCase().includes('zira') ||
                                              v.name.toLowerCase().includes('samantha') ||
                                              v.name.toLowerCase().includes('karen')
                                            ) || voices.find(v => v.lang.startsWith('en')) || voices[0]
                                            setSelectedVoice(preferredVoice || null)
                                            toast({
                                              title: "Voices Loaded",
                                              description: "You can now select a voice and play the story.",
                                            })
                                          } else {
                                            toast({
                                              title: "Still Loading",
                                              description: "Please wait a moment longer or try refreshing the page.",
                                            })
                                          }
                                        }
                                      }}
                                    >
                                      Retry Loading Voices
                                    </Button>
                                  )}
                                </AlertDescription>
                              </Alert>
                            )}
                            
                            {availableVoices.length > 0 && !selectedVoice && (
                              <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                  Please select a voice from the dropdown above to start listening.
                                </AlertDescription>
                              </Alert>
                            )}
                          </CardContent>
                        </Card>

                        <div className="mt-6 pt-6 border-t border-border/50 flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {story.readingTime} min read
                            </div>
                            <div className="flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {story.category}
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            onClick={() => {
                              stopSpeech()
                              toast({
                                title: "Sweet Dreams",
                                description: "We hope this story helps you find peace and rest.",
                              })
                            }}
                          >
                            <BookMarked className="w-4 h-4 mr-2" />
                            Mark as Read
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })()}
              </div>
            ) : (
              // Stories List View
              <>
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-foreground mb-2">Bedtime Stories</h2>
                    <p className="text-muted-foreground">
                      Calming stories to help you relax, unwind, and drift into peaceful sleep
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid md:grid-cols-3 gap-6">
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          Available Stories
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-foreground">{bedtimeStories.length}</div>
                        <p className="text-sm text-muted-foreground">Calming tales</p>
                      </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <Moon className="w-4 h-4" />
                          Average Reading Time
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-foreground">
                          {Math.round(bedtimeStories.reduce((sum, s) => sum + s.readingTime, 0) / bedtimeStories.length)} min
                        </div>
                        <p className="text-sm text-muted-foreground">Perfect for bedtime</p>
                      </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <Star className="w-4 h-4" />
                          Categories
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-foreground">
                          {new Set(bedtimeStories.map(s => s.category)).size}
                        </div>
                        <p className="text-sm text-muted-foreground">Different themes</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Stories Grid */}
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bedtimeStories.map((story) => (
                      <Card
                        key={story.id}
                        className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300 group cursor-pointer"
                        onClick={() => setSelectedStory(story.id)}
                      >
                        <CardHeader className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                              <Moon className="w-6 h-6 text-purple-500" />
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {story.category}
                            </Badge>
                          </div>
                          <div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">
                              {story.title}
                            </CardTitle>
                            <CardDescription className="mt-2 leading-relaxed">
                              {story.description}
                            </CardDescription>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {story.duration}
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4" />
                              {story.mood}
                            </div>
                            <div className="flex items-center gap-1 text-primary">
                              <Volume2 className="w-4 h-4" />
                              Audio
                            </div>
                          </div>
                          <Button
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedStory(story.id)
                            }}
                          >
                            <BookOpen className="w-4 h-4 mr-2" />
                            Read Story
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Benefits Card */}
                  <Card className="border-border/50 bg-gradient-to-r from-purple-500/5 to-blue-500/5 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Moon className="w-5 h-5 text-purple-500" />
                        Why Bedtime Stories?
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <Star className="w-4 h-4 text-purple-500" />
                            Better Sleep
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Calming narratives help quiet your mind and prepare your body for restful sleep.
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <Heart className="w-4 h-4 text-purple-500" />
                            Stress Relief
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Gentle stories provide a mental escape from daily worries and help reduce anxiety.
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-500" />
                            Mindfulness
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Engaging narratives help you focus on the present moment and practice mindful relaxation.
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <BookMarked className="w-4 h-4 text-purple-500" />
                            Routine Building
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            Creating a bedtime reading habit signals to your body that it's time to wind down and rest.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Mindful Activities Tab */}
          <TabsContent value="session" className="space-y-8 mt-8">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-2">Mindful Activities</h2>
                <p className="text-muted-foreground">
                  Guided practices to help you relax, focus, and find inner peace
                </p>
              </div>

              {/* Quick Stats */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Flower2 className="w-4 h-4" />
                    Available Activities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{mindfulActivities.length}</div>
                  <p className="text-sm text-muted-foreground">Mindful practices to choose from</p>
                </CardContent>
              </Card>

              {/* Activity Selection */}
              {!selectedActivity && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mindfulActivities.map((activity) => {
                    const Icon = activity.icon
                    return (
                      <Card
                        key={activity.id}
                        className="border-border/40 bg-card/30 hover:border-primary/50 cursor-pointer transition-all group"
                        onClick={() => setSelectedActivity(activity.id)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between mb-2">
                            <div className={`w-12 h-12 ${activity.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {activity.duration}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg group-hover:text-primary transition-colors">
                            {activity.title}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {activity.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="secondary" className="text-xs">
                              {activity.category}
                            </Badge>
                          </div>
                          <Button
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedActivity(activity.id)
                            }}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Start Activity
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}

              {/* Activity Guide View */}
              {selectedActivity && (() => {
                const activity = mindfulActivities.find(a => a.id === selectedActivity)!
                const Icon = activity.icon
                return (
                  <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 ${activity.color} rounded-xl flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-2xl">{activity.title}</CardTitle>
                            <CardDescription>{activity.description}</CardDescription>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSelectedActivity(null)
                            setCurrentStep(0)
                          }}
                        >
                          <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                          Back
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {activity.duration}
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline">{activity.category}</Badge>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold mb-3">Steps to Follow</h3>
                        <div className="space-y-3">
                          {activity.steps.map((step, index) => (
                            <div
                              key={index}
                              className={`p-4 rounded-lg border transition-all ${
                                currentStep === index
                                  ? 'border-primary bg-primary/5'
                                  : 'border-border/50 bg-card/30'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                  currentStep === index
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-muted-foreground'
                                }`}>
                                  <span className="text-sm font-semibold">{index + 1}</span>
                                </div>
                                <p className="flex-1 text-foreground leading-relaxed">{step}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4 border-t">
                        <Button
                          variant="outline"
                          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                          disabled={currentStep === 0}
                        >
                          Previous Step
                        </Button>
                        <Button
                          onClick={() => {
                            if (currentStep < activity.steps.length - 1) {
                              setCurrentStep(currentStep + 1)
                            } else {
                              toast({
                                title: "Activity Complete!",
                                description: "Great job completing this mindful activity!",
                              })
                              setSelectedActivity(null)
                              setCurrentStep(0)
                            }
                          }}
                          className="flex-1 bg-primary hover:bg-primary/90"
                        >
                          {currentStep < activity.steps.length - 1 ? (
                            <>
                              Next Step
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Complete Activity
                            </>
                          )}
                        </Button>
                      </div>

                      <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center gap-2">
                            <Heart className="w-4 h-4 text-primary" />
                            Benefits
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-foreground">{activity.benefits}</p>
                        </CardContent>
                      </Card>
                    </CardContent>
                  </Card>
                )
              })()}

            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

