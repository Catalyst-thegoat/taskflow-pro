const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3013;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory database
let projects = [];
let tasks = [];
let teamMembers = [];
let activities = [];

// Sample data
const sampleProjects = [
  {
    id: uuidv4(),
    name: 'Website Redesign',
    description: 'Complete overhaul of company website with modern UI',
    color: '#6366f1',
    status: 'active',
    progress: 65,
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  },
  {
    id: uuidv4(),
    name: 'Mobile App Development',
    description: 'iOS and Android app for customer engagement',
    color: '#10b981',
    status: 'active',
    progress: 40,
    startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  },
  {
    id: uuidv4(),
    name: 'API Integration',
    description: 'Third-party API integrations for payment and shipping',
    color: '#f59e0b',
    status: 'active',
    progress: 80,
    startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  }
];

const sampleTasks = [
  { id: uuidv4(), projectId: sampleProjects[0].id, title: 'Design homepage mockup', status: 'completed', priority: 'high', assignee: 'Alice', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[0].id, title: 'Implement responsive navigation', status: 'in-progress', priority: 'high', assignee: 'Bob', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[0].id, title: 'Create about page', status: 'todo', priority: 'medium', assignee: 'Charlie', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[1].id, title: 'Set up React Native project', status: 'completed', priority: 'high', assignee: 'Alice', dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[1].id, title: 'Build authentication flow', status: 'in-progress', priority: 'high', assignee: 'Bob', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[2].id, title: 'Integrate Stripe payments', status: 'completed', priority: 'critical', assignee: 'Alice', dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: uuidv4(), projectId: sampleProjects[2].id, title: 'Setup shipping API', status: 'in-progress', priority: 'high', assignee: 'Charlie', dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() }
];

const sampleMembers = [
  { id: uuidv4(), name: 'Alice Johnson', email: 'alice@company.com', role: 'Designer', avatar: '👩‍🎨', color: '#ec4899' },
  { id: uuidv4(), name: 'Bob Smith', email: 'bob@company.com', role: 'Developer', avatar: '👨‍💻', color: '#3b82f6' },
  { id: uuidv4(), name: 'Charlie Brown', email: 'charlie@company.com', role: 'Developer', avatar: '🧑‍💻', color: '#10b981' },
  { id: uuidv4(), name: 'Diana Ross', email: 'diana@company.com', role: 'Manager', avatar: '👩‍💼', color: '#f59e0b' }
];

// Initialize sample data
projects = sampleProjects;
tasks = sampleTasks;
teamMembers = sampleMembers;

// API Routes

// Get dashboard stats
app.get('/api/dashboard', (req, res) => {
  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter(p => p.status === 'active').length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    totalTasks: tasks.length,
    teamMembers: teamMembers.length,
    overdueTasks: tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) < new Date()).length,
    upcomingDeadlines: tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length
  };
  
  const recentActivity = activities.slice(-10).reverse();
  
  res.json({ success: true, data: { stats, recentActivity } });
});

// Projects
app.get('/api/projects', (req, res) => {
  res.json({ success: true, data: projects });
});

app.get('/api/projects/:id', (req, res) => {
  const project = projects.find(p => p.id === req.params.id);
  if (project) {
    const projectTasks = tasks.filter(t => t.projectId === req.params.id);
    res.json({ success: true, data: { ...project, tasks: projectTasks } });
  } else {
    res.status(404).json({ success: false, error: 'Project not found' });
  }
});

app.post('/api/projects', (req, res) => {
  const project = {
    id: uuidv4(),
    name: req.body.name,
    description: req.body.description || '',
    color: req.body.color || '#6366f1',
    status: 'active',
    progress: 0,
    startDate: req.body.startDate || new Date().toISOString(),
    dueDate: req.body.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  };
  projects.push(project);
  activities.push({ id: uuidv4(), type: 'project_created', message: `New project "${project.name}" created`, timestamp: new Date().toISOString() });
  res.json({ success: true, data: project });
});

app.put('/api/projects/:id', (req, res) => {
  const index = projects.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...req.body };
    res.json({ success: true, data: projects[index] });
  } else {
    res.status(404).json({ success: false, error: 'Project not found' });
  }
});

