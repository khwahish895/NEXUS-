import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Layout, Trash2, ArrowRight, Sparkles, Loader2, Search } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { useEditorStore } from '../store/useEditorStore';

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [genLoading, setGenLoading] = useState(false);
  const navigate = useNavigate();
  const setProject = useEditorStore(state => state.setProject);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    if (!auth.currentUser) return;
    const q = query(collection(db, "projects"), where("userId", "==", auth.currentUser.uid));
    const snap = await getDocs(q);
    setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this project?")) {
      await deleteDoc(doc(db, "projects", id));
      setProjects(projects.filter(p => p.id !== id));
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || !auth.currentUser) return;
    setGenLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      
      // Save to Firebase
      const projectRef = await addDoc(collection(db, "projects"), {
        userId: auth.currentUser.uid,
        name: data.name,
        description: prompt,
        theme: data.theme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Add pages
      for (const page of data.pages) {
        await addDoc(collection(db, `projects/${projectRef.id}/pages`), {
          name: page.name,
          slug: page.slug,
          sections: page.sections.map((s: any) => ({ ...s, id: Math.random().toString(36).substr(2, 9) }))
        });
      }

      navigate(`/editor/${projectRef.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate. Try again.");
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="px-8 py-5 bg-white border-b border-slate-200 flex justify-between items-center">
        <div className="text-xl font-black text-indigo-600">Lumina Dashboard</div>
        <div className="flex gap-4 items-center">
          <div className="text-sm font-medium text-slate-500">{auth.currentUser?.email}</div>
          <button onClick={() => auth.signOut()} className="text-sm text-red-500 font-medium">Logout</button>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Your Projects</h1>
            <p className="text-slate-500">Manage and build your AI generated websites.</p>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all"
          >
            <Plus size={20} /> Create New Site
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-200 rounded-3xl" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4 font-bold">
              <Layout size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No projects yet</h3>
            <p className="text-slate-500 mb-8">Start by generating your first website.</p>
            <button 
              onClick={() => setIsCreating(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold"
            >
              Start Generating
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map(project => (
              <motion.div 
                key={project.id}
                layoutId={project.id}
                onClick={() => navigate(`/editor/${project.id}`)}
                className="group relative bg-white p-6 rounded-3xl border border-slate-200 hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                    <Layout size={24} />
                  </div>
                  <button 
                    onClick={(e) => handleDelete(project.id, e)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{project.name}</h3>
                <p className="text-sm text-slate-500 line-clamp-2">{project.description}</p>
                <div className="mt-6 flex items-center gap-2 text-indigo-600 font-bold text-sm">
                  Open Editor <ArrowRight size={16} />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <AnimatePresence>
        {isCreating && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md bg-slate-950/20">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white">
                      <Sparkles size={20} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">AI Site Generator</h2>
                  </div>
                  <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600 p-2">
                    <Plus className="rotate-45" />
                  </button>
                </div>

                <p className="text-slate-500 mb-6 font-medium leading-relaxed">
                  Describe what you want to build. Our AI will handle the layout, content, and styling.
                </p>

                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A modern SaaS website for a fitness app with dark mode and pricing plans..."
                  className="w-full h-40 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none text-slate-900 font-medium transition-all"
                />

                <div className="mt-8 flex gap-4">
                  <button 
                    onClick={handleGenerate}
                    disabled={genLoading || !prompt.trim()}
                    className="flex-1 bg-indigo-600 text-white rounded-2xl py-4 font-black flex items-center justify-center gap-3 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
                  >
                    {genLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                    {genLoading ? "Generating Site..." : "Generate Website"}
                  </button>
                </div>
              </div>
              
              <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full bg-slate-300 border-2 border-slate-50" />)}
                </div>
                Trusted by 4,000+ creators
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
