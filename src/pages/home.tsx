import { useState, useRef, useMemo } from "react"
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion"
import { 
  Brain, 
  Lightbulb, 
  Heart, 
  MessageCircle, 
  Copy, 
  Check, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  Zap,
  Smile,
  ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface AnalysisResult {
  meaning: string
  tone: string
  interest: number
  overthinking: number
  toneBadge: "default" | "secondary" | "outline" | "destructive"
  replies: { type: string; text: string }[]
}

const analyzeMessage = async (text: string): Promise<AnalysisResult> => {
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const lower = text.toLowerCase().trim()
  
  if (!lower) {
    throw new Error("Message cannot be empty")
  }

  let meaning = "They're just keeping the conversation going. It's a standard response with no hidden agenda."
  let tone = "Neutral"
  let interest = 50
  let overthinking = 30
  let toneBadge: "default" | "secondary" | "outline" | "destructive" = "secondary"
  
  if (lower.length <= 3) {
    meaning = "This is a low-effort reply. They might be busy, distracted, or just not feeling particularly talkative right now."
    tone = "Dry/Brief"
    interest = 25
    overthinking = 85
    toneBadge = "destructive"
  } else if (lower.includes("?")) {
    meaning = "They're actively engaging by asking a question. This is a clear sign they want to keep the momentum going."
    tone = "Curious & Engaged"
    interest = 85
    overthinking = 10
    toneBadge = "default"
  } else if (lower.includes("!") || lower.includes("haha") || lower.includes("lol") || lower.includes("lmao")) {
    meaning = "The use of exclamation marks or laughter indicates they're in a good mood and enjoying the interaction."
    tone = "Friendly & Enthusiastic"
    interest = 75
    overthinking = 15
    toneBadge = "outline"
  } else if (lower.includes("sorry") || lower.includes("busy")) {
    meaning = "They're acknowledging a delay or limitation. It shows respect for your time even if they can't talk much now."
    tone = "Apologetic"
    interest = 45
    overthinking = 40
    toneBadge = "secondary"
  } else if (lower.includes("sure") || lower.includes("fine") || lower.includes("ok")) {
    meaning = "This is a bit non-committal. They're agreeing, but without much excitement. Don't read too much into it yet."
    tone = "Passive"
    interest = 40
    overthinking = 65
    toneBadge = "secondary"
  }

  const replies = [
    { type: "Casual", text: lower.includes("?") ? "Not much, just chilling. You?" : "Haha for sure. What's up with you?" },
    { type: "Confident", text: "Glad we're on the same page. Let's catch up properly soon." },
    { type: "Slightly Flirty", text: "You're surprisingly fun to talk to. Keep it up. 😉" }
  ]

  return { meaning, tone, interest, overthinking, toneBadge, replies }
}

function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x)
  const mouseYSpring = useSpring(y)

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn("relative", className)}
    >
      <div style={{ transform: "translateZ(50px)" }} className="h-full w-full">
        {children}
      </div>
    </motion.div>
  )
}

function FloatingOrb({ className, color1, color2, delay = 0 }: { className?: string; color1: string; color2: string; delay?: number }) {
  return (
    <motion.div
      initial={{ y: 0 }}
      animate={{ 
        y: [0, -40, 0],
        rotate: [0, 360],
        scale: [1, 1.1, 1]
      }}
      transition={{ 
        duration: 15, 
        repeat: Infinity, 
        ease: "easeInOut",
        delay 
      }}
      className={cn("absolute rounded-full blur-3xl opacity-30", className)}
      style={{
        background: `radial-gradient(circle at 30% 30%, ${color1}, ${color2})`,
        boxShadow: `inset -20px -20px 50px rgba(0,0,0,0.5), 0 0 100px ${color1}44`
      }}
    />
  )
}

