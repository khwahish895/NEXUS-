import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Layout, Zap, MousePointer2 } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30">
      <nav className="flex justify-between items-center px-8 py-6 border-b border-slate-900 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="text-2xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">LUMINA</div>
        <button 
          onClick={handleLogin}
          className="px-6 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 transition-all font-bold text-sm"
        >
          Get Started
        </button>
      </nav>

      <main className="pt-20 pb-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-indigo-400 text-sm font-medium mb-8"
          >
            <Sparkles size={16} /> Now with Gemini 2.0
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black mb-6 tracking-tight leading-[1.1]"
          >
            Build your next <span className="text-slate-500 italic block">dream site</span> with AI.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Describe your vision, and Lumina generates a professional React-based website in seconds. No code required.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button 
              onClick={handleLogin}
              className="px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 transition-all font-black text-lg flex items-center justify-center gap-3 group shadow-2xl shadow-indigo-500/20"
            >
              Start Building <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-all font-bold text-lg">
              View Showcase
            </button>
          </motion.div>
        </div>

        <div className="mt-24 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Layout, title: "AI Generation", desc: "Just tell us what you want and watch the magic happen." },
            { icon: Zap, title: "Instant Edit", desc: "Modify text, colors, and layouts with a simple click-and-edit UI." },
            { icon: MousePointer2, title: "One-Click Deploy", desc: "Launch your site to the world instantly with built-in hosting." }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-6 font-bold">
                <feature.icon size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
