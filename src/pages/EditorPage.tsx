import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, Layout, Palette, Code, Check, 
  Settings, Monitor, Tablet, Smartphone, Search, 
  Plus, Eye, Save, Globe, MoreHorizontal, MousePointer2,
  Layers, Type, Image as ImageIcon, Box, Zap, Edit, Trash2
} from 'lucide-react';
import { doc, getDoc, collection, getDocs, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useEditorStore } from '../store/useEditorStore';
import { SectionRenderer, IconMap } from '../components/WebsiteComponents';
import { cn } from '../lib/utils';

export default function EditorPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { currentProject, setProject, activePageId, setActivePage, updateSection } = useEditorStore();
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<'pages' | 'layers' | 'theme'>('pages');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);

  useEffect(() => {
    const loadProject = async () => {
      if (!projectId) return;
      const projSnap = await getDoc(doc(db, "projects", projectId));
      if (!projSnap.exists()) return;

      const pagesSnap = await getDocs(collection(db, `projects/${projectId}/pages`));
      const pages = pagesSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));

      setProject({
        id: projSnap.id,
        ...projSnap.data(),
        pages
      } as any);
      setLoading(false);
    };
    loadProject();
  }, [projectId]);

  const handleSave = async () => {
    if (!currentProject || !projectId) return;
    try {
      // Fast batch save (just updating pages for now in this demo)
      const batch = writeBatch(db);
      for (const page of currentProject.pages) {
        const pageRef = doc(db, `projects/${projectId}/pages`, page.id);
        batch.update(pageRef, { sections: page.sections });
      }
      await batch.commit();
      alert("Project saved successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !currentProject) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-900 gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium">Entering the builder...</p>
      </div>
    );
  }

  const activePage = currentProject.pages.find(p => p.id === activePageId);

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white overflow-hidden font-sans">
      {/* Top Bar */}
      <header className="h-16 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="h-6 w-px bg-slate-800 mx-2" />
          <div className="flex items-center gap-2">
            <Layout size={18} className="text-indigo-400" />
            <span className="font-bold text-sm tracking-tight">{currentProject.name}</span>
          </div>
          <div className="px-2 py-1 bg-slate-800 rounded text-[10px] font-black uppercase tracking-widest text-slate-500">
            Auto-Saving
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/50 p-1 rounded-xl border border-slate-800">
          {(['desktop', 'tablet', 'mobile'] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setPreviewMode(mode)}
              className={cn(
                "p-2 rounded-lg transition-all",
                previewMode === mode ? "bg-slate-800 text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {mode === 'desktop' && <Monitor size={16} />}
              {mode === 'tablet' && <Tablet size={16} />}
              {mode === 'mobile' && <Smartphone size={16} />}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.open(`/preview/${projectId}`, '_blank')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all"
          >
            <Eye size={16} /> Preview
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 text-sm font-black bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
          >
            <Save size={16} /> Save Changes
          </button>
          <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all text-indigo-400">
            <Globe size={18} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col">
          <div className="flex p-2 gap-1 bg-slate-950/50 m-4 rounded-xl border border-slate-800">
            {(['pages', 'layers', 'theme'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === tab ? "bg-slate-800 text-indigo-400" : "text-slate-500 hover:text-slate-400"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-10 custom-scrollbar">
            {activeTab === 'pages' && (
              <div className="space-y-2">
                {currentProject.pages.map(page => (
                  <button
                    key={page.id}
                    onClick={() => setActivePage(page.id)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl transition-all group",
                      activePageId === page.id ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-300" : "hover:bg-slate-800 text-slate-400"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Layout size={16} />
                      <span className="text-sm font-semibold">{page.name}</span>
                    </div>
                    {activePageId === page.id && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                  </button>
                ))}
                <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-all text-sm font-bold mt-4">
                  <Plus size={16} /> Add Page
                </button>
              </div>
            )}

            {activeTab === 'layers' && activePage && (
              <div className="space-y-1">
                {activePage.sections.map((section, idx) => (
                  <div 
                    key={section.id} 
                    onClick={() => setEditingSectionId(section.id)}
                    className={cn(
                      "p-3 rounded-xl flex items-center justify-between group cursor-pointer transition-all",
                      editingSectionId === section.id ? "bg-slate-800 text-indigo-400 ring-1 ring-slate-700" : "hover:bg-slate-800 text-slate-500"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-slate-600">
                        {section.type === 'hero' && <Zap size={14} />}
                        {section.type === 'features' && <Box size={14} />}
                        {section.type === 'footer' && <div className="text-[10px] font-black">FT</div>}
                        {section.type === 'navbar' && <div className="text-[10px] font-black">NB</div>}
                      </div>
                      <span className="text-xs font-bold capitalize">{section.type}</span>
                    </div>
                    <MoreHorizontal size={14} className="opacity-0 group-hover:opacity-100" />
                  </div>
                ))}
              </div>
            )}
            
            {activeTab === 'theme' && (
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Brand Color</label>
                  <div className="flex gap-2">
                    {['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'].map(color => (
                      <button 
                        key={color}
                        className={cn(
                          "w-8 h-8 rounded-full ring-offset-2 ring-offset-slate-900 ring-2",
                          currentProject.theme.primaryColor === color ? "ring-indigo-500" : "ring-transparent"
                        )}
                        style={{ backgroundColor: color }}
                        onClick={() => {
                          const p = { ...currentProject };
                          p.theme.primaryColor = color;
                          setProject(p);
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Theme Mode</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['light', 'dark'].map(m => (
                      <button
                        key={m}
                        className={cn(
                          "py-2 rounded-xl text-xs font-bold border transition-all capitalize",
                          currentProject.theme.mode === m ? "bg-white text-slate-900 border-white" : "border-slate-800 text-slate-500 hover:border-slate-700"
                        )}
                        onClick={() => {
                          const p = { ...currentProject };
                          p.theme.mode = m as any;
                          setProject(p);
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Canvas Area */}
        <main className="flex-1 bg-slate-950 p-8 flex justify-center overflow-auto items-start custom-scrollbar pattern-dots">
          <motion.div
            layout
            animate={{ 
              width: previewMode === 'desktop' ? '100%' : previewMode === 'tablet' ? '768px' : '390px',
              minHeight: previewMode === 'desktop' ? '100%' : '844px'
            }}
            className={cn(
              "bg-white shadow-2xl overflow-hidden rounded-2xl relative transition-all",
              currentProject.theme.mode === 'dark' ? "bg-slate-900 text-white" : "bg-white text-slate-900"
            )}
          >
            {activePage?.sections.map((section, idx) => (
              <div 
                key={section.id} 
                className={cn(
                  "relative group/section",
                  editingSectionId === section.id && "ring-2 ring-indigo-500 ring-inset"
                )}
                onClick={() => setEditingSectionId(section.id)}
              >
                <SectionRenderer section={section} config={currentProject.theme} />
                
                {/* Section Controls */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button className="p-2 bg-indigo-600 rounded-lg text-white shadow-xl hover:scale-110 active:scale-95 transition-all">
                    <Edit size={14} />
                  </button>
                  <button className="p-2 bg-slate-900 rounded-lg text-red-400 shadow-xl hover:scale-110 active:scale-95 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        </main>

        {/* Property Panel */}
        <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col p-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
            <Settings size={14} /> Properties
          </h2>

          {!editingSectionId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
              <MousePointer2 size={32} className="mb-4" />
              <p className="text-xs font-bold leading-relaxed px-10">Select a section on the canvas to edit its content</p>
            </div>
          ) : (
            <div className="flex-1 space-y-6 overflow-y-auto custom-scrollbar">
              {(() => {
                const section = activePage?.sections.find(s => s.id === editingSectionId);
                if (!section) return null;
                
                return (
                  <div className="space-y-6">
                    {Object.entries(section.content).map(([key, val]) => (
                      <div key={key}>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2 capitalize">{key}</label>
                        {typeof val === 'string' ? (
                          <input 
                            type="text" 
                            value={val}
                            onChange={(e) => updateSection(activePageId!, editingSectionId, { [key]: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                          />
                        ) : Array.isArray(val) ? (
                          <div className="space-y-3">
                             {val.map((item, i) => (
                               <div key={i} className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                                  <textarea 
                                    value={item.title || item.text || ""}
                                    onChange={(e) => {
                                      const newItems = [...val];
                                      newItems[i] = { ...newItems[i], title: e.target.value };
                                      updateSection(activePageId!, editingSectionId, { [key]: newItems });
                                    }}
                                    className="w-full bg-transparent border-none outline-none text-xs text-white"
                                  />
                               </div>
                             ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