app.delete('/api/projects/:id', (req, res) => {
  const index = projects.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    projects.splice(index, 1);
    tasks = tasks.filter(t => t.projectId !== req.params.id);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'Project not found' });
  }
});

// Tasks
app.get('/api/tasks', (req, res) => {
  const { projectId, status, assignee } = req.query;
  let result = [...tasks];
  if (projectId) result = result.filter(t => t.projectId === projectId);
  if (status) result = result.filter(t => t.status === status);
  if (assignee) result = result.filter(t => t.assignee === assignee);
  res.json({ success: true, data: result });
});

app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (task) {
    res.json({ success: true, data: task });
  } else {
    res.status(404).json({ success: false, error: 'Task not found' });
  }
});

app.post('/api/tasks', (req, res) => {
  const task = {
    id: uuidv4(),
    projectId: req.body.projectId,
    title: req.body.title,
    description: req.body.description || '',
    status: req.body.status || 'todo',
    priority: req.body.priority || 'medium',
    assignee: req.body.assignee || null,
    dueDate: req.body.dueDate || null,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  updateProjectProgress(req.body.projectId);
  activities.push({ id: uuidv4(), type: 'task_created', message: `New task "${task.title}" added`, timestamp: new Date().toISOString() });
  res.json({ success: true, data: task });
});

app.put('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index !== -1) {
    const oldStatus = tasks[index].status;
    tasks[index] = { ...tasks[index], ...req.body };
    const projectId = tasks[index].projectId;
    updateProjectProgress(projectId);
    
    if (req.body.status && req.body.status !== oldStatus) {
      activities.push({ id: uuidv4(), type: 'task_completed', message: `Task "${tasks[index].title}" marked as ${req.body.status}`, timestamp: new Date().toISOString() });
    }
    
    res.json({ success: true, data: tasks[index] });
  } else {
    res.status(404).json({ success: false, error: 'Task not found' });
  }
});

app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index !== -1) {
    const task = tasks[index];
    tasks.splice(index, 1);
    updateProjectProgress(task.projectId);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'Task not found' });
  }
});

// Team Members
app.get('/api/team', (req, res) => {
  const memberStats = teamMembers.map(member => {
    const assignedTasks = tasks.filter(t => t.assignee === member.name);
    const completedTasks = assignedTasks.filter(t => t.status === 'completed');
    return {
      ...member,
      totalTasks: assignedTasks.length,
      completedTasks: completedTasks.length
    };
  });
  res.json({ success: true, data: memberStats });
});

// Analytics
app.get('/api/analytics', (req, res) => {
  const now = new Date();
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  
  const analytics = {
    tasksByStatus: {
      todo: tasks.filter(t => t.status === 'todo').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length
    },
    tasksByPriority: {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length,
      critical: tasks.filter(t => t.priority === 'critical').length
    },
    weeklyProgress: {
      created: tasks.filter(t => new Date(t.createdAt) >= weekAgo).length,
      completed: tasks.filter(t => t.status === 'completed' && new Date(t.createdAt) >= weekAgo).length
    },
    projectProgress: projects.map(p => ({
      name: p.name,
      progress: p.progress,
      status: p.status
    })),
    teamPerformance: teamMembers.map(m => ({
      name: m.name,
      avatar: m.avatar,
      completed: tasks.filter(t => t.assignee === m.name && t.status === 'completed').length,
      pending: tasks.filter(t => t.assignee === m.name && t.status !== 'completed').length
    }))
  };
  
  res.json({ success: true, data: analytics });
});

// Helper function
function updateProjectProgress(projectId) {
  const projectTasks = tasks.filter(t => t.projectId === projectId);
  if (projectTasks.length > 0) {
    const completed = projectTasks.filter(t => t.status === 'completed').length;
    const progress = Math.round((completed / projectTasks.length) * 100);
    const index = projects.findIndex(p => p.id === projectId);
    if (index !== -1) {
      projects[index].progress = progress;
      if (progress === 100) {
        projects[index].status = 'completed';
      }
    }
  }
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 TaskFlow Pro server running on port ${PORT}`);
  console.log(`📋 Professional project management for teams`);
});
