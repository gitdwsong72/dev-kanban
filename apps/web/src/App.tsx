import { useState } from 'react';
import { KanbanBoard } from './domains/kanban/components/KanbanBoard';
import { StatsHeader } from './domains/kanban/components/StatsHeader';
import { FilterBar } from './domains/kanban/components/FilterBar';
import { TaskCreateForm } from './domains/kanban/components/TaskCreateForm';
import { ActivityFeed } from './domains/kanban/components/ActivityFeed';
import { AuthModal } from './domains/auth/components/AuthModal';
import { useAuthStore } from './domains/auth/stores/authStore';
import { Plus, ShieldCheck } from 'lucide-react';

export default function App() {
  const [showCreate, setShowCreate] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const { step, method, identifier } = useAuthStore();
  const isVerified = step === 'done';

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-slate-800">Dev Kanban</span>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
            Claude Agent Teams
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isVerified ? (
            <button
              onClick={() => setShowAuth(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors"
            >
              <ShieldCheck size={15} />
              {method === 'phone' ? '📱' : '📧'} {identifier}
            </button>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              <ShieldCheck size={15} />
              본인인증
            </button>
          )}
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            새 태스크
          </button>
        </div>
      </header>

      <StatsHeader />
      <FilterBar />

      <main className="p-6">
        <KanbanBoard />
      </main>

      <ActivityFeed />

      {showCreate && <TaskCreateForm onClose={() => setShowCreate(false)} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
