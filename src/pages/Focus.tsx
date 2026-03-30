import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Zap,
  Coffee,
  Brain,
  ShieldAlert,
  Wind,
  CloudRain,
  Waves
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function Focus({ onMenuClick, isSidebarOpen }: { onMenuClick: () => void, isSidebarOpen: boolean }) {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [mode, setMode] = useState<"pomodoro" | "flowtime">("pomodoro");
  const [ambientSound, setAmbientSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const ambientSounds = [
    { id: "rain", icon: CloudRain, label: "Rainfall", url: "https://assets.mixkit.co/active_storage/sfx/2438/2438-preview.mp3" },
    { id: "waves", icon: Waves, label: "Ocean", url: "https://assets.mixkit.co/active_storage/sfx/1113/1113-preview.mp3" },
    { id: "wind", icon: Wind, label: "White Noise", url: "https://assets.mixkit.co/active_storage/sfx/2439/2439-preview.mp3" },
    { id: "coffee", icon: Coffee, label: "Cafe", url: "https://assets.mixkit.co/active_storage/sfx/2440/2440-preview.mp3" },
  ];

  useEffect(() => {
    if (ambientSound) {
      const sound = ambientSounds.find(s => s.id === ambientSound);
      if (sound) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        audioRef.current = new Audio(sound.url);
        audioRef.current.loop = true;
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.play().catch(err => console.error("Audio play failed:", err));
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [ambientSound]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      toast.success("Focus session complete! Take a break.");
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleTimer = () => {
    if (!isActive) {
      toast.info("Deep work mode activated. Distractions blocked.");
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === "pomodoro" ? 25 * 60 : 0);
  };

  return (
    <div className="h-full w-full flex flex-col bg-bg p-6 lg:p-10 overflow-y-auto no-scrollbar relative">
      {/* Immersive Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-primary/5 rounded-full blur-[150px] opacity-40" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px] opacity-20" />
      </div>

      {/* Top Header */}
      <header className="z-20 flex items-center justify-between mb-8 lg:mb-12 pt-0">
        <div className="flex items-center gap-6 pl-40">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-secondary">Focus Mode</h1>
            <p className="text-muted mt-1 font-medium">Deep work, no distractions.</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="z-10 flex-1 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 py-8">
        {/* Left Section: Controls */}
        <div className="flex flex-col items-center lg:items-start space-y-10 lg:w-1/2 w-full">
          <div className="space-y-6 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 text-primary mb-2">
              <Zap className="w-5 h-5" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Deep Work Protocol</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-secondary leading-tight">Focus Environment</h1>
            <p className="text-muted max-w-md font-medium text-base lg:text-lg leading-relaxed">
              Protect your attention. The system is currently blocking 42 distracting domains.
            </p>
          </div>

          <div className="flex p-2 bg-white shadow-sm border border-black/[0.03] rounded-[32px] w-fit">
            <button 
              onClick={() => { setMode("pomodoro"); setTimeLeft(25 * 60); }}
              className={`px-6 lg:px-10 py-3 lg:py-4 rounded-[24px] text-[10px] lg:text-xs font-bold transition-all uppercase tracking-widest ${mode === "pomodoro" ? "bg-secondary text-white shadow-lg shadow-secondary/20" : "text-muted hover:text-secondary"}`}
            >
              POMODORO
            </button>
            <button 
              onClick={() => { setMode("flowtime"); setTimeLeft(0); }}
              className={`px-6 lg:px-10 py-3 lg:py-4 rounded-[24px] text-[10px] lg:text-xs font-bold transition-all uppercase tracking-widest ${mode === "flowtime" ? "bg-secondary text-white shadow-lg shadow-secondary/20" : "text-muted hover:text-secondary"}`}
            >
              FLOWTIME
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:gap-5 w-full max-w-lg">
            {ambientSounds.map((sound) => (
              <button
                key={sound.id}
                onClick={() => setAmbientSound(ambientSound === sound.id ? null : sound.id)}
                className={`flex items-center gap-3 lg:gap-5 p-4 lg:p-6 rounded-[24px] lg:rounded-[32px] border transition-all shadow-sm ${ambientSound === sound.id ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white border-black/[0.03] text-muted hover:border-primary/30"}`}
              >
                <sound.icon className="w-5 lg:w-6 h-5 lg:h-6" />
                <span className="text-[10px] lg:text-xs font-bold uppercase tracking-widest">{sound.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-6 lg:gap-8 w-full max-w-lg px-5 lg:px-6 bg-white p-4 lg:p-6 rounded-[24px] lg:rounded-[32px] border border-black/[0.03] shadow-sm">
            <button onClick={() => setIsMuted(!isMuted)} className="icon-button w-10 lg:w-12 h-10 lg:h-12 flex-shrink-0">
              {isMuted ? <VolumeX className="w-5 lg:w-6 h-5 lg:h-6 text-red-500" /> : <Volume2 className="w-5 lg:w-6 h-5 lg:h-6" />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="flex-1 h-2 lg:h-2.5 bg-bg rounded-full appearance-none cursor-pointer accent-primary"
            />
          </div>
        </div>

        {/* Right Section: Timer */}
        <div className="lg:w-1/2 flex items-center justify-center w-full">
          <div className="flex flex-col items-center justify-center space-y-10 lg:space-y-16 bg-white p-8 lg:p-20 rounded-[40px] lg:rounded-[80px] border border-black/[0.03] shadow-2xl relative w-full max-w-md lg:max-w-xl aspect-square">
            <div className="relative w-full h-full flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 max-w-[300px] lg:max-w-[450px] max-h-[300px] lg:max-h-[450px]">
                <circle
                  cx="50%"
                  cy="50%"
                  r="45%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-bg"
                />
                <motion.circle
                  cx="50%"
                  cy="50%"
                  r="45%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray="283%"
                  initial={{ strokeDashoffset: "283%" }}
                  animate={{ 
                    strokeDashoffset: mode === "pomodoro" 
                      ? 283 * (1 - timeLeft / (25 * 60)) + "%"
                      : "0%" 
                  }}
                  className="text-primary"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-6xl lg:text-9xl font-bold tracking-tighter tabular-nums text-secondary">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[10px] lg:text-sm font-bold text-muted uppercase tracking-[0.4em] mt-4 lg:mt-6">
                  {isActive ? "Focusing..." : "Ready"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6 lg:gap-10">
              <button 
                onClick={resetTimer}
                className="icon-button w-12 lg:w-16 h-12 lg:h-16"
              >
                <RotateCcw className="w-5 lg:w-8 h-5 lg:h-8" />
              </button>
              <button 
                onClick={toggleTimer}
                className={`w-20 lg:w-28 h-20 lg:h-28 rounded-full flex items-center justify-center transition-all shadow-2xl ${isActive ? "bg-bg text-secondary border border-black/[0.03]" : "bg-primary text-white hover:scale-110 shadow-primary/30"}`}
              >
                {isActive ? <Pause className="w-8 lg:w-12 h-8 lg:h-12" /> : <Play className="w-8 lg:w-12 h-8 lg:h-12 ml-1 lg:ml-2" />}
              </button>
              <button className="icon-button w-12 lg:w-16 h-12 lg:h-16">
                <ShieldAlert className="w-5 lg:w-8 h-5 lg:h-8" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Status */}
      <footer className="z-20 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 py-8 lg:py-12">
        <div className="flex items-center gap-10 text-[11px] font-bold text-muted uppercase tracking-[0.4em] bg-white px-10 py-4 rounded-full border border-black/[0.03] shadow-sm">
          <div className="flex items-center gap-3">
            <Brain className="w-4 h-4 text-primary" />
            <span>Flow State: Optimal</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-border" />
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <span>Distractions: 0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
