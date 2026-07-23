'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter, 
  FolderKanban, 
  CheckCircle2, 
  Clock, 
  Users, 
  TrendingUp, 
  ArrowUpRight,
  MoreVertical,
  X,
  Sparkles,
  Zap
} from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  members: { name: string; avatar: string; color: string }[];
  tasksCount: { total: number; completed: number };
  status: 'In Progress' | 'Review' | 'Completed';
  updatedAt: string;
}

const initialProjects: Project[] = [
  {
    id: '1',
    title: 'Website Redesign & Migration',
    description: 'Next.js 14, Tailwind CSS, & FastAPI collaborative marketing site migration.',
    category: 'Engineering',
    progress: 68,
    members: [
      { name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' },
      { name: 'Sarah Chen', avatar: 'SC', color: 'from-cyan-500 to-blue-600' },
      { name: 'Michael Scott', avatar: 'MS', color: 'from-emerald-500 to-teal-600' }
    ],
    tasksCount: { total: 18, completed: 12 },
    status: 'In Progress',
    updatedAt: '2 mins ago'
  },
  {
    id: '2',
    title: 'Mobile App API v2',
    description: 'FastAPI microservices & OAuth2 JWT authentication layer with Redis caching.',
    category: 'Backend API',
    progress: 45,
    members: [
      { name: 'Michael Scott', avatar: 'MS', color: 'from-emerald-500 to-teal-600' },
      { name: 'Emma Watson', avatar: 'EW', color: 'from-rose-500 to-pink-600' }
    ],
    tasksCount: { total: 24, completed: 11 },
    status: 'In Progress',
    updatedAt: '1 hour ago'
  },
  {
    id: '3',
    title: 'Design System & UI Components',
    description: 'Figma to React Tailwind CSS library with glassmorphism Dark Theme tokens.',
    category: 'Design System',
    progress: 92,
    members: [
      { name: 'Sarah Chen', avatar: 'SC', color: 'from-cyan-500 to-blue-600' },
      { name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' }
    ],
    tasksCount: { total: 14, completed: 13 },
    status: 'Review',
    updatedAt: 'Yesterday'
  }
];

export default function Home() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New project form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newProject: Project = {
      id: String(Date.now()),
      title: newTitle,
      description: newDesc || 'No description provided.',
      category: newCategory,
      progress: 0,
      members: [
        { name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' }
      ],
      tasksCount: { total: 0, completed: 0 },
      status: 'In Progress',
      updatedAt: 'Just now'
    };

    setProjects([newProject, ...projects]);
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Hero Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Workspace Overview</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Projects & Workflows
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time collaborative task management with Next.js & FastAPI backend.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-medium px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Project</span>
        </button>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Active Projects</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{projects.length}</p>
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs mt-2 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+2 added this week</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Tasks Tracked</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">56</p>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-2">
            <span>36 tasks completed</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Team Members</span>
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">8</p>
          <div className="flex items-center gap-1.5 text-indigo-400 text-xs mt-2 font-medium">
            <Zap className="w-3.5 h-3.5" />
            <span>3 active right now</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Overall Completion</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">68%</p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full w-[68%]" />
          </div>
        </div>
      </div>

      {/* Dashboard Graph Area */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Project Progress Overview</h2>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500"></span> Completed</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-slate-700"></span> Pending</div>
          </div>
        </div>
        <div className="h-56 flex items-end gap-6 relative pt-4">
          {/* Y Axis Guides */}
          <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-slate-500 pb-6 pointer-events-none">
            <div className="w-full border-b border-slate-800/50 flex items-center justify-between"><span className="-ml-6 relative top-2">100%</span></div>
            <div className="w-full border-b border-slate-800/50 flex items-center justify-between"><span className="-ml-6 relative top-2">75%</span></div>
            <div className="w-full border-b border-slate-800/50 flex items-center justify-between"><span className="-ml-6 relative top-2">50%</span></div>
            <div className="w-full border-b border-slate-800/50 flex items-center justify-between"><span className="-ml-6 relative top-2">25%</span></div>
            <div className="w-full border-b border-slate-800/50 flex items-center justify-between"><span className="-ml-6 relative top-2">0%</span></div>
          </div>
          
          {/* Bars */}
          <div className="relative z-10 w-full h-full flex items-end justify-around px-2 pb-6 pl-8">
            {projects.map((p, i) => (
              <div key={i} className="flex flex-col items-center gap-2 group w-12 sm:w-16">
                <div className="w-full h-40 bg-slate-800/50 rounded-t-md relative flex items-end justify-center overflow-visible transition-all hover:bg-slate-700/50 cursor-pointer">
                  <div 
                    className="w-full bg-gradient-to-t from-indigo-600 to-violet-400 rounded-t-md transition-all duration-700 relative group"
                    style={{ height: `${p.progress}%` }}
                  >
                     {/* Tooltip */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-700 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-20">
                      {p.progress}% Completed
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 truncate w-full text-center" title={p.title}>
                  {p.title.length > 12 ? p.title.substring(0,12) + '...' : p.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
          {['All', 'Engineering', 'Backend API', 'Design System'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Filter projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-800 text-xs text-slate-200 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="glass-card rounded-2xl p-6 border border-slate-800/80 flex flex-col justify-between hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 group"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md bg-slate-800/90 text-indigo-400 border border-slate-700/60">
                  {project.category}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  project.status === 'Review' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {project.status}
                </span>
              </div>

              <h2 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors mb-2">
                {project.title}
              </h2>
              <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 mb-4">
                {project.description}
              </p>
            </div>

            <div>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400 font-medium">Progress</span>
                  <span className="text-slate-200 font-semibold">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              {/* Members & Action footer */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                <div className="flex items-center -space-x-2">
                  {project.members.map((m, idx) => (
                    <div
                      key={idx}
                      title={m.name}
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${m.color} flex items-center justify-center text-[10px] font-semibold text-white border-2 border-slate-900 shadow-sm`}
                    >
                      {m.avatar}
                    </div>
                  ))}
                </div>

                <Link
                  href={`/project/${project.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 group/link"
                >
                  <span>View Board</span>
                  <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create Project */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">Create New Project</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Workflow Integration"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Backend API">Backend API</option>
                  <option value="Design System">Design System</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief summary of the goals and deliverables..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-600 hover:to-violet-700 shadow-md shadow-indigo-500/25 transition-all"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
