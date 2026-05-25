import React, { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const viteEnv = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
const supabaseUrl = viteEnv.VITE_SUPABASE_URL || "";
const supabaseAnonKey = viteEnv.VITE_SUPABASE_ANON_KEY || "";
const geminiApiKey = viteEnv.VITE_GEMINI_API_KEY || "";
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = hasSupabaseConfig ? createClient(supabaseUrl, supabaseAnonKey) : null;

const theme = {
  page: "#d8d2c4",
  surface: "#c9c2b3",
  card: "#bdb8ad",
  cardDark: "#8f8a80",
  ink: "#1a1a1a",
  muted: "#5f5a52",
  line: "#8f8a80",
  accent: "#ff5c00",
  accentSoft: "#ff8a33",
  cream: "#ebe6db"
};

const demoModules = [
  {
    id: "module-1",
    title: "Fondamenta Tecniche",
    description: "Picking, timing, pulizia e controllo del movimento.",
    order_index: 1
  },
  {
    id: "module-2",
    title: "Fretboard & Armonia",
    description: "Triadi, intervalli, orientamento sul manico e applicazione musicale.",
    order_index: 2
  }
];

const demoLessons = [
  {
    id: "lesson-1",
    module_id: "module-1",
    title: "Controllo della mano destra",
    objective: "Rendere il picking più stabile e misurabile.",
    theory: "La velocità utile nasce dalla pulizia. Se il movimento è rigido, aumentare BPM significa solo automatizzare il casino.",
    order_index: 1
  },
  {
    id: "lesson-2",
    module_id: "module-1",
    title: "Timing e accenti",
    objective: "Migliorare precisione ritmica e controllo sul metronomo.",
    theory: "Il timing non è decorazione. È la differenza tra suonare musica e digitare note su una tastiera con corde.",
    order_index: 2
  },
  {
    id: "lesson-3",
    module_id: "module-2",
    title: "Triadi sul manico",
    objective: "Visualizzare accordi e fondamentali in più zone della tastiera.",
    theory: "Le triadi sono mappe compatte dell'armonia. Impararle bene evita di vagare sul manico come un turista senza roaming.",
    order_index: 1
  }
];

const demoSessions = [
  {
    id: "session-1",
    lesson_id: "lesson-1",
    title: "Tecnica + Timing",
    focus: "Pulizia, controllo BPM e mano destra",
    estimated_minutes: 30,
    day_label: "Oggi"
  },
  {
    id: "session-2",
    lesson_id: "lesson-3",
    title: "Fretboard + Repertorio",
    focus: "Triadi, orientamento sul manico e brano applicato",
    estimated_minutes: 35,
    day_label: "Prossima"
  }
];

const demoExercises = [
  {
    id: "demo-1",
    session_id: "session-1",
    name: "Alternate Picking - Cromatismi",
    area: "Tecnica",
    level: 2,
    target_bpm: 95,
    current_bpm: 82,
    minutes: 10,
    notes: "Pulizia prima della velocità. Mano destra rilassata."
  },
  {
    id: "demo-2",
    session_id: "session-1",
    name: "Timing Power Chords",
    area: "Timing",
    level: 3,
    target_bpm: 110,
    current_bpm: 104,
    minutes: 12,
    notes: "Accenti su 2 e 4. Registra una take finale."
  },
  {
    id: "demo-3",
    session_id: "session-1",
    name: "Triadi Maggiori",
    area: "Fretboard",
    level: 1,
    target_bpm: 70,
    current_bpm: 58,
    minutes: 8,
    notes: "Dire il nome degli accordi mentre li suoni. Il cervello purtroppo va incluso."
  },
  {
    id: "demo-4",
    session_id: "session-2",
    name: "Triadi maggiori e minori - Set 2/3/4",
    area: "Fretboard",
    level: 2,
    target_bpm: 75,
    current_bpm: 62,
    minutes: 12,
    notes: "Visualizza gli shape e pronuncia la fondamentale. No, fissare il manico non conta."
  },
  {
    id: "demo-5",
    session_id: "session-2",
    name: "Progressione applicata su brano",
    area: "Repertorio",
    level: 2,
    target_bpm: 90,
    current_bpm: 76,
    minutes: 15,
    notes: "Applica le triadi dentro una progressione reale, non in isolamento sterile da laboratorio."
  }
];

const areaColors = {
  Tecnica: theme.accent,
  Timing: theme.accentSoft,
  Fretboard: "#ffb066",
  Repertorio: theme.muted
};

const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const guitarTargets = [
  { label: "E2", hz: 82.41 },
  { label: "A2", hz: 110.0 },
  { label: "D3", hz: 146.83 },
  { label: "G3", hz: 196.0 },
  { label: "B3", hz: 246.94 },
  { label: "E4", hz: 329.63 }
];

function frequencyToNote(frequency) {
  const noteNumber = Math.round(12 * Math.log2(frequency / 440) + 69);
  const noteName = noteNames[((noteNumber % 12) + 12) % 12];
  const octave = Math.floor(noteNumber / 12) - 1;
  const idealFrequency = 440 * Math.pow(2, (noteNumber - 69) / 12);
  const cents = Math.round(1200 * Math.log2(frequency / idealFrequency));
  return { note: `${noteName}${octave}`, cents, idealFrequency };
}

function getNearestGuitarString(frequency) {
  return guitarTargets.reduce((nearest, target) => {
    const currentDistance = Math.abs(frequency - target.hz);
    const nearestDistance = Math.abs(frequency - nearest.hz);
    return currentDistance < nearestDistance ? target : nearest;
  }, guitarTargets[0]);
}

function detectPitch(buffer, sampleRate) {
  const bufferSize = buffer.length;
  let rms = 0;

  for (let i = 0; i < bufferSize; i += 1) {
    rms += buffer[i] * buffer[i];
  }

  rms = Math.sqrt(rms / bufferSize);
  if (rms < 0.01) return null;

  let bestOffset = -1;
  let bestCorrelation = 0;
  const minFrequency = 70;
  const maxFrequency = 450;
  const minOffset = Math.floor(sampleRate / maxFrequency);
  const maxOffset = Math.floor(sampleRate / minFrequency);

  for (let offset = minOffset; offset <= maxOffset; offset += 1) {
    let correlation = 0;

    for (let i = 0; i < bufferSize - offset; i += 1) {
      correlation += buffer[i] * buffer[i + offset];
    }

    correlation = correlation / (bufferSize - offset);

    if (correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
    }
  }

  if (bestCorrelation < 0.01 || bestOffset === -1) return null;
  return sampleRate / bestOffset;
}

const styles = {
  shell: {
    minHeight: "100vh",
    display: "flex",
    background: theme.page,
    color: theme.ink,
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
  },
  sidebar: {
    width: 300,
    minHeight: "100vh",
    borderRight: `1px solid ${theme.line}`,
    background: theme.surface,
    padding: 24,
    display: "flex",
    flexDirection: "column",
    gap: 28
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 14
  },
  logo: {
    height: 48,
    width: 48,
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: theme.accent,
    color: theme.ink,
    fontWeight: 900,
    fontSize: 22
  },
  nav: {
    display: "grid",
    gap: 10
  },
  navButton: {
    border: `1px solid ${theme.line}`,
    background: theme.card,
    color: theme.muted,
    borderRadius: 16,
    padding: "12px 14px",
    textAlign: "left",
    cursor: "pointer",
    fontWeight: 700
  },
  navButtonActive: {
    background: theme.accent,
    color: theme.ink,
    borderColor: theme.accent
  },
  syncCard: {
    marginTop: "auto",
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    border: `1px solid ${theme.line}`,
    background: theme.card,
    borderRadius: 20,
    padding: 16
  },
  pulse: {
    width: 10,
    height: 10,
    borderRadius: 999,
    background: theme.accent,
    marginTop: 6
  },
  main: {
    flex: 1,
    padding: 40,
    maxWidth: 1320,
    margin: "0 auto"
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: 24,
    alignItems: "stretch"
  },
  eyebrow: {
    margin: 0,
    color: theme.accent,
    textTransform: "uppercase",
    letterSpacing: "0.16em",
    fontSize: 12,
    fontWeight: 800
  },
  heroTitle: {
    margin: "12px 0 0",
    fontSize: 48,
    lineHeight: 1,
    letterSpacing: "-0.04em",
    maxWidth: 780
  },
  copy: {
    maxWidth: 760,
    color: theme.muted,
    lineHeight: 1.7,
    fontSize: 16
  },
  heroPanel: {
    minWidth: 240,
    border: `1px solid ${theme.line}`,
    background: theme.card,
    borderRadius: 28,
    padding: 24,
    display: "grid",
    alignContent: "center"
  },
  heroNumber: {
    fontSize: 56,
    fontWeight: 900,
    letterSpacing: "-0.06em",
    color: theme.accent
  },
  gridStats: {
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: 16,
    marginTop: 32
  },
  statCard: {
    border: `1px solid ${theme.line}`,
    background: theme.card,
    borderRadius: 24,
    padding: 20
  },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1.7fr 0.8fr",
    gap: 20,
    marginTop: 32
  },
  panel: {
    border: `1px solid ${theme.line}`,
    background: theme.surface,
    borderRadius: 28,
    padding: 24
  },
  sectionTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    marginBottom: 20
  },
  secondary: {
    border: `1px solid ${theme.line}`,
    background: theme.cardDark,
    color: theme.ink,
    borderRadius: 14,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 800
  },
  exerciseList: {
    display: "grid",
    gap: 16
  },
  exerciseCard: {
    border: `1px solid ${theme.line}`,
    background: theme.card,
    borderRadius: 24,
    padding: 22,
    transition: "opacity 160ms ease, transform 160ms ease"
  },
  exerciseTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  area: {
    borderRadius: 999,
    color: theme.ink,
    fontWeight: 900,
    padding: "6px 11px",
    fontSize: 12
  },
  level: {
    color: theme.muted,
    fontSize: 13,
    fontWeight: 800
  },
  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 10,
    marginTop: 18
  },
  metric: {
    border: `1px solid ${theme.line}`,
    background: theme.page,
    borderRadius: 18,
    padding: 12
  },
  progressTrack: {
    height: 10,
    width: "100%",
    background: theme.page,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 18,
    border: `1px solid ${theme.line}`
  },
  progressFill: {
    height: "100%",
    background: theme.accent,
    borderRadius: 999
  },
  primary: {
    width: "100%",
    marginTop: 18,
    border: 0,
    background: theme.accent,
    color: theme.ink,
    borderRadius: 16,
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 900
  },
  reviewBox: {
    border: `1px solid ${theme.line}`,
    background: theme.card,
    borderRadius: 20,
    padding: 16,
    marginTop: 14
  },
  reviewStrong: {
    background: theme.accent,
    color: theme.ink,
    borderColor: theme.accent
  },
  lessonButton: {
    border: `1px solid ${theme.line}`,
    background: theme.card,
    color: theme.ink,
    borderRadius: 20,
    padding: 16,
    textAlign: "left",
    cursor: "pointer"
  },
  warning: {
    marginTop: 16,
    border: `1px solid ${theme.accent}`,
    background: "rgba(255, 92, 0, 0.10)",
    color: theme.muted,
    borderRadius: 18,
    padding: 14,
    lineHeight: 1.5
  }
};

