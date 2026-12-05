import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { TaskRow } from '@/integrations/supabase/database.types';
import {
  Button,
  Dialog,
  EmptyState,
  InlineFeedback,
  SelectInput,
  Skeleton,
  TextArea,
  TextInput,
} from '@/shared/components';
import { formatShortDate } from '@/shared/dates/localDate';
import { AddIcon, CheckIcon, DeleteIcon, EditIcon } from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import {
  TASK_PRIORITY_OPTIONS,
  TASK_RECURRENCE_OPTIONS,
  taskFormSchema,
  type TaskFormValues,
} from '@/shared/validation/everyday';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useEverydayContext,
  useTasksQuery,
  useToggleTaskCompletionMutation,
  useUpdateTaskMutation,
} from './queries';

type PlannerTab = 'today' | 'upcoming' | 'backlog' | 'completed';

export function PlannerPage() {
  const { todayYmd } = useEverydayContext();
  const tasksQuery = useTasksQuery();
  const createTask = useCreateTaskMutation();
  const updateTask = useUpdateTaskMutation();
  const toggleTask = useToggleTaskCompletionMutation();
  const deleteTask = useDeleteTaskMutation();

  const [activeTab, setActiveTab] = useState<PlannerTab>('today');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRow | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      notes: '',
      dueOn: todayYmd,
      priority: 'normal',
      recurrence: 'none',
    },
  });

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const filteredTasks = useMemo(() => {
    if (activeTab === 'today') {
      return tasks.filter((t) => !t.completed && t.due_on !== null && t.due_on <= todayYmd);
    }
    if (activeTab === 'upcoming') {
      return tasks.filter((t) => !t.completed && t.due_on !== null && t.due_on > todayYmd);
    }
    if (activeTab === 'backlog') {
      return tasks.filter((t) => !t.completed && t.due_on === null);
    }
    return tasks.filter((t) => t.completed);
  }, [activeTab, tasks, todayYmd]);

  const openCreateDialog = () => {
    setEditingTask(null);
    setErrorMsg(null);
    form.reset({
      title: '',
      notes: '',
      dueOn: activeTab === 'backlog' ? '' : todayYmd,
      priority: 'normal',
      recurrence: 'none',
    });
    setDialogOpen(true);
  };

  const openEditDialog = (task: TaskRow) => {
    setEditingTask(task);
    setErrorMsg(null);
    form.reset({
      title: task.title,
      notes: task.notes,
      dueOn: task.due_on ?? '',
      priority: task.priority,
      recurrence: task.recurrence,
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: TaskFormValues) => {
    setErrorMsg(null);
    const dueOn = values.dueOn.trim() ? values.dueOn.trim() : null;
    try {
      if (editingTask) {
        await updateTask.mutateAsync({
          id: editingTask.id,
          patch: {
            title: values.title,
            notes: values.notes,
            due_on: dueOn,
            priority: values.priority,
            recurrence: values.recurrence,
          },
        });
      } else {
        await createTask.mutateAsync({
          title: values.title,
          notes: values.notes,
          due_on: dueOn,
          priority: values.priority,
          recurrence: values.recurrence,
        });
      }
      setDialogOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save task.');
    }
  };

  const tabCounts = useMemo(
    () => ({
      today: tasks.filter((t) => !t.completed && t.due_on !== null && t.due_on <= todayYmd).length,
      upcoming: tasks.filter((t) => !t.completed && t.due_on !== null && t.due_on > todayYmd).length,
      backlog: tasks.filter((t) => !t.completed && t.due_on === null).length,
      completed: tasks.filter((t) => t.completed).length,
    }),
    [tasks, todayYmd],
  );

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="planner"
        title="Planner"
        subtitle="Dated tasks and calm recurring schedules without noisy alarms."
        heroAlt="A linen pinboard with a weekly schedule card and pressed leaf notes above a wooden tray and brass compass"
      />

      {errorMsg ? <InlineFeedback tone="danger">{errorMsg}</InlineFeedback> : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div className="auri-chip-group" role="tablist" aria-label="Task views">
          {(
            [
              ['today', 'Today'],
              ['upcoming', 'Upcoming'],
              ['backlog', 'Unscheduled'],
              ['completed', 'Completed'],
            ] as Array<[PlannerTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              className={cn('auri-chip', activeTab === key && 'auri-chip--active')}
              onClick={() => {
                setActiveTab(key);
              }}
            >
              <span>{label}</span>
              <span className="auri-tabular">({tabCounts[key]})</span>
            </button>
          ))}
        </div>

        <Button variant="primary" onClick={openCreateDialog}>
          <AddIcon size={16} />
          <span>New task</span>
        </Button>
      </div>

      {tasksQuery.isLoading ? (
        <div style={{ display: 'grid', gap: 'var(--space-3)' }} aria-busy="true">
          <Skeleton height="72px" radius="lg" />
          <Skeleton height="72px" radius="lg" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <section className="auri-surface" style={{ padding: 'var(--space-6)' }}>
          <EmptyState
            imageSrc="/assets/empty/empty-tasks.svg"
            imageAlt="A clean planning sheet waiting for today's tasks"
            title={
              activeTab === 'today'
                ? 'Nothing due today'
                : activeTab === 'upcoming'
                  ? 'No upcoming dated tasks'
                  : activeTab === 'backlog'
                    ? 'No unscheduled tasks'
                    : 'No completed tasks yet'
            }
            description="Your schedule stays clear until you add what actually matters."
            action={
              activeTab !== 'completed' ? (
                <Button variant="secondary" onClick={openCreateDialog}>
                  Add a task
                </Button>
              ) : undefined
            }
          />
        </section>
      ) : (
        <section aria-label="Task list" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.due_on !== null && task.due_on < todayYmd;
            return (
              <article
                key={task.id}
                className="auri-surface"
                style={{
                  padding: 'var(--space-4)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', flex: '1 1 260px' }}>
                  <button
                    type="button"
                    className={cn('auri-btn', task.completed ? 'auri-btn-primary' : 'auri-btn-secondary')}
                    aria-pressed={task.completed}
                    aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    onClick={() => {
                      void toggleTask.mutateAsync(task);
                    }}
                    style={{ minWidth: '44px', padding: '0 var(--space-3)' }}
                  >
                    <CheckIcon size={18} />
                  </button>

                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <strong
                        style={{
                          textDecoration: task.completed ? 'line-through' : 'none',
                          opacity: task.completed ? 0.72 : 1,
                        }}
                      >
                        {task.title}
                      </strong>
                      {task.priority === 'high' ? (
                        <span className="auri-badge auri-badge--high">High priority</span>
                      ) : null}
                      {task.recurrence !== 'none' ? (
                        <span className="auri-badge auri-badge--accent">Repeats {task.recurrence}</span>
                      ) : null}
                      {isOverdue ? <span className="auri-badge auri-badge--high">Carried over</span> : null}
                    </div>

                    {task.notes ? (
                      <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
                        {task.notes}
                      </p>
                    ) : null}

                    <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {task.due_on ? `Due ${formatShortDate(task.due_on)}` : 'Unscheduled'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Edit ${task.title}`}
                    onClick={() => {
                      openEditDialog(task);
                    }}
                  >
                    <EditIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => {
                      void deleteTask.mutateAsync(task.id);
                    }}
                  >
                    <DeleteIcon size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingTask ? 'Edit task' : 'New task'}
        description="Completing a recurring task automatically schedules its next occurrence."
      >
        <form
          onSubmit={(e) => {
            void form.handleSubmit(onSubmit)(e);
          }}
          style={{ display: 'grid', gap: 'var(--space-4)' }}
        >
          <TextInput
            label="Task"
            placeholder="Repot the rosemary on the windowsill"
            error={form.formState.errors.title?.message}
            {...form.register('title')}
          />

          <TextArea
            label="Notes (optional)"
            rows={2}
            error={form.formState.errors.notes?.message}
            {...form.register('notes')}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--space-3)' }}>
            <TextInput
              label="Due date (optional)"
              type="date"
              error={form.formState.errors.dueOn?.message}
              {...form.register('dueOn')}
            />
            <SelectInput label="Priority" {...form.register('priority')}>
              {TASK_PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </SelectInput>
            <SelectInput label="Repeats" {...form.register('recurrence')}>
              {TASK_RECURRENCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </SelectInput>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              {editingTask ? 'Save changes' : 'Add task'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
