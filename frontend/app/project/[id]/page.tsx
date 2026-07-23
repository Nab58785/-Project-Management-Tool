'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronLeft, 
  Users, 
  Sparkles, 
  Calendar, 
  MessageSquare, 
  Paperclip, 
  CheckSquare, 
  Clock, 
  X, 
  Kanban, 
  List, 
  BarChart2,
  AlertCircle
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  tag: string;
  subtasks: { completed: number; total: number };
  dueDate: string;
  assignees: { name: string; avatar: string; color: string }[];
  commentsCount: number;
}

interface Column {
  id: string;
  title: string;
  color: string;
  accent: string;
  taskIds: string[];
}

const initialTasks: Record<string, Task> = {
  'task-1': {
    id: 'task-1',
    title: 'Design PostgreSQL & SQLAlchemy Schema',
    description: 'Create relational tables for Users, Projects, Boards, and Tasks with Alembic migrations.',
    priority: 'High',
    tag: 'Database',
    subtasks: { completed: 4, total: 5 },
    dueDate: 'Jul 25',
    assignees: [
      { name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' }
    ],
    commentsCount: 3
  },
  'task-2': {
    id: 'task-2',
    title: 'Configure Next.js 14 & Tailwind Glassmorphism',
    description: 'Setup App Router, CSS custom design tokens, dark theme radial gradients.',
    priority: 'Medium',
    tag: 'Frontend',
    subtasks: { completed: 3, total: 3 },
    dueDate: 'Jul 24',
    assignees: [
      { name: 'Sarah Chen', avatar: 'SC', color: 'from-cyan-500 to-blue-600' },
      { name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' }
    ],
    commentsCount: 5
  },
  'task-3': {
    id: 'task-3',
    title: 'Implement Real-Time Drag and Drop Board',
    description: 'Integrate @hello-pangea/dnd with WebSocket broadcast events.',
    priority: 'Urgent',
    tag: 'Feature',
    subtasks: { completed: 2, total: 4 },
    dueDate: 'Jul 23',
    assignees: [
      { name: 'Michael Scott', avatar: 'MS', color: 'from-emerald-500 to-teal-600' }
    ],
    commentsCount: 7
  },
  'task-4': {
    id: 'task-4',
    title: 'OAuth2 JWT Auth & Security Middleware',
    description: 'FastAPI auth module with bcrypt password hashing and token refresh endpoints.',
    priority: 'High',
    tag: 'Backend',
    subtasks: { completed: 1, total: 3 },
    dueDate: 'Jul 28',
    assignees: [
      { name: 'Sarah Chen', avatar: 'SC', color: 'from-cyan-500 to-blue-600' }
    ],
    commentsCount: 2
  }
};

const initialColumns: Record<string, Column> = {
  'todo': {
    id: 'todo',
    title: 'To Do',
    color: 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10',
    accent: 'from-indigo-500 to-blue-500',
    taskIds: ['task-1', 'task-4']
  },
  'doing': {
    id: 'doing',
    title: 'In Progress',
    color: 'border-violet-500/40 text-violet-400 bg-violet-500/10',
    accent: 'from-violet-500 to-purple-500',
    taskIds: ['task-3']
  },
  'review': {
    id: 'review',
    title: 'In Review',
    color: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
    accent: 'from-amber-500 to-orange-500',
    taskIds: []
  },
  'done': {
    id: 'done',
    title: 'Done',
    color: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
    accent: 'from-emerald-500 to-teal-500',
    taskIds: ['task-2']
  }
};

export default function ProjectBoard({ params }: { params: { id: string } }) {
  const [columns, setColumns] = useState(initialColumns);
  const [tasks, setTasks] = useState(initialTasks);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  
  // Modal state for adding task
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskColumn, setNewTaskColumn] = useState('todo');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'Urgent' | 'High' | 'Medium' | 'Low'>('High');
  const [newTaskTag, setNewTaskTag] = useState('Frontend');

  const columnOrder = ['todo', 'doing', 'review', 'done'];

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const startCol = columns[source.droppableId];
    const finishCol = columns[destination.droppableId];

    if (startCol === finishCol) {
      const newTaskIds = Array.from(startCol.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      setColumns((prev) => ({
        ...prev,
        [startCol.id]: { ...startCol, taskIds: newTaskIds }
      }));
      return;
    }

    // Moving across columns
    const startTaskIds = Array.from(startCol.taskIds);
    startTaskIds.splice(source.index, 1);
    const newStart = { ...startCol, taskIds: startTaskIds };

    const finishTaskIds = Array.from(finishCol.taskIds);
    finishTaskIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finishCol, taskIds: finishTaskIds };

    setColumns((prev) => ({
      ...prev,
      [newStart.id]: newStart,
      [newFinish.id]: newFinish
    }));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newId,
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      tag: newTaskTag,
      subtasks: { completed: 0, total: 3 },
      dueDate: 'Jul 30',
      assignees: [{ name: 'Alex Drake', avatar: 'AD', color: 'from-violet-500 to-purple-600' }],
      commentsCount: 0
    };

    setTasks((prev) => ({ ...prev, [newId]: newTask }));
    setColumns((prev) => ({
      ...prev,
      [newTaskColumn]: {
        ...prev[newTaskColumn],
        taskIds: [...prev[newTaskColumn].taskIds, newId]
      }
    }));

    setNewTaskTitle('');
    setNewTaskDesc('');
    setIsModalOpen(false);
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'High': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Medium': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col h-[calc(100vh-70px)]">
      {/* Top Header & Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
            <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Projects</span>
            </Link>
            <span>/</span>
            <span className="text-slate-200 font-medium">Website Redesign & Migration</span>
          </div>
          
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Website Redesign Board
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Sync
            </span>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-3">
          {/* Live Collaborators */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center -space-x-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-[9px] font-semibold text-white border border-slate-900">
                AD
              </div>
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-[9px] font-semibold text-white border border-slate-900">
                SC
              </div>
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-[9px] font-semibold text-white border border-slate-900">
                MS
              </div>
            </div>
            <span className="text-[11px] font-medium text-slate-300">3 online</span>
          </div>

          <button
            onClick={() => { setNewTaskColumn('todo'); setIsModalOpen(true); }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-medium px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/20 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filter and View Switcher Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* View Mode Buttons */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-slate-800">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow-sm">
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs font-medium transition-colors">
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          {/* Priority Dropdown Filter */}
          <div className="relative">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-slate-900/80 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-800 text-xs text-slate-200 pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-500 transition-all"
          />
        </div>
      </div>

      {/* Drag and Drop Kanban Canvas */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 flex-1 min-h-0 overflow-x-auto pb-4">
          {columnOrder.map((colId) => {
            const column = columns[colId];
            const columnTasks = column.taskIds
              .map((id) => tasks[id])
              .filter(Boolean)
              .filter((task) => {
                const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                      (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
                const matchesPriority = selectedPriority === 'All' || task.priority === selectedPriority;
                return matchesSearch && matchesPriority;
              });

            return (
              <div
                key={column.id}
                className="glass-panel rounded-2xl border border-slate-800/80 flex flex-col max-h-full overflow-hidden"
              >
                {/* Column Header */}
                <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${column.accent}`} />
                    <h3 className="font-bold text-sm text-slate-200 tracking-tight">
                      {column.title}
                    </h3>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${column.color}`}>
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    onClick={() => { setNewTaskColumn(column.id); setIsModalOpen(true); }}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Droppable Task List */}
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-3 flex-1 overflow-y-auto space-y-3 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-indigo-500/5' : ''
                      }`}
                    >
                      {columnTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`glass-card rounded-xl p-4 border transition-all duration-200 group ${
                                snapshot.isDragging
                                  ? 'border-indigo-500 shadow-2xl shadow-indigo-500/20 rotate-2 scale-[1.02]'
                                  : 'border-slate-800/90 hover:border-indigo-500/40 hover:shadow-lg'
                              }`}
                            >
                              {/* Tag & Priority */}
                              <div className="flex items-center justify-between gap-2 mb-2.5">
                                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700/60">
                                  {task.tag}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getPriorityStyle(task.priority)}`}>
                                  {task.priority}
                                </span>
                              </div>

                              {/* Title & Description */}
                              <h4 className="text-xs font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors mb-1.5 leading-snug">
                                {task.title}
                              </h4>
                              {task.description && (
                                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                                  {task.description}
                                </p>
                              )}

                              {/* Subtasks Progress */}
                              {task.subtasks && (
                                <div className="mb-3">
                                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                                    <span className="flex items-center gap-1">
                                      <CheckSquare className="w-3 h-3 text-indigo-400" />
                                      <span>Subtasks</span>
                                    </span>
                                    <span>{task.subtasks.completed}/{task.subtasks.total}</span>
                                  </div>
                                  <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                                    <div
                                      className="bg-indigo-500 h-full rounded-full"
                                      style={{ width: `${(task.subtasks.completed / task.subtasks.total) * 100}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              {/* Card Footer: Metadata & Assignees */}
                              <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/60">
                                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                  <span className="flex items-center gap-1 hover:text-slate-200">
                                    <Clock className="w-3 h-3" />
                                    <span>{task.dueDate}</span>
                                  </span>
                                  <span className="flex items-center gap-1 hover:text-slate-200">
                                    <MessageSquare className="w-3 h-3" />
                                    <span>{task.commentsCount}</span>
                                  </span>
                                </div>

                                <div className="flex items-center -space-x-1.5">
                                  {task.assignees.map((assignee, i) => (
                                    <div
                                      key={i}
                                      title={assignee.name}
                                      className={`w-5 h-5 rounded-full bg-gradient-to-br ${assignee.color} flex items-center justify-center text-[8px] font-semibold text-white border border-slate-900`}
                                    >
                                      {assignee.avatar}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Modal: Add Task */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700/80 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Add New Card</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Write Integration Tests"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Column</label>
                  <select
                    value={newTaskColumn}
                    onChange={(e) => setNewTaskColumn(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="todo">To Do</option>
                    <option value="doing">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category Tag</label>
                <select
                  value={newTaskTag}
                  onChange={(e) => setNewTaskTag(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Database">Database</option>
                  <option value="Feature">Feature</option>
                  <option value="UI/UX">UI/UX</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Task details and acceptance criteria..."
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-600 hover:to-violet-700 shadow-md shadow-indigo-500/25"
                >
                  Add Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