function getLessonsByModule(lessons, moduleId) {
  return lessons.filter((lesson) => String(lesson.module_id) === String(moduleId));
}

function getSessionsByLesson(sessions, lessonId) {
  return sessions.filter((session) => String(session.lesson_id) === String(lessonId));
}

function getSessionExercises(exercises, activeSessionId) {
  return exercises.filter((exercise) => String(exercise.session_id) === String(activeSessionId));
}

function getTotalMinutes(exercises) {
  return exercises.reduce((sum, exercise) => sum + (exercise.minutes || 0), 0);
}

function formatTimer(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function runSelfTests() {
  const firstModuleLessons = getLessonsByModule(demoLessons, "module-1");
  const lessonOneSessions = getSessionsByLesson(demoSessions, "lesson-1");
  const firstSessionExercises = getSessionExercises(demoExercises, "session-1");
  const secondSessionExercises = getSessionExercises(demoExercises, "session-2");

  console.assert(demoModules.length === 2, "Expected 2 demo modules");
  console.assert(firstModuleLessons.length === 2, "Expected module-1 to contain 2 lessons");
  console.assert(lessonOneSessions.length === 1, "Expected lesson-1 to contain 1 session");
  console.assert(firstSessionExercises.length === 3, "Expected session-1 to contain 3 exercises");
  console.assert(secondSessionExercises.length === 2, "Expected session-2 to contain 2 exercises");
  console.assert(getTotalMinutes(firstSessionExercises) === 30, "Expected session-1 total minutes to be 30");
  console.assert(formatTimer(0) === "00:00", "Expected timer at zero to render 00:00");
  console.assert(formatTimer(65) === "01:05", "Expected timer at 65 seconds to render 01:05");
  console.assert(areaColors.Tecnica === theme.accent, "Expected Tecnica color to use theme accent");
  console.assert(styles.gridStats.gridTemplateColumns === "repeat(5, minmax(0, 1fr))", "Expected grid stats to support 5 cards");
  console.assert(frequencyToNote(440).note === "A4", "Expected 440Hz to resolve to A4");
  console.assert(getNearestGuitarString(83).label === "E2", "Expected 83Hz to be closest to low E string");
  console.assert(typeof geminiApiKey === "string", "Expected Gemini API key value to be a string");
}

if (typeof window !== "undefined") {
  runSelfTests();
}

export default function App() {
  const [modules, setModules] = useState(hasSupabaseConfig ? [] : demoModules);
  const [lessons, setLessons] = useState(hasSupabaseConfig ? [] : demoLessons);
  const [sessions, setSessions] = useState(hasSupabaseConfig ? [] : demoSessions);
  const [activeModuleId, setActiveModuleId] = useState(demoModules[0].id);
  const [activeLessonId, setActiveLessonId] = useState(demoLessons[0].id);
  const [activeSessionId, setActiveSessionId] = useState(demoSessions[0].id);
  const [exercises, setExercises] = useState(hasSupabaseConfig ? [] : demoExercises);
  const [completed, setCompleted] = useState([]);
  const [status, setStatus] = useState(hasSupabaseConfig ? "Pronto" : "Modalità demo: variabili Supabase mancanti");
  const [history, setHistory] = useState([]);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [tunerActive, setTunerActive] = useState(false);
  const [tunerStatus, setTunerStatus] = useState("Tuner spento");
  const [detectedFrequency, setDetectedFrequency] = useState(null);
  const [detectedNote, setDetectedNote] = useState(null);
  const [detectedCents, setDetectedCents] = useState(0);
  const [nearestString, setNearestString] = useState(null);
  const [metronomeBpm, setMetronomeBpm] = useState(80);
  const [metronomeRunning, setMetronomeRunning] = useState(false);
  const [beatCount, setBeatCount] = useState(0);
  const [aiReview, setAiReview] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const metronomeAudioRef = useRef(null);
  const metronomeIntervalRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    loadLearningPlan();
    loadExercises();
    loadHistory();
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setTimerSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      stopTuner();
      stopMetronome();
    };
  }, []);

  useEffect(() => {
    if (!metronomeRunning) return undefined;

    stopMetronomeIntervalOnly();
    startMetronomeLoop();

    return () => stopMetronomeIntervalOnly();
  }, [metronomeBpm, metronomeRunning]);

  async function loadLearningPlan() {
    if (!supabase) {
      setModules(demoModules);
      setLessons(demoLessons);
      setSessions(demoSessions);
      return;
    }

    const [modulesResult, lessonsResult, sessionsResult] = await Promise.all([
      supabase.from("learning_modules").select("*").order("order_index", { ascending: true }),
      supabase.from("lessons").select("*").order("order_index", { ascending: true }),
      supabase.from("practice_sessions").select("*").order("created_at", { ascending: true })
    ]);

    if (modulesResult.error || lessonsResult.error || sessionsResult.error) {
      setModules(demoModules);
      setLessons(demoLessons);
      setSessions(demoSessions);
      setStatus("Errore piano didattico: controllo tabelle Supabase necessario");
      return;
    }

    const loadedModules = modulesResult.data?.length ? modulesResult.data : demoModules;
    const loadedLessons = lessonsResult.data?.length ? lessonsResult.data : demoLessons;
    const loadedSessions = sessionsResult.data?.length ? sessionsResult.data : demoSessions;

    setModules(loadedModules);
    setLessons(loadedLessons);
    setSessions(loadedSessions);

    const firstModule = loadedModules[0];
    const firstLesson = firstModule
      ? loadedLessons.find((lesson) => String(lesson.module_id) === String(firstModule.id)) || loadedLessons[0]
      : loadedLessons[0];
    const firstSession = firstLesson
      ? loadedSessions.find((session) => String(session.lesson_id) === String(firstLesson.id)) || loadedSessions[0]
      : loadedSessions[0];

    if (firstModule) setActiveModuleId(firstModule.id);
    if (firstLesson) setActiveLessonId(firstLesson.id);
    if (firstSession) setActiveSessionId(firstSession.id);
  }

  async function loadExercises() {
    if (!supabase) {
      setExercises(demoExercises);
      setStatus("Modalità demo: aggiungi VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY");
      return;
    }

    setStatus("Caricamento esercizi...");

    const { data, error } = await supabase
      .from("exercises")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      setExercises(demoExercises);
      setStatus(`Errore caricamento dati: ${error.message}`);
      return;
    }

    setExercises(data && data.length ? data : demoExercises);
    setStatus(data && data.length ? "Sincronizzato con Supabase" : "Nessun esercizio su Supabase: mostro dati demo");
  }

  async function loadHistory() {
    if (!supabase) {
      setHistory([]);
      return;
    }

    const { data, error } = await supabase
      .from("practice_entries")
      .select("*")
      .order("practiced_at", { ascending: false })
      .limit(8);

    if (!error) {
      setHistory(data || []);
    }
  }

  function resetTimer() {
    setTimerRunning(false);
    setTimerSeconds(0);
  }

  function getMetronomeAudioContext() {
    if (!metronomeAudioRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      metronomeAudioRef.current = new AudioContextClass();
    }

    return metronomeAudioRef.current;
  }

  function playClick(isAccent = false) {
    const audioContext = getMetronomeAudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.frequency.value = isAccent ? 1400 : 900;
    oscillator.type = "square";
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(isAccent ? 0.35 : 0.22, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.06);
  }

  function stopMetronomeIntervalOnly() {
    if (metronomeIntervalRef.current) {
      window.clearInterval(metronomeIntervalRef.current);
      metronomeIntervalRef.current = null;
    }
  }

  function startMetronomeLoop() {
    const intervalMs = 60000 / metronomeBpm;

    playClick(true);
    setBeatCount(1);

    metronomeIntervalRef.current = window.setInterval(() => {
      setBeatCount((previousBeat) => {
        const nextBeat = previousBeat >= 4 ? 1 : previousBeat + 1;
        playClick(nextBeat === 1);
        return nextBeat;
      });
    }, intervalMs);
  }

  function startMetronome() {
    setBeatCount(0);
    setMetronomeRunning(true);
  }

  function stopMetronome() {
    stopMetronomeIntervalOnly();
    setMetronomeRunning(false);
    setBeatCount(0);
  }

  async function startTuner() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setTunerStatus("Microfono non supportato dal browser");
      return;
    }

    try {
      setTunerStatus("Richiesta microfono...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);

      analyser.fftSize = 2048;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      streamRef.current = stream;
      setTunerActive(true);
      setTunerStatus("Ascolto...");
      analyzeTuner();
    } catch (error) {
      setTunerStatus("Permesso microfono negato o non disponibile");
    }
  }

  function stopTuner() {
    if (animationFrameRef.current) {
      window.cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setTunerActive(false);
    setDetectedFrequency(null);
    setDetectedNote(null);
    setDetectedCents(0);
    setNearestString(null);
    setTunerStatus("Tuner spento");
  }

  function analyzeTuner() {
    const analyser = analyserRef.current;
    const audioContext = audioContextRef.current;

    if (!analyser || !audioContext) return;

    const buffer = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buffer);
    const frequency = detectPitch(buffer, audioContext.sampleRate);

    if (frequency) {
      const noteInfo = frequencyToNote(frequency);
      const stringTarget = getNearestGuitarString(frequency);
      setDetectedFrequency(frequency);
      setDetectedNote(noteInfo.note);
      setDetectedCents(noteInfo.cents);
      setNearestString(stringTarget);
      setTunerStatus(Math.abs(noteInfo.cents) <= 5 ? "Intonazione centrata" : noteInfo.cents < 0 ? "Troppo basso" : "Troppo alto");
    } else {
      setTunerStatus("Suona una corda singola");
    }

    animationFrameRef.current = window.requestAnimationFrame(analyzeTuner);
  }

  function selectModule(moduleId) {
    const moduleLessons = getLessonsByModule(lessons, moduleId);
    const firstLesson = moduleLessons[0];
    const firstSession = firstLesson ? getSessionsByLesson(sessions, firstLesson.id)[0] : null;

    setActiveModuleId(moduleId);
    if (firstLesson) setActiveLessonId(firstLesson.id);
    if (firstSession) setActiveSessionId(firstSession.id);
    setCompleted([]);
    resetTimer();
    stopMetronome();
  }

  function selectLesson(lessonId) {
    const lessonSessions = getSessionsByLesson(sessions, lessonId);
    setActiveLessonId(lessonId);
    if (lessonSessions[0]) setActiveSessionId(lessonSessions[0].id);
    setCompleted([]);
    resetTimer();
    stopMetronome();
  }

  function selectSession(sessionId) {
    setActiveSessionId(sessionId);
    setCompleted([]);
    resetTimer();
    stopMetronome();
  }

  async function completeExercise(exercise) {
    if (completed.includes(exercise.id)) return;

    setCompleted((prev) => [...prev, exercise.id]);

    if (!supabase || String(exercise.id).startsWith("demo-")) {
      setStatus("Completato in modalità demo: nessun salvataggio su Supabase");
      return;
    }

    setStatus("Salvataggio sessione...");

    const { error } = await supabase.from("practice_entries").insert({
      exercise_id: exercise.id,
      exercise_name: exercise.name,
      area: exercise.area,
      minutes: exercise.minutes,
      bpm: exercise.current_bpm,
      mastery_level: exercise.level,
      notes: exercise.notes
    });

    if (error) {
      setStatus(`Errore salvataggio: ${error.message}`);
      return;
    }

    setStatus("Sessione salvata");
    loadHistory();
  }

  async function generateAiReview() {
    if (!geminiApiKey) {
      setAiReview("API key Gemini mancante. Controlla VITE_GEMINI_API_KEY nel file .env e riavvia Vite.");
      return;
    }

    try {
      setAiLoading(true);
      setAiReview("");

      const completedExercises = sessionExercises.filter((exercise) => completed.includes(exercise.id));
      const prompt = `
Sei un coach di chitarra pragmatico e diretto. Analizza questa sessione di studio e restituisci un feedback breve, concreto e operativo in italiano.

Contesto lezione:
${JSON.stringify(activeLesson, null, 2)}

Sessione attiva:
${JSON.stringify(activeSession, null, 2)}

Esercizi della sessione:
${JSON.stringify(sessionExercises, null, 2)}

Esercizi completati oggi:
${JSON.stringify(completedExercises, null, 2)}

Storico recente:
${JSON.stringify(history, null, 2)}

Rispondi con queste sezioni:
1. Sintesi
2. Punti forti
3. Problemi probabili
4. Focus per domani
5. BPM consigliati
6. Regola pratica finale
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message = data?.error?.message || "Errore sconosciuto dalla Gemini API";
        setAiReview(`Errore AI: ${message}`);
        return;
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Nessuna risposta AI ricevuta.";
      setAiReview(text);
    } catch (error) {
      setAiReview(`Errore AI: ${error.message}`);
    } finally {
      setAiLoading(false);
    }
  }

  const activeModule = modules.find((module) => String(module.id) === String(activeModuleId)) || modules[0] || demoModules[0];
  const moduleLessons = useMemo(() => getLessonsByModule(lessons, activeModuleId), [lessons, activeModuleId]);
  const activeLesson = lessons.find((lesson) => String(lesson.id) === String(activeLessonId)) || moduleLessons[0] || demoLessons[0];
  const lessonSessions = useMemo(() => getSessionsByLesson(sessions, activeLessonId), [sessions, activeLessonId]);
  const activeSession = sessions.find((session) => String(session.id) === String(activeSessionId)) || lessonSessions[0] || demoSessions[0];
  const sessionExercises = useMemo(() => getSessionExercises(exercises, activeSessionId), [activeSessionId, exercises]);
  const totalMinutes = useMemo(() => getTotalMinutes(sessionExercises), [sessionExercises]);
  const completedMinutes = useMemo(() => getTotalMinutes(sessionExercises.filter((exercise) => completed.includes(exercise.id))), [completed, sessionExercises]);
  const completionRate = totalMinutes ? Math.round((completedMinutes / totalMinutes) * 100) : 0;

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.logo}>F</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>FretTrack</h1>
            <p style={{ margin: "4px 0 0", color: theme.muted, fontSize: 13 }}>Learning system</p>
          </div>
        </div>

        <nav style={styles.nav}>
          {modules.map((module) => {
            const active = String(module.id) === String(activeModuleId);
            return (
              <button
                key={module.id}
                style={active ? { ...styles.navButton, ...styles.navButtonActive } : styles.navButton}
                onClick={() => selectModule(module.id)}
              >
                {module.order_index}. {module.title}
              </button>
            );
          })}
        </nav>

        <div style={styles.syncCard}>
          <span style={styles.pulse} />
          <div>
            <strong>Status</strong>
            <p style={{ margin: "6px 0 0", color: theme.muted, lineHeight: 1.5 }}>{status}</p>
          </div>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.hero}>
          <div>
            <p style={styles.eyebrow}>{activeModule?.title || "Modulo"}</p>
            <h2 style={styles.heroTitle}>{activeLesson?.title || "Lezione"}</h2>
            <p style={styles.copy}>{activeLesson?.objective}</p>
            <div style={styles.warning}>
              <strong>Teoria breve</strong>
              <p style={{ margin: "8px 0 0" }}>{activeLesson?.theory}</p>
            </div>
          </div>

          <div style={styles.heroPanel}>
            <span style={styles.heroNumber}>{formatTimer(timerSeconds)}</span>
            <p style={{ margin: "8px 0 0", color: theme.muted }}>timer sessione</p>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button style={styles.secondary} onClick={() => setTimerRunning((running) => !running)}>
                {timerRunning ? "Pausa" : "Start"}
              </button>
              <button style={styles.secondary} onClick={resetTimer}>Reset</button>
            </div>
          </div>
        </header>

        <section style={{ ...styles.panel, marginTop: 32 }}>
          <p style={styles.eyebrow}>Lezioni</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 16 }}>
            {moduleLessons.map((lesson) => {
              const active = String(lesson.id) === String(activeLessonId);
              return (
                <button
                  key={lesson.id}
                  onClick={() => selectLesson(lesson.id)}
                  style={{
                    ...styles.lessonButton,
                    borderColor: active ? theme.accent : theme.line,
                    background: active ? theme.accent : theme.card,
                    color: theme.ink
                  }}
                >
                  <span style={{ display: "block", fontSize: 12, opacity: 0.75 }}>Lezione {lesson.order_index}</span>
                  <strong style={{ display: "block", marginTop: 8, fontSize: 18 }}>{lesson.title}</strong>
                  <span style={{ display: "block", marginTop: 8, fontSize: 13, lineHeight: 1.5 }}>{lesson.objective}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section style={{ ...styles.panel, marginTop: 20 }}>
          <p style={styles.eyebrow}>Sessioni pratica</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 16 }}>
            {lessonSessions.length === 0 && <p style={{ color: theme.muted }}>Nessuna sessione collegata a questa lezione.</p>}
            {lessonSessions.map((session) => {
              const active = String(session.id) === String(activeSessionId);
              return (
                <button
                  key={session.id}
                  onClick={() => selectSession(session.id)}
                  style={{
                    border: active ? `1px solid ${theme.accent}` : `1px solid ${theme.line}`,
                    background: active ? theme.accent : theme.card,
                    color: theme.ink,
                    borderRadius: 20,
                    padding: 16,
                    textAlign: "left",
                    cursor: "pointer",
                    fontWeight: 800
                  }}
                >
                  <span style={{ display: "block", fontSize: 12, opacity: 0.75 }}>{session.day_label}</span>
                  <span style={{ display: "block", marginTop: 8, fontSize: 18 }}>{session.title}</span>
                  <span style={{ display: "block", marginTop: 8, fontSize: 13, lineHeight: 1.5, fontWeight: 500 }}>{session.focus}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section style={styles.gridStats}>
          <StatCard label="Minuti programmati" value={totalMinutes} suffix="min" />
          <StatCard label="Minuti completati" value={completedMinutes} suffix="min" />
          <StatCard label="Esercizi" value={sessionExercises.length} suffix="sessione" />
          <StatCard label="Completati" value={completed.length} suffix="oggi" />
          <StatCard label="Timer" value={formatTimer(timerSeconds)} suffix={timerRunning ? "attivo" : "pausa"} />
        </section>

        <section style={styles.contentGrid}>
          <div style={styles.panel}>
            <div style={styles.sectionTitle}>
              <div>
                <p style={styles.eyebrow}>{activeSession?.title || "Workout"}</p>
                <h3 style={{ margin: "8px 0 0", fontSize: 28 }}>Esercizi guidati</h3>
              </div>
              <button style={styles.secondary} onClick={() => setCompleted([])}>Reset</button>
            </div>

            <div style={styles.exerciseList}>
              {sessionExercises.length === 0 && (
                <div style={styles.reviewBox}>
                  <strong>Nessun esercizio in questa sessione</strong>
                  <p style={{ color: theme.muted, marginBottom: 0 }}>Collega gli esercizi con il campo session_id. Sì, anche i database vogliono sapere con chi devono uscire.</p>
                </div>
              )}

              {sessionExercises.map((exercise) => {
                const done = completed.includes(exercise.id);
                const color = areaColors[exercise.area] || theme.muted;
                const bpmProgress = exercise.target_bpm ? Math.min(100, (exercise.current_bpm / exercise.target_bpm) * 100) : 0;

                return (
                  <article key={exercise.id} style={{ ...styles.exerciseCard, opacity: done ? 0.58 : 1 }}>
                    <div style={styles.exerciseTop}>
                      <span style={{ ...styles.area, backgroundColor: color }}>{exercise.area}</span>
                      <span style={styles.level}>Lv. {exercise.level}/5</span>
                    </div>

                    <h4 style={{ margin: "18px 0 0", fontSize: 22 }}>{exercise.name}</h4>
                    <p style={{ color: theme.muted, lineHeight: 1.6 }}>{exercise.notes}</p>

                    <div style={styles.metricsRow}>
                      <Metric label="Durata" value={`${exercise.minutes} min`} />
                      <Metric label="BPM" value={`${exercise.current_bpm}/${exercise.target_bpm}`} />
                      <Metric label="Focus" value={exercise.area} />
                    </div>

                    <div style={styles.progressTrack}>
                      <div style={{ ...styles.progressFill, width: `${bpmProgress}%` }} />
                    </div>

                    <button
                      style={{ ...styles.primary, opacity: done ? 0.6 : 1, cursor: done ? "not-allowed" : "pointer" }}
                      onClick={() => completeExercise(exercise)}
                      disabled={done}
                    >
                      {done ? "Completato" : "Segna come fatto"}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          <aside style={styles.panel}>
            <p style={styles.eyebrow}>Review</p>
            <h3 style={{ margin: "8px 0 0", fontSize: 28 }}>Feedback rapido</h3>

            <div style={{ ...styles.reviewBox, ...styles.reviewStrong }}>
              <strong>Obiettivo lezione</strong>
              <p style={{ marginBottom: 0 }}>{activeLesson?.objective}</p>
            </div>

            <div style={styles.reviewBox}>
              <strong>Regola BPM</strong>
              <p style={{ color: theme.muted, marginBottom: 0 }}>Aumenta velocità solo dopo 3 take pulite consecutive.</p>
            </div>

            <div style={styles.reviewBox}>
              <p style={styles.eyebrow}>AI Coach</p>
              <button
                style={{ ...styles.primary, opacity: aiLoading ? 0.65 : 1, cursor: aiLoading ? "not-allowed" : "pointer" }}
                onClick={generateAiReview}
                disabled={aiLoading}
              >
                {aiLoading ? "Analisi in corso..." : "Genera feedback AI"}
              </button>
              <div
                style={{
                  marginTop: 14,
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.6,
                  color: theme.muted,
                  fontSize: 14
                }}
              >
                {aiReview || "Completa qualche esercizio, poi genera un feedback. Anche l'AI ha bisogno di qualcosa da masticare, povera creatura statistica."}
              </div>
            </div>

            <div style={styles.reviewBox}>
              <p style={styles.eyebrow}>Metronomo</p>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
                <strong style={{ fontSize: 42, letterSpacing: "-0.06em" }}>{metronomeBpm}</strong>
                <span style={{ color: theme.muted, fontWeight: 800 }}>BPM</span>
              </div>

              <input
                type="range"
                min="40"
                max="220"
                value={metronomeBpm}
                onChange={(event) => setMetronomeBpm(Number(event.target.value))}
                style={{ width: "100%", marginTop: 14, accentColor: theme.accent }}
              />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 12 }}>
                <button style={styles.secondary} onClick={() => setMetronomeBpm((bpm) => Math.max(40, bpm - 5))}>-5</button>
                <button style={styles.secondary} onClick={() => setMetronomeBpm((bpm) => Math.max(40, bpm - 1))}>-1</button>
                <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", flex: 1 }}>
                  {[1, 2, 3, 4].map((beat) => (
                    <span
                      key={beat}
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 999,
                        background: beatCount === beat ? theme.accent : theme.page,
                        border: `1px solid ${theme.line}`
                      }}
                    />
                  ))}
                </div>
                <button style={styles.secondary} onClick={() => setMetronomeBpm((bpm) => Math.min(220, bpm + 1))}>+1</button>
                <button style={styles.secondary} onClick={() => setMetronomeBpm((bpm) => Math.min(220, bpm + 5))}>+5</button>
              </div>

              <button
                style={styles.primary}
                onClick={metronomeRunning ? stopMetronome : startMetronome}
              >
                {metronomeRunning ? "Stop metronomo" : "Start metronomo"}
              </button>
            </div>

            <div style={styles.reviewBox}>
              <p style={styles.eyebrow}>Tuner</p>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
                <strong style={{ fontSize: 42, letterSpacing: "-0.06em" }}>{detectedNote || "--"}</strong>
                <span style={{ color: theme.muted, fontWeight: 800 }}>
                  {detectedFrequency ? `${detectedFrequency.toFixed(1)} Hz` : "No signal"}
                </span>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ height: 8, borderRadius: 999, background: theme.page, border: `1px solid ${theme.line}`, position: "relative", overflow: "hidden" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: `calc(50% + ${Math.max(-45, Math.min(45, detectedCents))}%)`,
                      top: 0,
                      width: 4,
                      height: "100%",
                      background: theme.accent,
                      transform: "translateX(-50%)"
                    }}
                  />
                  <div style={{ position: "absolute", left: "50%", top: 0, width: 2, height: "100%", background: theme.ink, opacity: 0.35 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: theme.muted, fontSize: 12, marginTop: 6 }}>
                  <span>calante</span>
                  <span>{detectedCents > 0 ? `+${detectedCents}` : detectedCents} cents</span>
                  <span>crescente</span>
                </div>
              </div>

              <p style={{ color: theme.muted, margin: "12px 0 0" }}>
                {tunerStatus}{nearestString ? ` · corda vicina: ${nearestString.label}` : ""}
              </p>

              <button
                style={styles.primary}
                onClick={tunerActive ? stopTuner : startTuner}
              >
                {tunerActive ? "Spegni tuner" : "Attiva tuner"}
              </button>
            </div>

            <div style={{ marginTop: 24 }}>
              <p style={styles.eyebrow}>Storico</p>
              <h3 style={{ margin: "8px 0 0", fontSize: 22 }}>Ultime sessioni</h3>

              {history.length === 0 && (
                <div style={styles.reviewBox}>
                  <p style={{ color: theme.muted, margin: 0 }}>Nessuna sessione salvata visibile. Completa un esercizio e questa zona dovrebbe smettere di essere decorativa.</p>
                </div>
              )}

              {history.map((entry) => (
                <div key={entry.id} style={styles.reviewBox}>
                  <strong>{entry.exercise_name}</strong>
                  <p style={{ color: theme.muted, margin: "6px 0 0" }}>{entry.minutes} min · {entry.bpm} BPM · {entry.area}</p>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value, suffix }) {
  return (
    <div style={styles.statCard}>
      <p style={{ margin: 0, color: theme.muted, fontSize: 13 }}>{label}</p>
      <strong style={{ display: "block", marginTop: 8, fontSize: 32, letterSpacing: "-0.04em" }}>{value}</strong>
      <span style={{ color: theme.accent, fontWeight: 800 }}>{suffix}</span>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={styles.metric}>
      <span style={{ color: theme.muted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em" }}>{label}</span>
      <strong style={{ display: "block", marginTop: 8 }}>{value}</strong>
    </div>
  );
}
