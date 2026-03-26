import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  History, 
  Cpu, 
  Database, 
  Zap, 
  Activity,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  ExternalLink,
  Menu,
  X
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type View = 'dashboard' | 'comparison' | 'sessions' | 'details';

interface Session {
  id: string;
  app: string;
  version: string;
  startTime: string;
  avgCpu: number;
  totalEnergy: number;
  peakMemory: number;
  duration: string;
}

interface DataPoint {
  time: string;
  cpu: number;
  memory: number;
  energy: number;
}

// --- Mock Data ---

const MOCK_SESSIONS: Session[] = [
  { id: 'S-1024', app: 'AuthService', version: 'v1.2.0', startTime: '2024-03-06 14:20', avgCpu: 45.2, totalEnergy: 12.4, peakMemory: 256, duration: '15m' },
  { id: 'S-1025', app: 'AuthService', version: 'v1.2.1-opt', startTime: '2024-03-06 15:45', avgCpu: 32.8, totalEnergy: 8.2, peakMemory: 210, duration: '15m' },
  { id: 'S-1026', app: 'PaymentGateway', version: 'v2.0.4', startTime: '2024-03-06 16:10', avgCpu: 58.1, totalEnergy: 24.5, peakMemory: 512, duration: '30m' },
  { id: 'S-1027', app: 'InventoryAPI', version: 'v0.9.8', startTime: '2024-03-06 17:30', avgCpu: 12.5, totalEnergy: 4.1, peakMemory: 128, duration: '10m' },
];

const MOCK_CHART_DATA: DataPoint[] = Array.from({ length: 20 }, (_, i) => ({
  time: `${i}:00`,
  cpu: 20 + Math.random() * 40,
  memory: 150 + Math.random() * 100,
  energy: 5 + Math.random() * 10,
}));

// --- Components ---

