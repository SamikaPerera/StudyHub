import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, BookOpen, CheckCircle } from 'lucide-react';
import { logStudySession } from '../../api/profileApi';
import toast from 'react-hot-toast';

const MODES = [
  { key: 'focus',       label: 'Focus',       minutes: 25, icon: BookOpen,    color: 'from-primary-500 to-purple-600' },
  { key: 'short_break', label: 'Short Break', minutes: 5,  icon: Coffee,      color: 'from-emerald-400 to-teal-500' },
  { key: 'long_break',  label: 'Long Break',  minutes: 15, icon: Coffee,      color: 'from-blue-400 to-cyan-500' },
];

const PomodoroTimer = () => {
  const [modeIdx, setModeIdx]     = useState(0);
  const [seconds, setSeconds]     = useState(MODES[0].minutes * 60);
  const [running, setRunning]     = useState(false);
  const [sessions, setSessions]   = useState(0);
  const [subject, setSubject]     = useState('');
  const intervalRef               = useRef(null);
  const mode                      = MODES[modeIdx];
  const total                     = mode.minutes * 60;
  const progress                  = ((total - seconds) / total) * 100;

  const reset = useCallback((idx = modeIdx) => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setSeconds(MODES[idx].minutes * 60);
  }, [modeIdx]);

  const switchMode = (idx) => { setModeIdx(idx); reset(idx); };

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            if (MODES[modeIdx].key === 'focus') {
              setSessions((prev) => prev + 1);
              logStudySession({ duration_min: MODES[modeIdx].minutes, subject })
                .then(() => toast.success('Study session logged! 🎉'))
                .catch(() => {});
            }
            toast.success(`${MODES[modeIdx].label} session complete!`);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, modeIdx, subject]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const circumference = 2 * Math.PI * 90;
  const strokeDash    = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Mode tabs */}
      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl">
        {MODES.map((m, i) => (
          <button key={m.key} onClick={() => switchMode(i)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${modeIdx === i ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Circle timer */}
      <div className="relative w-56 h-56">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="8" className="text-gray-100 dark:text-gray-800" />
          <circle cx="100" cy="100" r="90" fill="none" strokeWidth="8"
            stroke="url(#grad)" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={strokeDash}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-gray-900 dark:text-white tabular-nums">{mm}:{ss}</span>
          <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">{mode.label}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button onClick={() => reset()} className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400">
          <RotateCcw size={20} />
        </button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setRunning((r) => !r)}
          className={`px-8 py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r ${mode.color} shadow-lg hover:shadow-xl transition-all duration-200`}
        >
          <span className="flex items-center gap-2">
            {running ? <Pause size={20} /> : <Play size={20} />}
            {running ? 'Pause' : 'Start'}
          </span>
        </motion.button>
      </div>

      {/* Subject & stats */}
      <div className="w-full max-w-xs space-y-3">
        <input className="input text-sm text-center" placeholder="What are you studying? (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <CheckCircle size={16} className="text-green-500" />
          <span>{sessions} session{sessions !== 1 ? 's' : ''} completed today</span>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
