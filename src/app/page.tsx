"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Play, Pause, RotateCcw, Volume2, VolumeX, Wind, Coffee, CloudRain, Trees, Moon, Video, PlayCircle, LogOut, Crown, Bell, Target, BookOpen, Calendar, CheckSquare, Plus, Save, X, MessageCircle, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"

type FocusMode = "pomodoro" | "52-17" | "custom"
type BreathingMode = "4-7-8" | "box" | "calm"
type AmbientSound = "rain" | "forest" | "cafe" | "silence"

interface VideoTutorial {
  id: string
  title: string
  description: string
  duration: string
  thumbnail: string
  category: "focus" | "breathing" | "garden" | "intro"
}

interface DailyMission {
  date: string
  goal: string
  completed: boolean
}

interface FocusEntry {
  id: string
  date: string
  duration: number
  feeling: string
  distractions: string
  learnings: string
  goal: string
}

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  blockDistractions: boolean
}

interface Task {
  id: string
  title: string
  completed: boolean
  sessionDate: string
}

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: string
}

const videoTutorials: VideoTutorial[] = [
  {
    id: "intro",
    title: "Bem-vindo ao ClaraMente",
    description: "Conheça todas as funcionalidades do app e como ele pode transformar sua rotina de foco e mindfulness.",
    duration: "2:30",
    thumbnail: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400&h=225&fit=crop",
    category: "intro"
  },
  {
    id: "pomodoro",
    title: "Como usar o Modo Foco",
    description: "Aprenda a configurar sessões de foco com Pomodoro, 52/17 ou modo personalizado para maximizar sua produtividade.",
    duration: "3:15",
    thumbnail: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=225&fit=crop",
    category: "focus"
  },
  {
    id: "sounds",
    title: "Sons Ambientes para Concentração",
    description: "Descubra como os sons de chuva, floresta e café podem melhorar seu foco e criar o ambiente perfeito.",
    duration: "2:45",
    thumbnail: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=225&fit=crop",
    category: "focus"
  },
  {
    id: "breathing-478",
    title: "Respiração 4-7-8 para Relaxamento",
    description: "Técnica poderosa para reduzir ansiedade e melhorar a qualidade do sono. Passo a passo completo.",
    duration: "4:00",
    thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=225&fit=crop",
    category: "breathing"
  },
  {
    id: "breathing-box",
    title: "Box Breathing para Foco",
    description: "Aprenda a técnica de respiração quadrada usada por atletas e profissionais de alto desempenho.",
    duration: "3:30",
    thumbnail: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=400&h=225&fit=crop",
    category: "breathing"
  },
  {
    id: "garden",
    title: "Cultive seu Jardim Mental",
    description: "Entenda como funciona a gamificação e como cada sessão de foco planta uma nova árvore no seu jardim.",
    duration: "2:50",
    thumbnail: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=400&h=225&fit=crop",
    category: "garden"
  },
  {
    id: "achievements",
    title: "Conquistas e Motivação",
    description: "Desbloqueie conquistas, acompanhe seu progresso e mantenha-se motivado com estatísticas detalhadas.",
    duration: "3:20",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=225&fit=crop",
    category: "garden"
  },
  {
    id: "routine",
    title: "Criando uma Rotina de Foco",
    description: "Dicas práticas para integrar o ClaraMente na sua rotina diária e construir hábitos duradouros.",
    duration: "5:00",
    thumbnail: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=225&fit=crop",
    category: "intro"
  }
]

