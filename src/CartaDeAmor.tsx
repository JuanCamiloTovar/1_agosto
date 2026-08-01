"use client";

import React, {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Heart,
  Sparkles,
  Plus,
  X,
  Pencil,
  Eye,
  ArrowLeft,
  ArrowRight,
  Mail,
  RotateCcw,
  Send,
  Move,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Tipos                                                              */
/* ------------------------------------------------------------------ */
interface CardData {
  emoji: string;
  title: string;
  message: string;
}

interface LetterData {
  recipient: string;
  sender: string;
  date: string;
  pulseText: string;
  orbit: string[];
  cards: CardData[];
}

type Stage = "intro" | "outro" | number;

/* ------------------------------------------------------------------ */
/*  Tokens                                                             */
/* ------------------------------------------------------------------ */
const INK = "#0b0014";
const PINK = "#ff7a1a";
const PINK_SOFT = "#ffd2a0";
const CARD_BG = "rgba(22,7,32,0.86)";

const DEFAULT_ORBIT: string[] = [
  "feliz diaaaaaaaaaaaa!!!!!!!!!!!",
  "eres mi universo entero",
  "eres la mejor novia",
  "te amo con locura",
  "para mi niña consentida",
  "eres increible",
  "mi persona favorita",
  "mi enojona",
];

const DEFAULT_CARDS: CardData[] = [
  {
    emoji: "😻",
    title: "Feliz día mi reina",
    message:
      "Hoy quiero recordarte cuánto significas para mí. Cada día a tu lado es increíble, cada abrazo, cada beso, cada caricia es un regalo el cual le agradezco mucho a Dios.",
  },
  {
    emoji: "💌",
    title: "Para ti",
    message:
      "Para ti, que haces latir mi corazón de una forma única. En cada recuerdo y en cada latido, estás tú.",
  },
  {
    emoji: "🥹",
    title: "Amor de mi vida",
    message:
      "Cuanto más tiempo estamos juntos, más te amo, más me doy cuenta de lo maravillosa que eres y que eres tú la mujer con la que quiero crecer. Muchas gracias por elegir a este ser imperfecto cada día.",
  },
];

/* ------------------------------------------------------------------ */
/*  Heart-curve helper                                                 */
/* ------------------------------------------------------------------ */
function heartPoint(t: number): { x: number; y: number } {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x, y: -y };
}

