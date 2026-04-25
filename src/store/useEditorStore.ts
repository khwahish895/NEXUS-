import { create } from 'zustand';

export interface Section {
  id: string;
  type: 'hero' | 'features' | 'pricing' | 'testimonials' | 'footer' | 'navbar';
  content: any;
}

export interface Page {
  id: string;
  name: string;
  slug: string;
  sections: Section[];
}

export interface Project {
  id?: string;
  name: string;
  theme: {
    primaryColor: string;
    fontFamily: string;
    mode: 'dark' | 'light';
  };
  pages: Page[];
}

interface EditorState {
  currentProject: Project | null;
  activePageId: string | null;
  isGenerating: boolean;
  setProject: (project: Project) => void;
  setActivePage: (pageId: string) => void;
  setGenerating: (val: boolean) => void;
  updateSection: (pageId: string, sectionId: string, newContent: any) => void;
  addSection: (pageId: string, section: Section) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  currentProject: null,
  activePageId: null,
  isGenerating: false,
  setProject: (project) => set({ currentProject: project, activePageId: project.pages[0]?.id || null }),
  setActivePage: (pageId) => set({ activePageId: pageId }),
  setGenerating: (val) => set({ isGenerating: val }),
  updateSection: (pageId, sectionId, newContent) => set((state) => {
    if (!state.currentProject) return state;
    const project = { ...state.currentProject };
    const page = project.pages.find(p => p.id === pageId);
    if (page) {
      const section = page.sections.find(s => s.id === sectionId);
      if (section) section.content = { ...section.content, ...newContent };
    }
    return { currentProject: project };
  }),
  addSection: (pageId, section) => set((state) => {
    if (!state.currentProject) return state;
    const project = { ...state.currentProject };
    const page = project.pages.find(p => p.id === pageId);
    if (page) {
      page.sections.push(section);
    }
    return { currentProject: project };
  }),
}));