export default function ClaraMente() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState("")
  const [isPremium, setIsPremium] = useState(false)
  
  // Timer states
  const [focusMode, setFocusMode] = useState<FocusMode>("pomodoro")
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [customMinutes, setCustomMinutes] = useState(25)
  
  // Breathing states
  const [breathingMode, setBreathingMode] = useState<BreathingMode>("4-7-8")
  const [breathingActive, setBreathingActive] = useState(false)
  const [breathingPhase, setBreathingPhase] = useState<"inhale" | "hold" | "exhale">("inhale")
  const [breathingProgress, setBreathingProgress] = useState(0)
  
  // Sound states
  const [ambientSound, setAmbientSound] = useState<AmbientSound>("silence")
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(50)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  
  // Garden states
  const [totalSessions, setTotalSessions] = useState(0)
  const [weekSessions, setWeekSessions] = useState([2, 3, 5, 4, 6, 3, 7])
  
  // Active tab
  const [activeTab, setActiveTab] = useState("focus")
  
  // Video states
  const [selectedVideo, setSelectedVideo] = useState<VideoTutorial | null>(null)
  const [videoFilter, setVideoFilter] = useState<"all" | "focus" | "breathing" | "garden" | "intro">("all")

  // Daily Mission states
  const [dailyMission, setDailyMission] = useState<DailyMission | null>(null)
  const [missionInput, setMissionInput] = useState("")
  const [showMissionForm, setShowMissionForm] = useState(false)

  // Focus Diary states
  const [focusEntries, setFocusEntries] = useState<FocusEntry[]>([])
  const [showDiaryForm, setShowDiaryForm] = useState(false)
  const [currentEntry, setCurrentEntry] = useState({
    feeling: "",
    distractions: "",
    learnings: ""
  })

  // Calendar states
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [showEventForm, setShowEventForm] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: "",
    start: "",
    end: "",
    blockDistractions: true
  })

  // Tasks states
  const [tasks, setTasks] = useState<Task[]>([])
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Olá! 👋 Sou seu assistente inteligente do ClaraMente. Posso te ajudar com dúvidas sobre:\n\n• Como usar o timer de foco (Pomodoro, 52/17)\n• Técnicas de respiração\n• Definir missões diárias\n• Gerenciar seu diário de foco\n• Sincronizar com calendário\n• Entender o jardim mental e conquistas\n• Recursos premium\n\nComo posso te ajudar hoje?",
      timestamp: new Date().toISOString()
    }
  ])
  const [chatInput, setChatInput] = useState("")
  const [isChatLoading, setIsChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Check authentication and premium status
  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated")
    const email = localStorage.getItem("userEmail")
    const premiumStatus = localStorage.getItem("isPremium")
    
    if (authStatus === "true" && email) {
      setIsAuthenticated(true)
      setUserEmail(email)
      setIsPremium(premiumStatus === "true")
      
      // Load saved data
      loadDailyMission()
      loadFocusEntries()
      loadCalendarEvents()
      loadTasks()
      loadChatHistory()
    } else {
      router.push("/login")
    }
  }, [router])

  // Load saved data from localStorage
  const loadDailyMission = () => {
    const saved = localStorage.getItem("dailyMission")
    if (saved) {
      const mission = JSON.parse(saved)
      const today = new Date().toDateString()
      if (mission.date === today) {
        setDailyMission(mission)
      } else {
        setDailyMission(null)
      }
    }
  }

  const loadFocusEntries = () => {
    const saved = localStorage.getItem("focusEntries")
    if (saved) {
      setFocusEntries(JSON.parse(saved))
    }
  }

  const loadCalendarEvents = () => {
    const saved = localStorage.getItem("calendarEvents")
    if (saved) {
      setCalendarEvents(JSON.parse(saved))
    }
  }

  const loadTasks = () => {
    const saved = localStorage.getItem("tasks")
    if (saved) {
      setTasks(JSON.parse(saved))
    }
  }

  const loadChatHistory = () => {
    const saved = localStorage.getItem("chatHistory")
    if (saved) {
      const history = JSON.parse(saved)
      if (history.length > 0) {
        setChatMessages(history)
      }
    }
  }

  const saveChatHistory = (messages: ChatMessage[]) => {
    localStorage.setItem("chatHistory", JSON.stringify(messages))
  }

  // Save daily mission
  const saveDailyMission = () => {
    if (!missionInput.trim()) {
      toast.error("Digite um objetivo para o dia")
      return
    }

    const mission: DailyMission = {
      date: new Date().toDateString(),
      goal: missionInput,
      completed: false
    }

    setDailyMission(mission)
    localStorage.setItem("dailyMission", JSON.stringify(mission))
    setMissionInput("")
    setShowMissionForm(false)
    
    toast.success("Missão do dia definida!", {
      description: "Boa sorte com seu objetivo!"
    })
  }

  const completeDailyMission = () => {
    if (dailyMission) {
      const updated = { ...dailyMission, completed: true }
      setDailyMission(updated)
      localStorage.setItem("dailyMission", JSON.stringify(updated))
      
      toast.success("Missão concluída! 🎉", {
        description: "Parabéns por alcançar seu objetivo!"
      })
    }
  }

  // Save focus entry
  const saveFocusEntry = () => {
    if (!currentEntry.feeling || !currentEntry.distractions || !currentEntry.learnings) {
      toast.error("Preencha todos os campos do diário")
      return
    }

    const entry: FocusEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      duration: 25 * 60 - timeLeft,
      feeling: currentEntry.feeling,
      distractions: currentEntry.distractions,
      learnings: currentEntry.learnings,
      goal: dailyMission?.goal || ""
    }

    const updated = [entry, ...focusEntries]
    setFocusEntries(updated)
    localStorage.setItem("focusEntries", JSON.stringify(updated))
    
    setCurrentEntry({ feeling: "", distractions: "", learnings: "" })
    setShowDiaryForm(false)
    
    toast.success("Registro salvo no diário!", {
      description: "Continue refletindo sobre seu progresso"
    })
  }

  // Add calendar event
  const addCalendarEvent = () => {
    if (!newEvent.title || !newEvent.start || !newEvent.end) {
      toast.error("Preencha todos os campos do evento")
      return
    }

    const event: CalendarEvent = {
      id: Date.now().toString(),
      ...newEvent
    }

    const updated = [...calendarEvents, event]
    setCalendarEvents(updated)
    localStorage.setItem("calendarEvents", JSON.stringify(updated))
    
    setNewEvent({ title: "", start: "", end: "", blockDistractions: true })
    setShowEventForm(false)
    
    toast.success("Evento adicionado!", {
      description: newEvent.blockDistractions ? "Distrações serão bloqueadas durante este período" : ""
    })
  }

  // Add task
  const addTask = () => {
    if (!newTaskTitle.trim()) {
      toast.error("Digite o nome da tarefa")
      return
    }

    const task: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      completed: false,
      sessionDate: new Date().toISOString()
    }

    const updated = [...tasks, task]
    setTasks(updated)
    localStorage.setItem("tasks", JSON.stringify(updated))
    
    setNewTaskTitle("")
    setShowTaskForm(false)
    
    toast.success("Tarefa adicionada!")
  }

  const toggleTask = (taskId: string) => {
    const updated = tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    )
    setTasks(updated)
    localStorage.setItem("tasks", JSON.stringify(updated))
    
    const task = updated.find(t => t.id === taskId)
    if (task?.completed) {
      toast.success("Tarefa concluída! ✓")
    }
  }

  const deleteTask = (taskId: string) => {
    const updated = tasks.filter(task => task.id !== taskId)
    setTasks(updated)
    localStorage.setItem("tasks", JSON.stringify(updated))
  }

  // Chat functions
  const sendChatMessage = async () => {
    if (!chatInput.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput.trim(),
      timestamp: new Date().toISOString()
    }

    const updatedMessages = [...chatMessages, userMessage]
    setChatMessages(updatedMessages)
    setChatInput("")
    setIsChatLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: chatInput.trim(),
          context: {
            isPremium,
            totalSessions,
            hasDailyMission: !!dailyMission,
            tasksCount: tasks.length,
            entriesCount: focusEntries.length
          }
        })
      })

      if (!response.ok) {
        throw new Error("Erro ao enviar mensagem")
      }

      const data = await response.json()

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date().toISOString()
      }

      const finalMessages = [...updatedMessages, assistantMessage]
      setChatMessages(finalMessages)
      saveChatHistory(finalMessages)
    } catch (error) {
      toast.error("Erro ao enviar mensagem", {
        description: "Tente novamente em alguns instantes"
      })
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.",
        timestamp: new Date().toISOString()
      }
      
      const finalMessages = [...updatedMessages, errorMessage]
      setChatMessages(finalMessages)
    } finally {
      setIsChatLoading(false)
    }
  }

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages])

  // Request notification permission for premium users
  useEffect(() => {
    if (isPremium && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [isPremium])

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userEmail")
    router.push("/login")
  }

  // Initialize Audio Context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      gainNodeRef.current = audioContextRef.current.createGain()
      gainNodeRef.current.connect(audioContextRef.current.destination)
    }
    
    return () => {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop()
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  // Generate ambient sound using Web Audio API
  const generateAmbientSound = (type: AmbientSound) => {
    if (!audioContextRef.current || !gainNodeRef.current || type === "silence") {
      return
    }

    // Stop previous sound
    if (audioSourceRef.current) {
      audioSourceRef.current.stop()
    }

    const audioContext = audioContextRef.current
    const gainNode = gainNodeRef.current

    // Create oscillators for different ambient sounds
    if (type === "rain") {
      // Rain sound: white noise with filtering
      const bufferSize = audioContext.sampleRate * 2
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
      const data = buffer.getChannelData(0)
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
      
      const source = audioContext.createBufferSource()
      source.buffer = buffer
      source.loop = true
      
      // Low-pass filter for rain effect
      const filter = audioContext.createBiquadFilter()
      filter.type = "lowpass"
      filter.frequency.value = 1000
      
      source.connect(filter)
      filter.connect(gainNode)
      source.start()
      audioSourceRef.current = source
      
    } else if (type === "forest") {
      // Forest sound: combination of low frequency oscillators
      const oscillator1 = audioContext.createOscillator()
      const oscillator2 = audioContext.createOscillator()
      
      oscillator1.type = "sine"
      oscillator1.frequency.value = 200
      oscillator2.type = "sine"
      oscillator2.frequency.value = 150
      
      const merger = audioContext.createChannelMerger(2)
      oscillator1.connect(merger, 0, 0)
      oscillator2.connect(merger, 0, 1)
      
      // Add some white noise for birds
      const bufferSize = audioContext.sampleRate * 2
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
      const data = buffer.getChannelData(0)
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.1
      }
      
      const noiseSource = audioContext.createBufferSource()
      noiseSource.buffer = buffer
      noiseSource.loop = true
      
      const filter = audioContext.createBiquadFilter()
      filter.type = "highpass"
      filter.frequency.value = 2000
      
      noiseSource.connect(filter)
      filter.connect(gainNode)
      merger.connect(gainNode)
      
      oscillator1.start()
      oscillator2.start()
      noiseSource.start()
      
      audioSourceRef.current = oscillator1
      
    } else if (type === "cafe") {
      // Cafe sound: brown noise (deeper than white noise)
      const bufferSize = audioContext.sampleRate * 2
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
      const data = buffer.getChannelData(0)
      
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + (0.02 * white)) / 1.02
        lastOut = data[i]
        data[i] *= 3.5
      }
      
      const source = audioContext.createBufferSource()
      source.buffer = buffer
      source.loop = true
      
      const filter = audioContext.createBiquadFilter()
      filter.type = "lowpass"
      filter.frequency.value = 800
      
      source.connect(filter)
      filter.connect(gainNode)
      source.start()
      audioSourceRef.current = source
    }
  }

  // Handle ambient sound change
  useEffect(() => {
    if (!isMuted && ambientSound !== "silence") {
      generateAmbientSound(ambientSound)
    } else {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop()
        audioSourceRef.current = null
      }
    }
  }, [ambientSound, isMuted])

  // Handle volume change
  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : volume / 100
    }
  }, [volume, isMuted])

  // Timer effect with notifications
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            setTotalSessions((prev) => prev + 1)
            // Atualiza estatísticas da semana
            setWeekSessions((prev) => {
              const newWeek = [...prev]
              newWeek[6] = newWeek[6] + 1
              return newWeek
            })
            
            // Send notification for premium users
            if (isPremium && "Notification" in window && Notification.permission === "granted") {
              new Notification("Sessão Concluída! 🎉", {
                body: "Parabéns! Você completou mais uma sessão de foco.",
                icon: "/icon.svg",
                badge: "/icon.svg"
              })
            }
            
            // Show diary form after session
            setShowDiaryForm(true)
            
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, isPremium])

  // Breathing effect
  useEffect(() => {
    if (!breathingActive) return

    const timings = {
      "4-7-8": { inhale: 4000, hold: 7000, exhale: 8000 },
      "box": { inhale: 4000, hold: 4000, exhale: 4000 },
      "calm": { inhale: 5000, hold: 5000, exhale: 5000 }
    }

    const timing = timings[breathingMode]
    let currentPhase: "inhale" | "hold" | "exhale" = "inhale"
    let progress = 0
    let animationFrame: number

    const animate = () => {
      const phaseDuration = timing[currentPhase]
      progress += 16 // ~60fps
      
      const phaseProgress = Math.min((progress / phaseDuration) * 100, 100)
      setBreathingProgress(phaseProgress)
      
      if (progress >= phaseDuration) {
        progress = 0
        if (currentPhase === "inhale") {
          currentPhase = "hold"
          setBreathingPhase("hold")
        } else if (currentPhase === "hold") {
          currentPhase = "exhale"
          setBreathingPhase("exhale")
        } else {
          currentPhase = "inhale"
          setBreathingPhase("inhale")
        }
      }
      
      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)
    
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame)
    }
  }, [breathingActive, breathingMode])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStart = () => {
    if (timeLeft === 0) {
      resetTimer()
    }
    setIsRunning(true)
    
    // Send start notification for premium users
    if (isPremium && "Notification" in window && Notification.permission === "granted") {
      new Notification("Sessão Iniciada", {
        body: "Boa sorte! Mantenha o foco.",
        icon: "/icon.svg"
      })
    }
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const resetTimer = () => {
    setIsRunning(false)
    const durations = {
      pomodoro: 25 * 60,
      "52-17": 52 * 60,
      custom: customMinutes * 60
    }
    setTimeLeft(durations[focusMode])
  }

  const changeFocusMode = (mode: FocusMode) => {
    setFocusMode(mode)
    setIsRunning(false)
    const durations = {
      pomodoro: 25 * 60,
      "52-17": 52 * 60,
      custom: customMinutes * 60
    }
    setTimeLeft(durations[mode])
  }

  const getBreathingText = () => {
    const texts = {
      inhale: "Inspire profundamente...",
      hold: "Segure o ar...",
      exhale: "Expire lentamente..."
    }
    return texts[breathingPhase]
  }

  const getBreathingScale = () => {
    if (breathingPhase === "inhale") {
      return 1 + (breathingProgress / 100) * 0.5
    } else if (breathingPhase === "exhale") {
      return 1.5 - (breathingProgress / 100) * 0.5
    }
    return 1.5
  }

  const getSoundIcon = () => {
    const icons = {
      rain: CloudRain,
      forest: Trees,
      cafe: Coffee,
      silence: Moon
    }
    return icons[ambientSound]
  }

  const filteredVideos = videoFilter === "all" 
    ? videoTutorials 
    : videoTutorials.filter(v => v.category === videoFilter)

  const SoundIcon = getSoundIcon()

  // Show loading while checking auth
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 dark:from-slate-900 dark:via-purple-950 dark:to-slate-900">
      {/* Premium Banner */}
      {!isPremium && (
        <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 text-white py-3 px-4">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5" />
              <span className="text-sm font-semibold">
                Desbloqueie recursos premium por apenas R$ 9,90/semana
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => router.push("/premium")}
              className="bg-white text-orange-600 hover:bg-gray-100 font-bold"
            >
              Assinar Premium
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-blue-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-blue-400 via-purple-500 to-purple-600 flex items-center justify-center shadow-lg relative overflow-hidden">
                {/* Lotus Flower Logo */}
                <svg viewBox="0 0 40 40" className="w-6 h-6 sm:w-7 sm:h-7">
                  {/* Center Circle */}
                  <circle cx="20" cy="20" r="3" fill="white" opacity="0.95"/>
                  
                  {/* 8 Petals */}
                  <ellipse cx="20" cy="12" rx="2.5" ry="5" fill="white" opacity="0.85"/>
                  <ellipse cx="25.5" cy="14.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(45 25.5 14.5)"/>
                  <ellipse cx="28" cy="20" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(90 28 20)"/>
                  <ellipse cx="25.5" cy="25.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(135 25.5 25.5)"/>
                  <ellipse cx="20" cy="28" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(180 20 28)"/>
                  <ellipse cx="14.5" cy="25.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(225 14.5 25.5)"/>
                  <ellipse cx="12" cy="20" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(270 12 20)"/>
                  <ellipse cx="14.5" cy="14.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(315 14.5 14.5)"/>
                  
                  {/* Center Dot */}
                  <circle cx="20" cy="20" r="1.2" fill="white"/>
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    ClaraMente
                  </h1>
                  {isPremium && (
                    <Crown className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Sua mente no presente</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-sm text-gray-600 dark:text-gray-400 mr-2">
                {userEmail}
              </div>
              {isPremium && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push("/premium")}
                  className="rounded-full"
                  title="Configurações Premium"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                className="rounded-full"
              >
                {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="rounded-full"
                title="Sair"
              >
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 sm:py-8 max-w-6xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-7 mb-6 sm:mb-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm">
            <TabsTrigger value="focus" className="text-xs sm:text-sm">Foco</TabsTrigger>
            <TabsTrigger value="mission" className="text-xs sm:text-sm">Missão</TabsTrigger>
            <TabsTrigger value="diary" className="text-xs sm:text-sm">Diário</TabsTrigger>
            <TabsTrigger value="calendar" className="text-xs sm:text-sm">Agenda</TabsTrigger>
            <TabsTrigger value="breathing" className="text-xs sm:text-sm">Respiração</TabsTrigger>
            <TabsTrigger value="garden" className="text-xs sm:text-sm">Jardim</TabsTrigger>
            <TabsTrigger value="chat" className="text-xs sm:text-sm flex items-center gap-1">
              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Chat</span>
            </TabsTrigger>
          </TabsList>

          {/* Focus Tab */}
          <TabsContent value="focus" className="space-y-6">
            {/* Daily Mission Banner */}
            {dailyMission && !dailyMission.completed && (
              <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Missão do dia:</p>
                      <p className="text-base font-bold text-blue-600 dark:text-blue-400">{dailyMission.goal}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={completeDailyMission}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    Concluir
                  </Button>
                </div>
              </Card>
            )}

            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="text-center space-y-6 sm:space-y-8">
                {/* Timer Display */}
                <div className="relative">
                  <div className="w-48 h-48 sm:w-64 sm:h-64 mx-auto rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center border-8 border-blue-200 dark:border-blue-800 shadow-2xl">
                    <div className="text-center">
                      <div className="text-4xl sm:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        {formatTime(timeLeft)}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2">
                        {focusMode === "pomodoro" && "Pomodoro"}
                        {focusMode === "52-17" && "52/17"}
                        {focusMode === "custom" && "Personalizado"}
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={focusMode === "pomodoro" ? ((25 * 60 - timeLeft) / (25 * 60)) * 100 : 
                           focusMode === "52-17" ? ((52 * 60 - timeLeft) / (52 * 60)) * 100 :
                           ((customMinutes * 60 - timeLeft) / (customMinutes * 60)) * 100}
                    className="mt-4 h-2"
                  />
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  {!isRunning ? (
                    <Button
                      onClick={handleStart}
                      size="lg"
                      className="rounded-full w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg"
                    >
                      <Play className="w-6 h-6 sm:w-8 sm:h-8" />
                    </Button>
                  ) : (
                    <Button
                      onClick={handlePause}
                      size="lg"
                      className="rounded-full w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg"
                    >
                      <Pause className="w-6 h-6 sm:w-8 sm:h-8" />
                    </Button>
                  )}
                  <Button
                    onClick={resetTimer}
                    size="lg"
                    variant="outline"
                    className="rounded-full w-16 h-16 sm:w-20 sm:h-20 border-2"
                  >
                    <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6" />
                  </Button>
                </div>

                {/* Mode Selection */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                  <Button
                    variant={focusMode === "pomodoro" ? "default" : "outline"}
                    onClick={() => changeFocusMode("pomodoro")}
                    className="w-full sm:w-auto"
                  >
                    Pomodoro (25min)
                  </Button>
                  <Button
                    variant={focusMode === "52-17" ? "default" : "outline"}
                    onClick={() => changeFocusMode("52-17")}
                    className="w-full sm:w-auto"
                  >
                    52/17 (52min)
                  </Button>
                  <Button
                    variant={focusMode === "custom" ? "default" : "outline"}
                    onClick={() => changeFocusMode("custom")}
                    className="w-full sm:w-auto"
                  >
                    Personalizado
                  </Button>
                </div>

                {/* Custom Timer Slider */}
                {focusMode === "custom" && (
                  <div className="space-y-3 max-w-md mx-auto">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Duração</span>
                      <span className="font-semibold">
                        {customMinutes} minutos
                        {!isPremium && customMinutes > 60 && (
                          <span className="ml-2 text-xs text-orange-600">Premium</span>
                        )}
                      </span>
                    </div>
                    <Slider
                      value={[customMinutes]}
                      onValueChange={(value) => {
                        const newValue = value[0]
                        if (!isPremium && newValue > 60) {
                          return
                        }
                        setCustomMinutes(newValue)
                        if (!isRunning) {
                          setTimeLeft(newValue * 60)
                        }
                      }}
                      min={5}
                      max={isPremium ? 120 : 60}
                      step={5}
                      className="w-full"
                    />
                    {!isPremium && (
                      <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                        Sessões de até 120 minutos disponíveis no Premium
                      </p>
                    )}
                  </div>
                )}
              </div>
            </Card>

            {/* Tasks Check-in */}
            <Card className="p-4 sm:p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                  Check-in de Tarefas
                </h3>
                <Button
                  size="sm"
                  onClick={() => setShowTaskForm(!showTaskForm)}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Nova
                </Button>
              </div>

              {showTaskForm && (
                <div className="mb-4 flex gap-2">
                  <Input
                    placeholder="O que você fez nesta sessão?"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTask()}
                  />
                  <Button onClick={addTask} size="sm">
                    <Save className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => setShowTaskForm(false)} size="sm" variant="ghost">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                {tasks.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                    Nenhuma tarefa registrada ainda
                  </p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg"
                    >
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => toggleTask(task.id)}
                      />
                      <span className={`flex-1 ${task.completed ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteTask(task.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Ambient Sounds */}
            <Card className="p-4 sm:p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
                <SoundIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                Sons Ambientes
                {isPremium && (
                  <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 px-2 py-1 rounded-full">
                    20+ sons premium
                  </span>
                )}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4">
                <Button
                  variant={ambientSound === "rain" ? "default" : "outline"}
                  onClick={() => setAmbientSound("rain")}
                  className="flex flex-col items-center gap-2 h-auto py-3 sm:py-4"
                >
                  <CloudRain className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-xs sm:text-sm">Chuva</span>
                </Button>
                <Button
                  variant={ambientSound === "forest" ? "default" : "outline"}
                  onClick={() => setAmbientSound("forest")}
                  className="flex flex-col items-center gap-2 h-auto py-3 sm:py-4"
                >
                  <Trees className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-xs sm:text-sm">Floresta</span>
                </Button>
                <Button
                  variant={ambientSound === "cafe" ? "default" : "outline"}
                  onClick={() => setAmbientSound("cafe")}
                  className="flex flex-col items-center gap-2 h-auto py-3 sm:py-4"
                >
                  <Coffee className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-xs sm:text-sm">Café</span>
                </Button>
                <Button
                  variant={ambientSound === "silence" ? "default" : "outline"}
                  onClick={() => setAmbientSound("silence")}
                  className="flex flex-col items-center gap-2 h-auto py-3 sm:py-4"
                >
                  <Moon className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-xs sm:text-sm">Silêncio</span>
                </Button>
              </div>
              
              {/* Volume Control */}
              {ambientSound !== "silence" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Volume</span>
                    <span className="font-semibold">{volume}%</span>
                  </div>
                  <Slider
                    value={[volume]}
                    onValueChange={(value) => setVolume(value[0])}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Mission Tab */}
          <TabsContent value="mission" className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                  <Target className="w-10 h-10 text-white" />
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-2">Missão do Dia</h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Defina um objetivo claro para cada sessão de foco
                  </p>
                </div>

                {!dailyMission ? (
                  <div className="space-y-4 max-w-md mx-auto">
                    <div className="text-left space-y-2">
                      <Label htmlFor="mission">Qual é seu objetivo hoje?</Label>
                      <Textarea
                        id="mission"
                        placeholder="Ex: Finalizar relatório do projeto, Estudar 2 horas para a prova, Escrever 1000 palavras..."
                        value={missionInput}
                        onChange={(e) => setMissionInput(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={saveDailyMission}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    >
                      Definir Missão
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className={`p-6 rounded-lg ${
                      dailyMission.completed 
                        ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800'
                        : 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800'
                    }`}>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        {dailyMission.completed ? 'Missão Concluída! 🎉' : 'Sua missão de hoje:'}
                      </p>
                      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {dailyMission.goal}
                      </p>
                    </div>

                    {!dailyMission.completed && (
                      <Button
                        onClick={completeDailyMission}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                      >
                        Marcar como Concluída
                      </Button>
                    )}

                    <Button
                      onClick={() => {
                        setDailyMission(null)
                        localStorage.removeItem("dailyMission")
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      Definir Nova Missão
                    </Button>
                  </div>
                )}

                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-left">
                  <h4 className="font-semibold mb-2 text-sm">💡 Dicas para uma boa missão:</h4>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Seja específico e mensurável</li>
                    <li>• Defina algo alcançável em um dia</li>
                    <li>• Foque em uma única prioridade</li>
                    <li>• Revise sua missão ao longo do dia</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Diary Tab */}
          <TabsContent value="diary" className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold">Diário de Foco</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Registre sentimentos, distrações e aprendizados
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowDiaryForm(!showDiaryForm)}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Registro
                </Button>
              </div>

              {showDiaryForm && (
                <Card className="p-6 mb-6 bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="feeling">Como você se sentiu durante a sessão?</Label>
                      <Textarea
                        id="feeling"
                        placeholder="Descreva suas emoções e estado mental..."
                        value={currentEntry.feeling}
                        onChange={(e) => setCurrentEntry({...currentEntry, feeling: e.target.value})}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="distractions">Quais foram suas principais distrações?</Label>
                      <Textarea
                        id="distractions"
                        placeholder="Celular, barulho, pensamentos, redes sociais..."
                        value={currentEntry.distractions}
                        onChange={(e) => setCurrentEntry({...currentEntry, distractions: e.target.value})}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="learnings">O que você aprendeu?</Label>
                      <Textarea
                        id="learnings"
                        placeholder="Insights, descobertas, melhorias para próxima vez..."
                        value={currentEntry.learnings}
                        onChange={(e) => setCurrentEntry({...currentEntry, learnings: e.target.value})}
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={saveFocusEntry} className="flex-1">
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Registro
                      </Button>
                      <Button onClick={() => setShowDiaryForm(false)} variant="outline">
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              <div className="space-y-4">
                {focusEntries.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                    <p className="text-gray-500 dark:text-gray-400">
                      Nenhum registro ainda. Comece a documentar suas sessões!
                    </p>
                  </div>
                ) : (
                  focusEntries.map((entry) => (
                    <Card key={entry.id} className="p-4 bg-white dark:bg-slate-800 border-purple-100 dark:border-purple-900">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                            {new Date(entry.date).toLocaleDateString('pt-BR', { 
                              day: '2-digit', 
                              month: 'long', 
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          <span className="text-xs text-gray-500">
                            {Math.floor(entry.duration / 60)} min
                          </span>
                        </div>

                        {entry.goal && (
                          <div className="text-sm">
                            <span className="font-semibold">Objetivo: </span>
                            <span className="text-gray-600 dark:text-gray-400">{entry.goal}</span>
                          </div>
                        )}

                        <div className="text-sm">
                          <span className="font-semibold">Sentimento: </span>
                          <span className="text-gray-600 dark:text-gray-400">{entry.feeling}</span>
                        </div>

                        <div className="text-sm">
                          <span className="font-semibold">Distrações: </span>
                          <span className="text-gray-600 dark:text-gray-400">{entry.distractions}</span>
                        </div>

                        <div className="text-sm">
                          <span className="font-semibold">Aprendizados: </span>
                          <span className="text-gray-600 dark:text-gray-400">{entry.learnings}</span>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold">Sincronização com Calendário</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Bloqueie distrações durante reuniões ou estudos
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowEventForm(!showEventForm)}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Evento
                </Button>
              </div>

              {showEventForm && (
                <Card className="p-6 mb-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="eventTitle">Título do evento</Label>
                      <Input
                        id="eventTitle"
                        placeholder="Ex: Reunião importante, Estudo para prova..."
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="eventStart">Início</Label>
                        <Input
                          id="eventStart"
                          type="datetime-local"
                          value={newEvent.start}
                          onChange={(e) => setNewEvent({...newEvent, start: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="eventEnd">Fim</Label>
                        <Input
                          id="eventEnd"
                          type="datetime-local"
                          value={newEvent.end}
                          onChange={(e) => setNewEvent({...newEvent, end: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="blockDistractions"
                        checked={newEvent.blockDistractions}
                        onCheckedChange={(checked) => 
                          setNewEvent({...newEvent, blockDistractions: checked as boolean})
                        }
                      />
                      <Label htmlFor="blockDistractions" className="cursor-pointer">
                        Bloquear distrações durante este período
                      </Label>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={addCalendarEvent} className="flex-1">
                        <Save className="w-4 h-4 mr-2" />
                        Adicionar Evento
                      </Button>
                      <Button onClick={() => setShowEventForm(false)} variant="outline">
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              <div className="space-y-4">
                {calendarEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                    <p className="text-gray-500 dark:text-gray-400">
                      Nenhum evento agendado. Adicione eventos para bloquear distrações!
                    </p>
                  </div>
                ) : (
                  calendarEvents.map((event) => (
                    <Card key={event.id} className="p-4 bg-white dark:bg-slate-800 border-green-100 dark:border-green-900">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                            <p>
                              <span className="font-medium">Início:</span>{' '}
                              {new Date(event.start).toLocaleString('pt-BR')}
                            </p>
                            <p>
                              <span className="font-medium">Fim:</span>{' '}
                              {new Date(event.end).toLocaleString('pt-BR')}
                            </p>
                          </div>
                          {event.blockDistractions && (
                            <div className="mt-2 inline-flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                              <Bell className="w-3 h-3" />
                              Distrações bloqueadas
                            </div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            const updated = calendarEvents.filter(e => e.id !== event.id)
                            setCalendarEvents(updated)
                            localStorage.setItem("calendarEvents", JSON.stringify(updated))
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>

              {isPremium && (
                <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    <Crown className="w-4 h-4 inline mr-1" />
                    <strong>Premium:</strong> Você receberá notificações antes dos eventos para se preparar!
                  </p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Breathing Tab */}
          <TabsContent value="breathing" className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-purple-100 dark:border-slate-700">
              <div className="text-center space-y-6 sm:space-y-8">
                {/* Breathing Circle */}
                <div className="relative">
                  <div 
                    className="w-48 h-48 sm:w-64 sm:h-64 mx-auto rounded-full bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 flex items-center justify-center border-8 border-purple-200 dark:border-purple-800 shadow-2xl transition-transform duration-1000 ease-in-out"
                    style={{
                      transform: `scale(${breathingActive ? getBreathingScale() : 1})`
                    }}
                  >
                    <div className="text-center">
                      <Wind className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-purple-600 dark:text-purple-400" />
                      <div className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300">
                        {breathingActive ? getBreathingText() : "Pronto para começar"}
                      </div>
                    </div>
                  </div>
                  {breathingActive && (
                    <Progress value={breathingProgress} className="mt-4 h-2" />
                  )}
                </div>

                {/* Breathing Controls */}
                <Button
                  onClick={() => setBreathingActive(!breathingActive)}
                  size="lg"
                  className="rounded-full px-8 sm:px-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 shadow-lg"
                >
                  {breathingActive ? "Pausar" : "Iniciar Respiração"}
                </Button>

                {/* Breathing Mode Selection */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                  <Button
                    variant={breathingMode === "4-7-8" ? "default" : "outline"}
                    onClick={() => {
                      setBreathingMode("4-7-8")
                      setBreathingActive(false)
                    }}
                    className="w-full sm:w-auto"
                  >
                    4-7-8 (Relaxamento)
                  </Button>
                  <Button
                    variant={breathingMode === "box" ? "default" : "outline"}
                    onClick={() => {
                      setBreathingMode("box")
                      setBreathingActive(false)
                    }}
                    className="w-full sm:w-auto"
                  >
                    Box (Equilíbrio)
                  </Button>
                  <Button
                    variant={breathingMode === "calm" ? "default" : "outline"}
                    onClick={() => {
                      setBreathingMode("calm")
                      setBreathingActive(false)
                    }}
                    className="w-full sm:w-auto"
                  >
                    Calm (Calma)
                  </Button>
                </div>

                {/* Breathing Instructions */}
                <div className="max-w-md mx-auto text-left space-y-3 sm:space-y-4 bg-purple-50 dark:bg-purple-900/20 p-4 sm:p-6 rounded-lg">
                  <h4 className="font-semibold text-sm sm:text-base">Como funciona:</h4>
                  {breathingMode === "4-7-8" && (
                    <ul className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
                      <li>• Inspire por 4 segundos</li>
                      <li>• Segure por 7 segundos</li>
                      <li>• Expire por 8 segundos</li>
                      <li className="text-purple-600 dark:text-purple-400 font-medium mt-3">Ideal para reduzir ansiedade e dormir melhor</li>
                    </ul>
                  )}
                  {breathingMode === "box" && (
                    <ul className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
                      <li>• Inspire por 4 segundos</li>
                      <li>• Segure por 4 segundos</li>
                      <li>• Expire por 4 segundos</li>
                      <li className="text-purple-600 dark:text-purple-400 font-medium mt-3">Perfeito para foco e concentração</li>
                    </ul>
                  )}
                  {breathingMode === "calm" && (
                    <ul className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 space-y-2">
                      <li>• Inspire por 5 segundos</li>
                      <li>• Segure por 5 segundos</li>
                      <li>• Expire por 5 segundos</li>
                      <li className="text-purple-600 dark:text-purple-400 font-medium mt-3">Ótimo para momentos de estresse</li>
                    </ul>
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Garden Tab */}
          <TabsContent value="garden" className="space-y-6">
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-green-100 dark:border-slate-700">
              <div className="text-center space-y-6 sm:space-y-8">
                {/* Garden Stats */}
                <div>
                  <div className="text-5xl sm:text-7xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                    {totalSessions}
                  </div>
                  <div className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                    Sessões Completas
                  </div>
                </div>

                {/* Garden Visualization */}
                <div className="bg-gradient-to-b from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 sm:p-8 min-h-[200px] sm:min-h-[300px] flex items-center justify-center">
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 sm:gap-4">
                    {Array.from({ length: Math.min(totalSessions, 35) }).map((_, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg animate-in fade-in zoom-in duration-500"
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-6 sm:h-6 text-white">
                          <circle cx="12" cy="12" r="2" fill="currentColor"/>
                          <ellipse cx="12" cy="8" rx="1.5" ry="3" fill="currentColor" opacity="0.9"/>
                          <ellipse cx="15" cy="9.5" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(45 15 9.5)"/>
                          <ellipse cx="16" cy="12" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(90 16 12)"/>
                          <ellipse cx="15" cy="14.5" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(135 15 14.5)"/>
                          <ellipse cx="12" cy="16" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(180 12 16)"/>
                          <ellipse cx="9" cy="14.5" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(225 9 14.5)"/>
                          <ellipse cx="8" cy="12" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(270 8 12)"/>
                          <ellipse cx="9" cy="9.5" rx="1.5" ry="3" fill="currentColor" opacity="0.9" transform="rotate(315 9 9.5)"/>
                        </svg>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weekly Stats */}
                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-semibold flex items-center justify-center gap-2">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 sm:w-5 sm:h-5">
                      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                      <polyline points="17 6 23 6 23 12"/>
                    </svg>
                    Últimos 7 dias
                  </h3>
                  <div className="flex items-end justify-between gap-2 sm:gap-3 h-32 sm:h-40">
                    {weekSessions.map((sessions, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className="w-full bg-gradient-to-t from-green-500 to-emerald-400 rounded-t-lg transition-all duration-500"
                          style={{ height: `${(sessions / Math.max(...weekSessions)) * 100}%` }}
                        />
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          {["D", "S", "T", "Q", "Q", "S", "S"][i]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Achievements */}
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg p-4 sm:p-6">
                  <h4 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Conquistas Desbloqueadas</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div className={`p-3 sm:p-4 rounded-lg ${totalSessions >= 1 ? 'bg-white dark:bg-slate-800 shadow-md' : 'bg-gray-100 dark:bg-slate-700/50 opacity-50'}`}>
                      <div className="text-xl sm:text-2xl mb-1 sm:mb-2">🌱</div>
                      <div className="text-xs font-medium">Primeira Semente</div>
                    </div>
                    <div className={`p-3 sm:p-4 rounded-lg ${totalSessions >= 5 ? 'bg-white dark:bg-slate-800 shadow-md' : 'bg-gray-100 dark:bg-slate-700/50 opacity-50'}`}>
                      <div className="text-xl sm:text-2xl mb-1 sm:mb-2">🌿</div>
                      <div className="text-xs font-medium">Jardineiro</div>
                    </div>
                    <div className={`p-3 sm:p-4 rounded-lg ${totalSessions >= 10 ? 'bg-white dark:bg-slate-800 shadow-md' : 'bg-gray-100 dark:bg-slate-700/50 opacity-50'}`}>
                      <div className="text-xl sm:text-2xl mb-1 sm:mb-2">🌳</div>
                      <div className="text-xs font-medium">Mestre Zen</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Chat Tab */}
          <TabsContent value="chat" className="space-y-6">
            <Card className="p-4 sm:p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">Chat Inteligente</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tire suas dúvidas sobre o ClaraMente
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="space-y-4 mb-4 max-h-[500px] overflow-y-auto p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.role === "user"
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                          : "bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3 rounded-lg">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Digite sua dúvida..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      sendChatMessage()
                    }
                  }}
                  disabled={isChatLoading}
                  className="flex-1"
                />
                <Button
                  onClick={sendChatMessage}
                  disabled={isChatLoading || !chatInput.trim()}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  💡 <strong>Dica:</strong> Pergunte sobre qualquer funcionalidade do app, técnicas de foco, ou como aproveitar melhor o ClaraMente!
                </p>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-blue-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm mt-8 sm:mt-12">
        <div className="container mx-auto px-4 py-4 sm:py-6 text-center">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Sua mente no presente. Seu foco no agora.
          </p>
        </div>
      </footer>
    </div>
  )
}