function easeOut(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

interface HeartParticle {
  t: number;
  life: number;
  speed: number;
  jitter: number;
  size: number;
}

interface DiskParticle {
  angle: number;
  radius: number;
  speed: number;
  size: number;
}

/* ------------------------------------------------------------------ */
/*  Canvas: singularity + rising heart particles + accretion disk      */
/* ------------------------------------------------------------------ */
function LoveCore({ pulseText }: { pulseText: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const particlesRef = useRef<HeartParticle[]>([]);
  const diskRef = useRef<DiskParticle[]>([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0;
    let height = 0;

    const initParticles = () => {
      particlesRef.current = Array.from({ length: 90 }, () => ({
        t: Math.random() * Math.PI * 2,
        life: Math.random(),
        speed: 0.0035 + Math.random() * 0.004,
        jitter: (Math.random() - 0.5) * 1.4,
        size: 1 + Math.random() * 1.8,
      }));
      diskRef.current = Array.from({ length: 70 }, (_, i) => ({
        angle: (i / 70) * Math.PI * 2,
        radius: 0.25 + Math.random() * 0.75,
        speed: 0.15 + Math.random() * 0.25,
        size: 0.6 + Math.random() * 1.4,
      }));
    };
    initParticles();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      timeRef.current += 1;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height * 0.78;
      const scale = Math.min(width, height) * 0.017;
      const heartCx = width / 2;
      const heartCy = height * 0.4;

      // accretion disk
      ctx.save();
      diskRef.current.forEach((p) => {
        p.angle += 0.004 * p.speed;
        const rx = width * 0.42 * p.radius;
        const ry = height * 0.05 * p.radius;
        const x = cx + Math.cos(p.angle) * rx;
        const y = cy + Math.sin(p.angle) * ry;
        const alpha = 0.15 + (1 - p.radius) * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,${150 + Math.random() * 60},${40 + Math.random() * 40},${alpha})`;
        ctx.fill();
      });
      ctx.restore();

      // singularity glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.22);
      glow.addColorStop(0, "rgba(255,122,26,0.55)");
      glow.addColorStop(0.4, "rgba(255,122,26,0.18)");
      glow.addColorStop(1, "rgba(255,122,26,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(width, height) * 0.045, 0, Math.PI * 2);
      ctx.fillStyle = "#0a0007";
      ctx.fill();

      // rising heart particles
      particlesRef.current.forEach((p) => {
        p.life += p.speed;
        if (p.life > 1) {
          p.life = 0;
          p.t = Math.random() * Math.PI * 2;
        }
        const hp = heartPoint(p.t);
        const target = {
          x: heartCx + hp.x * scale + p.jitter,
          y: heartCy + hp.y * scale + p.jitter,
        };
        const e = easeOut(p.life);
        const x = cx + (target.x - cx) * e;
        const y = cy + (target.y - cy) * e;
        let alpha: number;
        if (p.life < 0.12) alpha = p.life / 0.12;
        else if (p.life > 0.82) alpha = (1 - p.life) / 0.18;
        else alpha = 1;

        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,${120 + Math.random() * 70},${30 + Math.random() * 40},${alpha * 0.9})`;
        ctx.shadowColor = "rgba(255,122,26,0.9)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div
        className="absolute inset-x-0 top-2 text-center pointer-events-none select-none"
        style={{
          fontFamily: "'Caveat', cursive",
          fontSize: "clamp(2.2rem, 8vw, 3.4rem)",
          color: PINK_SOFT,
          textShadow: `0 0 18px ${PINK}`,
        }}
      >
        {pulseText}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Orbiting message ring 3D (DOM, animado vía refs por rendimiento)   */
/* ------------------------------------------------------------------ */
function OrbitRing({ messages }: { messages: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rafRef = useRef<number | undefined>(undefined);

  const rotationYRef = useRef(0);
  const tiltRef = useRef(0.5); // radianes, inclinación del anillo
  const tiltDefault = 0.5;
  const velocityRef = useRef(0.0016); // velocidad angular actual (auto-rotación base)
  const baseSpeed = 0.0016;
  const draggingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0, t: 0 });

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, messages.length);
  }, [messages.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const n = Math.max(messages.length, 1);

    const step = () => {
      const rect = container.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height * 0.5;
      const R = Math.min(rect.width, rect.height) * 0.34;
      const D = R * 2.6;
      const padX = rect.width * 0.1;
      const minY = rect.height * 0.08;
      const maxY = rect.height * 0.66; // no invadir la franja del botón

      if (!draggingRef.current) {
        velocityRef.current += (baseSpeed - velocityRef.current) * 0.02;
        rotationYRef.current += velocityRef.current;
        tiltRef.current += (tiltDefault - tiltRef.current) * 0.04;
      }

      const phi = rotationYRef.current;
      const theta = tiltRef.current;
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const cosTheta = Math.cos(theta);
      const sinTheta = Math.sin(theta);

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = (i / n) * Math.PI * 2;
        const x = R * Math.cos(a);
        const z0 = R * Math.sin(a);
        // inclinar el anillo (rotación sobre eje X)
        const y1 = -z0 * sinTheta;
        const z1 = z0 * cosTheta;
        // girar el anillo (rotación sobre eje Y) - controlado por el usuario
        const x2 = x * cosPhi + z1 * sinPhi;
        const z2 = -x * sinPhi + z1 * cosPhi;

        const persp = D / (D + z2);
        const sx = Math.max(padX, Math.min(rect.width - padX, cx + x2 * persp));
        const sy = Math.max(minY, Math.min(maxY, cy + y1 * persp));
        const displayScale = Math.min(1.1, persp * 0.5);
        const t = Math.max(0, Math.min(1, (persp - 0.7) / 1.0));
        const opacity = 0.25 + t * 0.65;

        el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%) scale(${displayScale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(Math.round(persp * 100));
      });

      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, [messages.length]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    containerRef.current?.setPointerCapture(e.pointerId);
    if (containerRef.current) containerRef.current.style.cursor = "grabbing";
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - lastRef.current.x;
    const dy = e.clientY - lastRef.current.y;
    const dt = Math.max(now - lastRef.current.t, 1);
    rotationYRef.current += dx * 0.008;
    tiltRef.current = Math.max(0.12, Math.min(1.15, tiltRef.current - dy * 0.004));
    velocityRef.current = (dx * 0.008) / (dt / 16.67);
    lastRef.current = { x: e.clientX, y: e.clientY, t: now };
  };
  const endDrag = () => {
    draggingRef.current = false;
    if (containerRef.current) containerRef.current.style.cursor = "grab";
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{ cursor: "grab", touchAction: "none", zIndex: 1, isolation: "isolate" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {messages.map((m, i) => (
        <div
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className="absolute top-0 left-0 whitespace-nowrap select-none"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "0.68rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: PINK_SOFT,
            textShadow: `0 0 8px ${PINK}`,
          }}
        >
          {m || "\u00A0"}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating decorative hearts (pure CSS)                              */
/* ------------------------------------------------------------------ */
interface FloatingHeart {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

function FloatingHearts({ count = 16 }: { count?: number }) {
  const hearts = useRef<FloatingHeart[]>(
    Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      size: 14 + Math.random() * 26,
      duration: 9 + Math.random() * 10,
      delay: -Math.random() * 12,
      opacity: 0.12 + Math.random() * 0.22,
    }))
  ).current;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {hearts.map((h, i) => (
        <Heart
          key={i}
          className="absolute"
          style={{
            left: `${h.left}%`,
            bottom: "-10%",
            width: h.size,
            height: h.size,
            color: PINK_SOFT,
            opacity: h.opacity,
            animation: `floatUp ${h.duration}s linear ${h.delay}s infinite`,
          }}
          fill={PINK}
          strokeWidth={0}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Editor pieces                                                      */
/* ------------------------------------------------------------------ */
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block mb-4">
      <span
        className="block mb-1.5 text-xs uppercase tracking-wider"
        style={{ color: PINK_SOFT, fontFamily: "'Inter', sans-serif" }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle: CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: `1px solid rgba(255,178,110,0.25)`,
  color: "#fff",
  fontFamily: "'Inter', sans-serif",
};

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2"
      style={{ ...inputStyle, ...(props.style || {}) }}
      onFocus={(e) => (e.currentTarget.style.boxShadow = `0 0 0 2px ${PINK}`)}
      onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none"
      style={{ ...inputStyle, ...(props.style || {}) }}
      onFocus={(e) => (e.currentTarget.style.boxShadow = `0 0 0 2px ${PINK}`)}
      onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
    />
  );
}

function GhostButton({
  children,
  onClick,
  title,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  title?: string;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-transform hover:scale-105 active:scale-95"
      style={{
        background: "rgba(255,255,255,0.07)",
        border: `1px solid rgba(255,178,110,0.3)`,
        color: PINK_SOFT,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {children}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  style,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  style?: CSSProperties;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
      style={{
        background: `linear-gradient(135deg, ${PINK}, #b3400a)`,
        color: "#fff",
        boxShadow: `0 8px 24px rgba(255,122,26,0.35)`,
        fontFamily: "'Inter', sans-serif",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Editor view                                                        */
/* ------------------------------------------------------------------ */
function Editor({
  data,
  setData,
  onPreview,
}: {
  data: LetterData;
  setData: React.Dispatch<React.SetStateAction<LetterData>>;
  onPreview: () => void;
}) {
  const updateOrbit = (i: number, val: string) => {
    const next = [...data.orbit];
    next[i] = val;
    setData({ ...data, orbit: next });
  };
  const addOrbit = () => {
    if (data.orbit.length >= 12) return;
    setData({ ...data, orbit: [...data.orbit, ""] });
  };
  const removeOrbit = (i: number) =>
    setData({ ...data, orbit: data.orbit.filter((_, idx) => idx !== i) });

  const updateCard = (i: number, field: keyof CardData, val: string) => {
    const next = data.cards.map((c, idx) =>
      idx === i ? { ...c, [field]: val } : c
    );
    setData({ ...data, cards: next });
  };
  const addCard = () => {
    if (data.cards.length >= 6) return;
    setData({
      ...data,
      cards: [...data.cards, { emoji: "💗", title: "", message: "" }],
    });
  };
  const removeCard = (i: number) =>
    setData({ ...data, cards: data.cards.filter((_, idx) => idx !== i) });

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <div className="text-center mb-8">
        <div
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs mb-4"
          style={{
            background: "rgba(255,122,26,0.12)",
            border: `1px solid rgba(255,122,26,0.35)`,
            color: PINK_SOFT,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <Sparkles size={14} /> Crea tu carta interactiva
        </div>
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            color: "#fff",
            fontSize: "clamp(1.8rem, 5vw, 2.6rem)",
          }}
        >
          Diseña un regalo que se sienta como tú
        </h1>
        <p
          className="mt-2 text-sm"
          style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'Inter', sans-serif" }}
        >
          Escribe los datos, personaliza las tarjetas y genera la experiencia al instante.
        </p>
      </div>

      <div
        className="rounded-2xl p-5 mb-6"
        style={{ background: CARD_BG, border: `1px solid rgba(255,178,110,0.18)` }}
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Para (nombre)">
            <TextInput
              value={data.recipient}
              onChange={(e) => setData({ ...data, recipient: e.target.value })}
              placeholder="Ej. Vale"
            />
          </Field>
          <Field label="De (tu nombre)">
            <TextInput
              value={data.sender}
              onChange={(e) => setData({ ...data, sender: e.target.value })}
              placeholder="Ej. Alex"
            />
          </Field>
        </div>
        <Field label="Fecha especial">
          <TextInput
            value={data.date}
            onChange={(e) => setData({ ...data, date: e.target.value })}
            placeholder="Ej. 1 de agosto"
          />
        </Field>
        <Field label="Título central (encima del corazón)">
          <TextInput
            value={data.pulseText}
            onChange={(e) => setData({ ...data, pulseText: e.target.value })}
            placeholder="Te Amo"
          />
        </Field>
      </div>

      <div
        className="rounded-2xl p-5 mb-6"
        style={{ background: CARD_BG, border: `1px solid rgba(255,178,110,0.18)` }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2
            className="text-sm font-semibold"
            style={{ color: PINK_SOFT, fontFamily: "'Inter', sans-serif" }}
          >
            Mensajes que orbitan el corazón
          </h2>
          <GhostButton onClick={addOrbit} title="Agregar mensaje">
            <Plus size={13} /> Agregar
          </GhostButton>
        </div>
        <div className="space-y-2">
          {data.orbit.map((m, i) => (
            <div key={i} className="flex items-center gap-2">
              <TextInput
                value={m}
                onChange={(e) => updateOrbit(i, e.target.value)}
                placeholder="Ej. eres mi persona favorita"
              />
              <button
                onClick={() => removeOrbit(i)}
                aria-label="Eliminar mensaje"
                className="shrink-0 rounded-full p-2 hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div
        className="rounded-2xl p-5 mb-8"
        style={{ background: CARD_BG, border: `1px solid rgba(255,178,110,0.18)` }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2
            className="text-sm font-semibold"
            style={{ color: PINK_SOFT, fontFamily: "'Inter', sans-serif" }}
          >
            Tarjetas de la carta
          </h2>
          <GhostButton onClick={addCard} title="Agregar tarjeta">
            <Plus size={13} /> Agregar
          </GhostButton>
        </div>
        <div className="space-y-4">
          {data.cards.map((c, i) => (
            <div
              key={i}
              className="rounded-xl p-4"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <TextInput
                  value={c.emoji}
                  onChange={(e) => updateCard(i, "emoji", e.target.value)}
                  style={{ width: 56, textAlign: "center" }}
                  maxLength={2}
                />
                <TextInput
                  value={c.title}
                  onChange={(e) => updateCard(i, "title", e.target.value)}
                  placeholder={`Título de la tarjeta ${i + 1}`}
                />
                <button
                  onClick={() => removeCard(i)}
                  aria-label="Eliminar tarjeta"
                  className="shrink-0 rounded-full p-2 hover:bg-white/10"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  <X size={14} />
                </button>
              </div>
              <TextArea
                value={c.message}
                onChange={(e) => updateCard(i, "message", e.target.value)}
                placeholder="Escribe tu mensaje..."
                rows={2}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <PrimaryButton onClick={onPreview} disabled={data.cards.length === 0}>
          <Eye size={16} /> Ver la carta
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Gift experience view                                               */
/* ------------------------------------------------------------------ */
function GiftExperience({
  data,
  onEdit,
  canEdit,
}: {
  data: LetterData;
  onEdit: () => void;
  canEdit: boolean;
}) {
  const [stage, setStage] = useState<Stage>("intro");
  const orbitMessages = data.orbit.filter((m) => m.trim().length > 0);

  const goCard = (i: number) => setStage(i);
  const next = () => {
    if (stage === "intro") return setStage(0);
    if (typeof stage === "number") {
      if (stage < data.cards.length - 1) setStage(stage + 1);
      else setStage("outro");
    }
  };
  const back = () => {
    if (stage === "outro") return setStage(data.cards.length - 1);
    if (typeof stage === "number") {
      if (stage > 0) setStage(stage - 1);
      else setStage("intro");
    }
  };

  return (
    <div className="relative min-h-full flex flex-col items-center">
      {canEdit && (
        <button
          onClick={onEdit}
          className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"
          style={{
            background: "rgba(0,0,0,0.35)",
            border: `1px solid rgba(255,178,110,0.3)`,
            color: PINK_SOFT,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <Pencil size={12} /> Editar
        </button>
      )}

      <div className="text-center pt-6 pb-2">
        <span
          style={{
            color: "rgba(255,255,255,0.75)",
            fontFamily: "'Inter', sans-serif",
            fontSize: "0.8rem",
            letterSpacing: "0.08em",
          }}
        >
          {(data.sender || "TU DEV FAVORITO").toUpperCase()}
        </span>
      </div>

      <div
        className="relative w-full mx-auto rounded-3xl overflow-hidden"
        style={{
          maxWidth: 480,
          height: 460,
          background: "#05000a",
          border: "1px solid rgba(255,122,26,0.25)",
        }}
      >
        <LoveCore pulseText={data.pulseText || "Te Amo"} />
        {stage === "intro" && orbitMessages.length > 0 && (
          <OrbitRing messages={orbitMessages} />
        )}

        {stage === "intro" && (
          <div className="absolute inset-x-0 bottom-5 flex justify-center z-10">
            <PrimaryButton onClick={next}>
              <Mail size={16} /> Abrir mi carta
            </PrimaryButton>
          </div>
        )}

        {typeof stage === "number" && data.cards[stage] && (
          <div className="absolute inset-0 flex items-center justify-center p-6 z-10">
            <div
              key={stage}
              className="w-full rounded-2xl px-6 py-7 text-center"
              style={{
                background: "rgba(10,3,14,0.88)",
                border: `1px solid rgba(255,178,110,0.3)`,
                animation: "cardIn 0.45s ease",
              }}
            >
              <div style={{ fontSize: "2.6rem", lineHeight: 1 }}>
                {data.cards[stage].emoji}
              </div>
              <h3
                className="mt-3 mb-2"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "#fff",
                  fontSize: "1.4rem",
                }}
              >
                {data.cards[stage].title || "Sin título"}
              </h3>
              <p
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                }}
              >
                {data.cards[stage].message}
              </p>
            </div>
          </div>
        )}

        {stage === "outro" && (
          <div className="absolute inset-0 flex items-center justify-center p-6 z-10">
            <div
              className="w-full rounded-2xl px-6 py-8 text-center"
              style={{
                background: "rgba(10,3,14,0.88)",
                border: `1px solid rgba(255,178,110,0.3)`,
                animation: "cardIn 0.45s ease",
              }}
            >
              <Heart className="mx-auto mb-3" size={30} fill={PINK} color={PINK} />
              <h3
                style={{
                  fontFamily: "'Caveat', cursive",
                  color: PINK_SOFT,
                  fontSize: "2.2rem",
                }}
              >
                {data.recipient ? `Para ${data.recipient}` : "Para ti"}
              </h3>
              <p
                className="mt-1"
                style={{
                  color: "rgba(255,255,255,0.6)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "0.8rem",
                }}
              >
                {[data.date, data.sender ? `de ${data.sender}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div className="mt-5 flex justify-center">
                <GhostButton onClick={() => setStage("intro")}>
                  <RotateCcw size={13} /> Volver a empezar
                </GhostButton>
              </div>
            </div>
          </div>
        )}
      </div>

      {stage === "intro" && (
        <div
          className="flex items-center justify-center gap-1 mt-3"
          style={{
            color: "rgba(255,255,255,0.4)",
            fontFamily: "'Inter', sans-serif",
            fontSize: "0.7rem",
            letterSpacing: "0.03em",
          }}
        >
          <Move size={11} /> arrastra el corazón para girarlo
        </div>
      )}

      {typeof stage === "number" && (
        <div className="flex items-center gap-2 mt-5">
          {data.cards.map((_, i) => (
            <button
              key={i}
              onClick={() => goCard(i)}
              aria-label={`Ir a la tarjeta ${i + 1}`}
              className="rounded-full transition-all"
              style={{
                width: i === stage ? 18 : 7,
                height: 7,
                background: i === stage ? PINK : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>
      )}

      {stage !== "intro" && (
        <div className="flex items-center gap-3 mt-5 pb-10">
          <GhostButton onClick={back}>
            <ArrowLeft size={13} /> Volver
          </GhostButton>
          {stage !== "outro" && (
            <GhostButton onClick={next}>
              Siguiente <ArrowRight size={13} />
            </GhostButton>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Root                                                                */
/* ------------------------------------------------------------------ */
type View = "editor" | "gift";

function getInitialView(): View {
  if (typeof window === "undefined") return "gift";
  const params = new URLSearchParams(window.location.search);
  // Visita normal (la persona que recibe el regalo) -> ve la carta directamente.
  // Entra con ?crear=1 en la URL -> ve el editor para personalizarla.
  return params.get("crear") ? "editor" : "gift";
}

export default function CartaDeAmor() {
  const [view, setView] = useState<View>(getInitialView);
  const canEdit =
    typeof window !== "undefined" &&
    Boolean(new URLSearchParams(window.location.search).get("crear"));
  const [data, setData] = useState<LetterData>({
    recipient: "Mi Ratona",
    sender: "De este ser imperfecto",
    date: "1 de agosto",
    pulseText: "Te Amo Mi Princesita",
    orbit: DEFAULT_ORBIT,
    cards: DEFAULT_CARDS,
  });

  return (
    <div
      className="cda-root min-h-screen w-full relative overflow-x-hidden"
      style={{ background: `radial-gradient(ellipse at 50% -10%, #3a1608, ${INK} 60%)` }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Caveat:wght@600;700&family=Inter:wght@400;500;600&display=swap');
        @keyframes floatUp {
          0% { transform: translateY(0) rotate(0deg); }
          100% { transform: translateY(-120vh) rotate(15deg); }
        }
        @keyframes cardIn {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .cda-root ::selection { background: ${PINK}; color: white; }

        /* --- CSS propio (no depende de Tailwind) --- */
        .cda-root, .cda-root * { box-sizing: border-box; }
        .cda-root { min-height: 100vh; width: 100%; position: relative; overflow-x: hidden; }
        .cda-root .relative { position: relative; }
        .cda-root .absolute { position: absolute; }
        .cda-root .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
        .cda-root .inset-x-0 { left: 0; right: 0; }
        .cda-root .top-0 { top: 0; }
        .cda-root .top-2 { top: 0.5rem; }
        .cda-root .top-3 { top: 0.75rem; }
        .cda-root .top-4 { top: 1rem; }
        .cda-root .bottom-5 { bottom: 1.25rem; }
        .cda-root .left-0 { left: 0; }
        .cda-root .right-4 { right: 1rem; }
        .cda-root .z-10 { z-index: 10; }
        .cda-root .z-20 { z-index: 20; }

        .cda-root .block { display: block; }
        .cda-root .flex { display: flex; }
        .cda-root .inline-flex { display: inline-flex; }
        .cda-root .grid { display: grid; }
        .cda-root .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .cda-root .flex-col { flex-direction: column; }
        .cda-root .items-center { align-items: center; }
        .cda-root .justify-center { justify-content: center; }
        .cda-root .justify-between { justify-content: space-between; }
        .cda-root .text-center { text-align: center; }
        .cda-root .uppercase { text-transform: uppercase; }
        .cda-root .tracking-wider { letter-spacing: 0.05em; }
        .cda-root .whitespace-nowrap { white-space: nowrap; }
        .cda-root .select-none { user-select: none; }
        .cda-root .pointer-events-none { pointer-events: none; }
        .cda-root .overflow-hidden { overflow: hidden; }
        .cda-root .overflow-x-hidden { overflow-x: hidden; }
        .cda-root .min-h-screen { min-height: 100vh; }
        .cda-root .min-h-full { min-height: 100%; }
        .cda-root .h-full { height: 100%; }
        .cda-root .w-full { width: 100%; }
        .cda-root .max-w-2xl { max-width: 42rem; }
        .cda-root .mx-auto { margin-left: auto; margin-right: auto; }
        .cda-root .font-medium { font-weight: 500; }
        .cda-root .font-semibold { font-weight: 600; }
        .cda-root .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .cda-root .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
        .cda-root .outline-none { outline: none; }
        .cda-root .resize-none { resize: none; }
        .cda-root .shrink-0 { flex-shrink: 0; }
        .cda-root .rounded-lg { border-radius: 0.5rem; }
        .cda-root .rounded-xl { border-radius: 0.75rem; }
        .cda-root .rounded-2xl { border-radius: 1rem; }
        .cda-root .rounded-3xl { border-radius: 1.5rem; }
        .cda-root .rounded-full { border-radius: 9999px; }
        .cda-root .transition-transform { transition: transform 0.15s ease; }
        .cda-root .transition-all { transition: all 0.15s ease; }

        .cda-root .gap-1 { gap: 0.25rem; }
        .cda-root .gap-1\\.5 { gap: 0.375rem; }
        .cda-root .gap-2 { gap: 0.5rem; }
        .cda-root .gap-3 { gap: 0.75rem; }
        .cda-root .gap-4 { gap: 1rem; }

        .cda-root .p-2 { padding: 0.5rem; }
        .cda-root .p-4 { padding: 1rem; }
        .cda-root .p-5 { padding: 1.25rem; }
        .cda-root .p-6 { padding: 1.5rem; }
        .cda-root .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
        .cda-root .px-4 { padding-left: 1rem; padding-right: 1rem; }
        .cda-root .px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }
        .cda-root .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
        .cda-root .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
        .cda-root .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
        .cda-root .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
        .cda-root .py-7 { padding-top: 1.75rem; padding-bottom: 1.75rem; }
        .cda-root .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
        .cda-root .py-10 { padding-top: 2.5rem; padding-bottom: 2.5rem; }
        .cda-root .pt-6 { padding-top: 1.5rem; }
        .cda-root .pb-2 { padding-bottom: 0.5rem; }
        .cda-root .pb-8 { padding-bottom: 2rem; }
        .cda-root .pb-10 { padding-bottom: 2.5rem; }

        .cda-root .mb-1\\.5 { margin-bottom: 0.375rem; }
        .cda-root .mb-2 { margin-bottom: 0.5rem; }
        .cda-root .mb-3 { margin-bottom: 0.75rem; }
        .cda-root .mb-4 { margin-bottom: 1rem; }
        .cda-root .mb-6 { margin-bottom: 1.5rem; }
        .cda-root .mb-8 { margin-bottom: 2rem; }
        .cda-root .mt-1 { margin-top: 0.25rem; }
        .cda-root .mt-2 { margin-top: 0.5rem; }
        .cda-root .mt-3 { margin-top: 0.75rem; }
        .cda-root .mt-5 { margin-top: 1.25rem; }

        .cda-root .space-y-2 > * + * { margin-top: 0.5rem; }
        .cda-root .space-y-4 > * + * { margin-top: 1rem; }

        .cda-root button, .cda-root input, .cda-root textarea { font: inherit; }
        .cda-root button:not(:disabled) { cursor: pointer; }
        .cda-root .hover\\:scale-105:hover { transform: scale(1.05); }
        .cda-root .active\\:scale-95:active { transform: scale(0.95); }
        .cda-root .hover\\:bg-white\\/10:hover { background-color: rgba(255,255,255,0.1); }
        .cda-root .disabled\\:opacity-40:disabled { opacity: 0.4; }
        .cda-root .disabled\\:hover\\:scale-100:disabled:hover { transform: scale(1); }
      `}</style>

      <FloatingHearts />

      <div className="relative z-10">
        {view === "editor" ? (
          <Editor data={data} setData={setData} onPreview={() => setView("gift")} />
        ) : (
          <GiftExperience
            data={data}
            onEdit={() => setView("editor")}
            canEdit={canEdit}
          />
        )}
      </div>

      <div className="relative z-10 text-center pb-8">
        <span
          className="inline-flex items-center gap-1"
          style={{
            color: "rgba(255,255,255,0.3)",
            fontFamily: "'Inter', sans-serif",
            fontSize: "0.7rem",
          }}
        >
          <Send size={11} /> hecho con cariño
        </span>
      </div>
    </div>
  );
}