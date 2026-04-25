import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SectionRenderer } from '../components/WebsiteComponents';

export default function PreviewPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!projectId) return;
      const projSnap = await getDoc(doc(db, "projects", projectId));
      if (!projSnap.exists()) return;
      setProject(projSnap.data());

      const pagesSnap = await getDocs(collection(db, `projects/${projectId}/pages`));
      setPages(pagesSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    load();
  }, [projectId]);

  if (loading) return null;

  const homePage = pages.find(p => p.slug === '/') || pages[0];

  return (
    <div style={{ backgroundColor: project.theme.mode === 'dark' ? '#0f172a' : '#fff', minHeight: '100vh' }}>
      {homePage?.sections?.map((section: any, i: number) => (
        <SectionRenderer key={section.id || i} section={section} config={project.theme} />
      ))}
    </div>
  );
}
