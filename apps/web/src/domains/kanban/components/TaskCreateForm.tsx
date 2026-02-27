import { useState } from 'react';
import { X } from 'lucide-react';
import { useKanbanStore } from '../stores/kanbanStore';
import type { Priority } from '../types/kanban';

interface Props {
  onClose: () => void;
}

const URGENT_KEYWORDS = ['긴급', 'urgent', 'ASAP', 'asap', '즉시'];

function detectPriority(text: string): Priority {
  const lower = text.toLowerCase();
  if (URGENT_KEYWORDS.some((k) => lower.includes(k.toLowerCase()))) return 'urgent';
  return 'medium';
}

export function TaskCreateForm({ onClose }: Props) {
  const createTask = useKanbanStore((s) => s.createTask);

  const [docNumber, setDocNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [docUrl, setDocUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function handleTitleChange(v: string) {
    setTitle(v);
    const detected = detectPriority(v + ' ' + description);
    setPriority(detected);
  }

  function handleDescChange(v: string) {
    setDescription(v);
    const detected = detectPriority(title + ' ' + v);
    setPriority(detected);
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!docNumber.trim()) e['docNumber'] = '문서 번호를 입력하세요';
    if (!title.trim()) e['title'] = '제목을 입력하세요';
    if (!description.trim()) e['description'] = '설명을 입력하세요';
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      await createTask({
        docNumber: docNumber.trim(),
        title: title.trim(),
        description: description.trim(),
        priority,
        ...(docUrl.trim() ? { docUrl: docUrl.trim() } : {}),
      });
      onClose();
    } catch {
      setErrors({ submit: '태스크 생성에 실패했습니다' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-800">새 태스크</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 transition-colors">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-700">문서 번호 *</label>
            <input
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="SKTL-1234"
              className="mt-1 w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors['docNumber'] && <p className="text-xs text-red-600 mt-1">{errors['docNumber']}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">제목 *</label>
            <input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="태스크 제목"
              className="mt-1 w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors['title'] && <p className="text-xs text-red-600 mt-1">{errors['title']}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">설명 *</label>
            <textarea
              value={description}
              onChange={(e) => handleDescChange(e.target.value)}
              placeholder="태스크 설명"
              rows={3}
              className="mt-1 w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            {errors['description'] && <p className="text-xs text-red-600 mt-1">{errors['description']}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">우선순위</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="mt-1 w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="urgent">긴급</option>
              <option value="high">높음</option>
              <option value="medium">보통</option>
              <option value="low">낮음</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">문서 URL (선택)</label>
            <input
              value={docUrl}
              onChange={(e) => setDocUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {errors['submit'] && <p className="text-xs text-red-600">{errors['submit']}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 text-sm border border-slate-200 text-slate-700 rounded-lg py-2 hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 text-sm bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? '생성 중...' : '생성'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