export default function HomePage() {
  const [message, setMessage] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  const handleTranslate = async () => {
    if (!message.trim()) return
    
    setIsAnalyzing(true)
    setResults(null)
    
    try {
      const data = await analyzeMessage(message)
      setResults(data)
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 100)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Analysis failed")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    toast.success("Copied to clipboard!")
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const scrollToInput = () => {
    document.getElementById("input-section")?.scrollIntoView({ behavior: "smooth" })
  }

  const backgroundOrbs = useMemo(() => [
    { className: "w-96 h-96 -top-20 -left-20", color1: "#8b5cf6", color2: "#3b82f6", delay: 0 },
    { className: "w-[500px] h-[500px] top-1/2 -right-40", color1: "#ec4899", color2: "#8b5cf6", delay: 2 },
    { className: "w-80 h-80 bottom-0 left-1/4", color1: "#06b6d4", color2: "#3b82f6", delay: 4 },
  ], [])

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-cyan-500/30 overflow-x-hidden perspective-1000">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,1),rgba(2,6,23,1))]" />
        {backgroundOrbs.map((orb, i) => (
          <FloatingOrb key={i} {...orb} />
        ))}
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12 md:py-24 space-y-32">
        {/* Hero Section */}
        <section className="text-center space-y-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                The Future of Digital Socializing
              </span>
            </motion.div>
            
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-tight">
              <span className="bg-gradient-to-b from-white via-white to-white/20 bg-clip-text text-transparent">
                Decode the
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500 bg-clip-text text-transparent animate-gradient-x">
                Unspoken.
              </span>
            </h1>
            
            <p className="mt-8 text-xl text-slate-400 max-w-xl mx-auto leading-relaxed font-light">
              Stop the mental gymnastics. Our advanced vibe-check engine reveals the truth behind every text.
            </p>
            
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button 
                onClick={scrollToInput}
                size="lg" 
                className="group relative rounded-full px-10 py-8 text-xl bg-white text-slate-950 hover:bg-white/90 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:-translate-y-1"
              >
                <span className="relative z-10 flex items-center gap-2 font-bold">
                  Start Translating
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <ShieldCheck className="w-5 h-5 text-cyan-500" />
                <span>100% Privacy Guaranteed</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Example Card with 3D Tilt */}
        <section className="space-y-12">
          <div className="text-center">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-cyan-500/50">Experience the Depth</h2>
          </div>
          
          <TiltCard className="max-w-2xl mx-auto">
            <Card className="border-white/10 bg-slate-900/40 backdrop-blur-2xl shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="bg-white/5 border-b border-white/10 p-4 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Neural Analysis Interface</span>
              </div>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-6">
                  <div className="flex flex-col gap-4">
                    <div className="self-start bg-cyan-500/10 border border-cyan-500/20 rounded-2xl rounded-tl-none px-6 py-3 text-lg text-cyan-50 font-light">
                      "k."
                    </div>
                    <div className="space-y-4 pt-6 border-t border-white/5">
                      <div className="flex items-center gap-2 text-xs font-black text-purple-400 uppercase tracking-widest">
                        <Zap className="w-4 h-4 animate-pulse" /> Threat Level: Critical
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 hover:border-white/20 transition-colors">
                          <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Hidden Subtext</div>
                          <div className="text-sm font-medium text-slate-200">Extreme passive-aggression detected. Prepare for impact.</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 hover:border-white/20 transition-colors">
                          <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Vibe Index</div>
                          <div className="text-sm font-medium text-purple-300 italic">"The Silence Before the Storm"</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TiltCard>
        </section>

        {/* Main App Section */}
        <section id="input-section" className="space-y-12 relative">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-px h-24 bg-gradient-to-b from-transparent to-cyan-500/50" />
          
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-hover:duration-200" />
              <Textarea 
                placeholder="Paste the cryptic message here..."
                className="relative min-h-[220px] text-xl p-8 rounded-[2rem] border-white/10 focus-visible:ring-cyan-500/50 shadow-2xl transition-all bg-slate-900/80 backdrop-blur-xl text-white placeholder:text-slate-600"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="absolute bottom-6 right-8 text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">
                {message.length} units
              </div>
            </div>
            
            <Button 
              onClick={handleTranslate}
              disabled={isAnalyzing || !message.trim()}
              className="group relative w-full py-10 rounded-[2rem] text-2xl font-black bg-gradient-to-r from-cyan-600 via-purple-600 to-fuchsia-600 hover:from-cyan-500 hover:via-purple-500 hover:to-fuchsia-500 transition-all duration-500 shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:shadow-[0_0_50px_rgba(168,85,247,0.4)] disabled:opacity-50 overflow-hidden"
            >
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_infinite]" />
              <span className="relative z-10 flex items-center justify-center gap-3">
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-8 w-8 animate-spin" />
                    Crunching Reality...
                  </>
                ) : (
                  <>
                    <Brain className="h-8 w-8 group-hover:scale-110 transition-transform" />
                    Initiate Translation
                  </>
                )}
              </span>
            </Button>
          </motion.div>

          <AnimatePresence>
            {results && (
              <motion.div 
                ref={resultsRef}
                initial="hidden"
                animate="show"
                className="space-y-12 pt-24 scroll-mt-24"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.15 }
                  }
                }}
              >
                <div className="flex items-center gap-6">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                  <span className="text-xs font-black text-cyan-500 uppercase tracking-[0.5em]">Analysis Complete</span>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <motion.div variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                    <Card className="h-full border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all duration-500 group">
                      <CardHeader className="flex flex-row items-center gap-4 pb-4">
                        <div className="p-3 bg-cyan-500/20 rounded-2xl group-hover:scale-110 transition-transform">
                          <Lightbulb className="w-6 h-6 text-cyan-400" />
                        </div>
                        <CardTitle className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                          The Core Truth
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-slate-300 text-lg leading-relaxed font-light">{results.meaning}</p>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                    <Card className="h-full border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all duration-500 group">
                      <CardHeader className="flex flex-row items-center gap-4 pb-4">
                        <div className="p-3 bg-purple-500/20 rounded-2xl group-hover:scale-110 transition-transform">
                          <Smile className="w-6 h-6 text-purple-400" />
                        </div>
                        <CardTitle className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                          Vibe Signature
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <Badge variant={results.toneBadge} className="text-md px-6 py-2 rounded-full border-white/10 bg-white/5 text-white">
                          {results.tone}
                        </Badge>
                        <div className="p-4 rounded-2xl bg-black/20 border border-white/5 text-xs text-slate-500 leading-relaxed">
                          Pattern recognition suggests a high probability of {results.tone.toLowerCase()} intent.
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                    <Card className="h-full border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all duration-500 group">
                      <CardHeader className="flex flex-row items-center gap-4 pb-4">
                        <div className="p-3 bg-fuchsia-500/20 rounded-2xl group-hover:scale-110 transition-transform">
                          <Heart className="w-6 h-6 text-pink-400" />
                        </div>
                        <CardTitle className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                          Interest Pulse
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-8">
                        <div className="space-y-4">
                          <div className="flex justify-between items-end">
                            <span className={cn(
                              "text-2xl font-black italic tracking-tighter",
                              results.interest > 70 ? "text-cyan-400" : 
                              results.interest > 40 ? "text-purple-400" : "text-pink-500"
                            )}>
                              {results.interest > 70 ? "PEAK" : results.interest > 40 ? "STABLE" : "LOW"}
                            </span>
                            <span className="text-4xl font-black text-white">{results.interest}%</span>
                          </div>
                          <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-1">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${results.interest}%` }}
                              transition={{ duration: 1.5, ease: "circOut" }}
                              className={cn(
                                "h-full rounded-full shadow-[0_0_20px_rgba(255,255,255,0.3)]",
                                results.interest > 70 ? "bg-gradient-to-r from-cyan-500 to-blue-500" : 
                                results.interest > 40 ? "bg-gradient-to-r from-purple-500 to-pink-500" : 
                                "bg-gradient-to-r from-pink-500 to-red-500"
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                    <Card className="h-full border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all duration-500 group">
                      <CardHeader className="flex flex-row items-center gap-4 pb-4">
                        <div className="p-3 bg-amber-500/20 rounded-2xl group-hover:scale-110 transition-transform">
                          <Zap className="w-6 h-6 text-amber-400" />
                        </div>
                        <CardTitle className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                          Overthinking Meter
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col items-center justify-center text-center space-y-6 pt-4">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                          <div className="absolute inset-0 rounded-full bg-white/5 blur-xl group-hover:bg-white/10 transition-colors" />
                          <svg className="w-full h-full -rotate-90 relative z-10">
                            <circle
                              cx="64"
                              cy="64"
                              r="56"
                              fill="transparent"
                              stroke="rgba(255,255,255,0.05)"
                              strokeWidth="12"
                            />
                            <motion.circle
                              cx="64"
                              cy="64"
                              r="56"
                              fill="transparent"
                              stroke="currentColor"
                              strokeWidth="12"
                              strokeDasharray="351.8"
                              strokeLinecap="round"
                              initial={{ strokeDashoffset: 351.8 }}
                              animate={{ strokeDashoffset: 351.8 - (351.8 * results.overthinking) / 100 }}
                              transition={{ duration: 2, ease: "backOut" }}
                              className={cn(
                                "filter drop-shadow-[0_0_8px_currentColor]",
                                results.overthinking > 70 ? "text-red-500" : 
                                results.overthinking > 40 ? "text-amber-500" : "text-cyan-500"
                              )}
                            />
                          </svg>
                          <span className="absolute text-3xl font-black text-white z-20">{results.overthinking}%</span>
                        </div>
                        <p className="text-sm font-medium text-slate-400 italic">
                          {results.overthinking > 70 ? "Warning: Cognitive loop detected." : 
                           results.overthinking > 40 ? "Moderate mental friction present." : 
                           "System status: Calm and rational."}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                <motion.div variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                  <Card className="border-white/10 bg-slate-900/60 backdrop-blur-3xl overflow-hidden shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-white/5 p-8">
                      <CardTitle className="text-2xl flex items-center gap-3 font-black tracking-tight">
                        <MessageCircle className="w-8 h-8 text-cyan-400" />
                        Recommended Counter-Moves
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y divide-white/5">
                        {results.replies.map((reply, idx) => (
                          <div key={idx} className="p-8 flex items-start justify-between gap-6 hover:bg-white/5 transition-all group relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/0 to-cyan-500/0 group-hover:via-cyan-500/5 transition-all duration-700" />
                            <div className="space-y-3 relative z-10">
                              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500 group-hover:text-cyan-400 transition-colors">
                                {reply.type} PROTOCOL
                              </span>
                              <p className="text-white text-xl font-light leading-relaxed">"{reply.text}"</p>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="shrink-0 h-14 w-14 rounded-2xl border border-white/5 hover:bg-cyan-500 hover:text-white transition-all duration-300 relative z-10"
                              onClick={() => copyToClipboard(reply.text, idx)}
                            >
                              {copiedIndex === idx ? (
                                <Check className="w-6 h-6" />
                              ) : (
                                <Copy className="w-6 h-6" />
                              )}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
                
                <div className="text-center pt-16">
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      setMessage("")
                      setResults(null)
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }}
                    className="text-slate-500 hover:text-white transition-colors uppercase tracking-[0.4em] text-[10px] font-black"
                  >
                    Reset System State
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-24 border-t border-white/5 text-center space-y-8 relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-cyan-500/10 blur-[120px] rounded-full -z-10" />
        <div className="flex items-center justify-center gap-4 text-white font-black tracking-tighter text-2xl">
          <Brain className="w-8 h-8 text-cyan-400" />
          <span className="bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent">
            Overthinking Translator
          </span>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-[0.2em]">
            Built with extreme precision for the socially anxious.
          </p>
          <p className="text-[10px] text-slate-700 font-bold">
            © 2026 NEURAL VIBE CORP. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>

      {/* Custom Styles for Shimmer and Gradient Animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes gradient-x {
          0%, 100% { background-size: 200% 200%; background-position: left center; }
          50% { background-size: 200% 200%; background-position: right center; }
        }
        .animate-gradient-x {
          animation: gradient-x 15s ease infinite;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
      `}} />
    </div>
  )
}