const Sidebar = ({ activeView, setView }: { activeView: View, setView: (v: View) => void }) => {
  const [isOpen, setIsOpen] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'comparison', label: 'Comparison', icon: ArrowLeftRight },
    { id: 'sessions', label: 'Sessions', icon: History },
  ];

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} transition-all duration-300 border-r border-brand-border h-screen sticky top-0 flex flex-col bg-brand-bg z-50`}>
      <div className="p-6 flex items-center justify-between">
        {isOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center">
              <Zap className="text-black w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">GreenDev</span>
          </div>
        )}
        {!isOpen && (
          <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center mx-auto">
            <Zap className="text-black w-5 h-5" />
          </div>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as View)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
              activeView === item.id 
                ? 'bg-brand-green/10 text-brand-green' 
                : 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200'
            }`}
          >
            <item.icon size={20} />
            {isOpen && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-brand-border">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-center p-2 text-neutral-500 hover:text-neutral-200 transition-colors"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, unit, icon: Icon, trend }: { label: string, value: string | number, unit?: string, icon: any, trend?: { val: number, positive: boolean } }) => (
  <div className="glass-card p-5">
    <div className="flex items-start justify-between mb-4">
      <div className="p-2 bg-neutral-800 rounded-lg text-brand-green">
        <Icon size={20} />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend.positive ? 'text-brand-green' : 'text-red-400'}`}>
          {trend.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend.val}%
        </div>
      )}
    </div>
    <div className="space-y-1">
      <p className="text-neutral-500 text-sm font-medium uppercase tracking-wider">{label}</p>
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-white">{value}</h3>
        {unit && <span className="text-neutral-500 text-sm">{unit}</span>}
      </div>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-brand-card border border-brand-border p-3 rounded-lg shadow-xl">
        <p className="text-neutral-400 text-xs mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-neutral-300">{entry.name}:</span>
            <span className="font-mono text-white">{entry.value.toFixed(1)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// --- Views ---

const DashboardView = ({ onSelectSession }: { onSelectSession: (s: Session) => void }) => {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white">GreenDev Monitor</h1>
        <p className="text-neutral-500 mt-1">Monitoring application load and energy consumption in real-time.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="CPU Load" value="42.5" unit="%" icon={Cpu} trend={{ val: 12, positive: false }} />
        <StatCard label="Memory Usage" value="384" unit="MB" icon={Database} trend={{ val: 5, positive: true }} />
        <StatCard label="Energy (Session)" value="12.8" unit="Wh" icon={Zap} />
        <StatCard label="Active Sessions" value="3" icon={Activity} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-white">
            <Activity size={18} className="text-brand-green" />
            System Load
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_CHART_DATA}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="time" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#22c55e" fillOpacity={1} fill="url(#colorCpu)" strokeWidth={2} />
                <Area type="monotone" dataKey="memory" name="Memory MB" stroke="#3b82f6" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-white">
            <Zap size={18} className="text-brand-green" />
            Energy Consumption
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="time" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="energy" name="Energy Wh" stroke="#22c55e" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card">
        <div className="p-6 border-b border-brand-border flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Recent Sessions</h3>
          <button className="text-brand-green text-sm hover:underline flex items-center gap-1">
            View all <ChevronRight size={16} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-900/50 text-neutral-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Session ID</th>
                <th className="px-6 py-4 font-medium">App / Version</th>
                <th className="px-6 py-4 font-medium">Start Time</th>
                <th className="px-6 py-4 font-medium">Avg CPU</th>
                <th className="px-6 py-4 font-medium">Total Energy</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {MOCK_SESSIONS.map((session) => (
                <tr key={session.id} className="hover:bg-neutral-800/30 transition-colors group">
                  <td className="px-6 py-4 font-mono text-sm text-neutral-300">{session.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-white font-medium">{session.app}</span>
                      <span className="text-neutral-500 text-xs">{session.version}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-neutral-400 text-sm">{session.startTime}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-green" style={{ width: `${session.avgCpu}%` }} />
                      </div>
                      <span className="text-sm text-neutral-300">{session.avgCpu}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-brand-green font-medium">{session.totalEnergy} Wh</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onSelectSession(session)}
                      className="btn-secondary py-1.5 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ComparisonView = () => {
  const [v1, setV1] = useState(MOCK_SESSIONS[0].id);
  const [v2, setV2] = useState(MOCK_SESSIONS[1].id);

  const session1 = useMemo(() => MOCK_SESSIONS.find(s => s.id === v1)!, [v1]);
  const session2 = useMemo(() => MOCK_SESSIONS.find(s => s.id === v2)!, [v2]);

  const energyDiff = ((session2.totalEnergy - session1.totalEnergy) / session1.totalEnergy) * 100;
  const cpuDiff = ((session2.avgCpu - session1.avgCpu) / session1.avgCpu) * 100;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white">Version Comparison</h1>
        <p className="text-neutral-500 mt-1">Evaluate the impact of optimizations by comparing two sessions.</p>
      </header>

      <div className="glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="text-sm font-medium text-neutral-400 uppercase tracking-wider">Baseline Version (v1)</label>
            <select 
              value={v1}
              onChange={(e) => setV1(e.target.value)}
              className="w-full bg-neutral-900 border border-brand-border rounded-lg p-3 text-white focus:outline-none focus:border-brand-green transition-colors"
            >
              {MOCK_SESSIONS.map(s => <option key={s.id} value={s.id}>{s.app} - {s.version} ({s.id})</option>)}
            </select>
          </div>
          <div className="space-y-4">
            <label className="text-sm font-medium text-neutral-400 uppercase tracking-wider">Optimized Version (v2)</label>
            <select 
              value={v2}
              onChange={(e) => setV2(e.target.value)}
              className="w-full bg-neutral-900 border border-brand-border rounded-lg p-3 text-white focus:outline-none focus:border-brand-green transition-colors"
            >
              {MOCK_SESSIONS.map(s => <option key={s.id} value={s.id}>{s.app} - {s.version} ({s.id})</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Version 1 Stats */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-neutral-400 font-medium">
            <div className="w-2 h-2 rounded-full bg-neutral-600" />
            Baseline: {session1.version}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-4 bg-neutral-900/30">
              <p className="text-xs text-neutral-500 uppercase mb-1">Avg CPU</p>
              <p className="text-xl font-bold text-white">{session1.avgCpu}%</p>
            </div>
            <div className="glass-card p-4 bg-neutral-900/30">
              <p className="text-xs text-neutral-500 uppercase mb-1">Energy</p>
              <p className="text-xl font-bold text-white">{session1.totalEnergy} Wh</p>
            </div>
            <div className="glass-card p-4 bg-neutral-900/30">
              <p className="text-xs text-neutral-500 uppercase mb-1">Memory</p>
              <p className="text-xl font-bold text-white">{session1.peakMemory} MB</p>
            </div>
          </div>
        </div>

        {/* Version 2 Stats */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-green font-medium">
            <div className="w-2 h-2 rounded-full bg-brand-green" />
            Comparison: {session2.version}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-4 bg-brand-green/5 border-brand-green/20">
              <p className="text-xs text-neutral-500 uppercase mb-1">Avg CPU</p>
              <p className="text-xl font-bold text-white">{session2.avgCpu}%</p>
            </div>
            <div className="glass-card p-4 bg-brand-green/5 border-brand-green/20">
              <p className="text-xs text-neutral-500 uppercase mb-1">Energy</p>
              <p className="text-xl font-bold text-white">{session2.totalEnergy} Wh</p>
            </div>
            <div className="glass-card p-4 bg-brand-green/5 border-brand-green/20">
              <p className="text-xs text-neutral-500 uppercase mb-1">Memory</p>
              <p className="text-xl font-bold text-white">{session2.peakMemory} MB</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-8 bg-gradient-to-br from-brand-card to-neutral-900">
        <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
          <Info size={22} className="text-brand-green" />
          Optimization Summary
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-neutral-400">Energy Consumption Change</span>
                <span className={energyDiff <= 0 ? 'text-brand-green' : 'text-red-400'}>
                  {energyDiff > 0 ? '+' : ''}{energyDiff.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-3 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  className={`h-full ${energyDiff <= 0 ? 'bg-brand-green' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(100, Math.abs(energyDiff) * 2)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-neutral-400">CPU Load Change</span>
                <span className={cpuDiff <= 0 ? 'text-brand-green' : 'text-red-400'}>
                  {cpuDiff > 0 ? '+' : ''}{cpuDiff.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-3 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  className={`h-full ${cpuDiff <= 0 ? 'bg-brand-green' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(100, Math.abs(cpuDiff) * 2)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-neutral-900/50 p-6 rounded-xl border border-brand-border">
            <p className="text-neutral-300 leading-relaxed">
              <span className="text-brand-green font-bold">Analysis:</span> Optimization of <span className="text-white font-medium">{session2.version}</span> has resulted in a <span className="text-brand-green font-bold">{Math.abs(energyDiff).toFixed(1)}% decrease</span> in total energy consumption compared to the baseline. The average CPU load was reduced by <span className="text-brand-green font-bold">{Math.abs(cpuDiff).toFixed(1)}%</span>, indicating significantly improved computational efficiency.
            </p>
            <button className="mt-6 text-brand-green text-sm flex items-center gap-2 hover:underline">
              Generate detailed report <ExternalLink size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SessionDetailsView = ({ session, onBack }: { session: Session, onBack: () => void }) => {
  return (
    <div className="space-y-8">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
      >
        <ArrowLeftRight size={18} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">{session.app}</h1>
            <span className="px-2 py-1 bg-neutral-800 text-neutral-400 text-xs font-mono rounded border border-brand-border">{session.id}</span>
          </div>
          <p className="text-neutral-500">Session recorded on {session.startTime} • Version {session.version}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary">Export Data</button>
          <button className="btn-primary">Rerun Test</button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Avg CPU" value={session.avgCpu} unit="%" icon={Cpu} />
        <StatCard label="Peak Memory" value={session.peakMemory} unit="MB" icon={Database} />
        <StatCard label="Total Energy" value={session.totalEnergy} unit="Wh" icon={Zap} />
        <StatCard label="Duration" value={session.duration} icon={Activity} />
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-8 text-white">Execution Timeline</h3>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_CHART_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis dataKey="time" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#22c55e" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="memory" name="Memory MB" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="energy" name="Energy Wh" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card">
        <div className="p-6 border-b border-brand-border">
          <h3 className="text-lg font-semibold text-white">Measurement Points</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-900/50 text-neutral-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Step</th>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">CPU</th>
                <th className="px-6 py-4 font-medium">Memory</th>
                <th className="px-6 py-4 font-medium">Energy Delta</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {[1, 2, 3, 4, 5].map((step) => (
                <tr key={step} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4 text-neutral-300 font-medium">Step {step}</td>
                  <td className="px-6 py-4 text-neutral-500 text-sm">14:2{step}:00</td>
                  <td className="px-6 py-4 text-neutral-300 text-sm">{(20 + Math.random() * 30).toFixed(1)}%</td>
                  <td className="px-6 py-4 text-neutral-300 text-sm">{(200 + Math.random() * 50).toFixed(0)} MB</td>
                  <td className="px-6 py-4 text-brand-green text-sm">{(0.5 + Math.random()).toFixed(2)} Wh</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-brand-green/10 text-brand-green text-[10px] font-bold uppercase rounded border border-brand-green/20">Success</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const handleSelectSession = (session: Session) => {
    setSelectedSession(session);
    setView('details');
  };

  return (
    <div className="flex min-h-screen bg-brand-bg">
      <Sidebar activeView={view === 'details' ? 'sessions' : view} setView={setView} />
      
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardView onSelectSession={handleSelectSession} />
            </motion.div>
          )}
          {view === 'comparison' && (
            <motion.div 
              key="comparison"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ComparisonView />
            </motion.div>
          )}
          {view === 'sessions' && (
            <motion.div 
              key="sessions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardView onSelectSession={handleSelectSession} />
            </motion.div>
          )}
          {view === 'details' && selectedSession && (
            <motion.div 
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <SessionDetailsView 
                session={selectedSession} 
                onBack={() => setView('dashboard')} 
              />
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-20 pt-8 border-t border-brand-border text-center text-neutral-600 text-sm">
          <p>&copy; 2026 GreenDev Monitor • Built for Sustainable Software Engineering</p>
        </footer>
      </main>
    </div>
  );
}
