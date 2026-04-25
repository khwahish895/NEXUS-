import React from 'react';
import { motion } from 'motion/react';
import { Check, Zap, Shield, Star, Layout, Palette, Code, Rocket, Edit, Trash2, Plus, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

export const IconMap: Record<string, any> = {
  Check, Zap, Shield, Star, Layout, Palette, Code, Rocket, Edit, Trash2, Plus, ArrowRight
};

export const Navbar = ({ content, config }: any) => (
  <nav className={cn(
    "fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b",
    config?.mode === 'dark' ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white/80 border-slate-200 text-slate-900",
    "backdrop-blur-md"
  )}>
    <div className="font-bold text-xl flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
        <Layout size={18} />
      </div>
      {content?.logoText || "Lumina"}
    </div>
    <div className="flex gap-6 items-center">
      {content?.links?.map((link: any, i: number) => (
        <a key={i} href={link.url} className="text-sm font-medium hover:text-indigo-500 transition-colors">
          {link.label}
        </a>
      ))}
      <button className="px-4 py-2 bg-indigo-600 text-white rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all">
        {content?.cta || "Get Started"}
      </button>
    </div>
  </nav>
);

export const Hero = ({ content, config }: any) => (
  <section className={cn(
    "pt-32 pb-20 px-6 flex flex-col items-center text-center",
    config?.mode === 'dark' ? "text-white" : "text-slate-900"
  )} style={{ fontFamily: config?.fontFamily }}>
    <motion.h1 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-5xl md:text-7xl font-extrabold max-w-4xl leading-tight"
    >
      {content?.title}
    </motion.h1>
    <motion.p 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="mt-6 text-xl text-slate-500 max-w-2xl"
    >
      {content?.subtitle}
    </motion.p>
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mt-10 flex gap-4"
    >
      <button className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
        {content?.cta || "Get Started"}
      </button>
      <button className="px-8 py-3 border border-slate-300 rounded-full font-bold hover:bg-slate-50 transition-all">
        Learn More
      </button>
    </motion.div>
  </section>
);

export const Features = ({ content, config }: any) => (
  <section className="py-20 px-6 max-w-7xl mx-auto">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {content?.items?.map((item: any, i: number) => {
        const Icon = IconMap[item.icon] || Zap;
        return (
          <motion.div 
            key={i}
            whileHover={{ y: -5 }}
            className={cn(
              "p-8 rounded-3xl border",
              config?.mode === 'dark' ? "bg-slate-800/50 border-slate-700 text-white" : "bg-white border-slate-100 shadow-sm text-slate-900"
            )}
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 mb-6">
              <Icon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">{item.title}</h3>
            <p className="text-slate-500 leading-relaxed text-sm">{item.description}</p>
          </motion.div>
        );
      })}
    </div>
  </section>
);

export const Pricing = ({ content, config }: any) => (
  <section className="py-20 px-6 max-w-7xl mx-auto text-center">
    <h2 className="text-3xl font-bold mb-12">Simple Pricing</h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {content?.plans?.map((plan: any, i: number) => (
        <div 
          key={i}
          className={cn(
            "p-8 rounded-3xl border flex flex-col",
            plan.popular ? "border-indigo-600 ring-2 ring-indigo-500/20 scale-105" : "border-slate-100",
            config?.mode === 'dark' ? (plan.popular ? "bg-slate-800" : "bg-slate-900/50 border-slate-700") : "bg-white"
          )}
        >
          <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
          <div className="text-4xl font-black mb-6">{plan.price}<span className="text-sm font-normal text-slate-400">/mo</span></div>
          <ul className="text-left space-y-4 mb-8 flex-1">
            {plan.features?.map((f: string, j: number) => (
              <li key={j} className="text-sm text-slate-500 flex items-center gap-2">
                <Check size={16} className="text-indigo-500" /> {f}
              </li>
            ))}
          </ul>
          <button className={cn(
            "w-full py-3 rounded-xl font-bold transition-all",
            plan.popular ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-900 hover:bg-slate-200"
          )}>
            Choose {plan.name}
          </button>
        </div>
      ))}
    </div>
  </section>
);

export const Footer = ({ content, config }: any) => (
  <footer className={cn(
    "py-12 border-t px-6",
    config?.mode === 'dark' ? "bg-slate-950 border-slate-800 text-slate-400" : "bg-white border-slate-100 text-slate-500"
  )}>
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
      <div className="font-bold text-xl text-indigo-600">Lumina</div>
      <div className="flex gap-8 text-sm">
        {content?.links?.map((link: any, i: number) => (
          <a key={i} href={link.url} className="hover:text-indigo-500 transition-colors">
            {link.label}
          </a>
        ))}
      </div>
      <div className="text-xs">
        © 2026 Lumina AI. All rights reserved.
      </div>
    </div>
  </footer>
);

export const SectionRenderer: React.FC<{ section: any; config: any }> = ({ section, config }) => {
  switch (section.type) {
    case 'hero': return <Hero content={section.content} config={config} />;
    case 'features': return <Features content={section.content} config={config} />;
    case 'pricing': return <Pricing content={section.content} config={config} />;
    case 'footer': return <Footer content={section.content} config={config} />;
    case 'navbar': return <Navbar content={section.content} config={config} />;
    default: return null;
  }
};
