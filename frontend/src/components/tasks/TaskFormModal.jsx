import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../utils/constants';
import { toInputValue } from '../../utils/date';
import * as taskService from '../../services/taskService';

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  category: 'work',
  dueDate: '',
};

/** Create or edit a task. `task` switches the modal into edit mode. */
export default function TaskFormModal({
  open,
  onClose,
  task = null,
  defaultDate = null,
  defaultStatus = 'todo',
  onSaved,
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (task) {
      setForm({
        title: task.title ?? '',
        description: task.description ?? '',
        priority: task.priority ?? 'medium',
        status: task.status ?? 'todo',
        category: task.category ?? 'other',
        dueDate: toInputValue(task.dueDate),
      });
    } else {
      setForm({
        ...emptyForm,
        status: defaultStatus,
        dueDate: defaultDate ? toInputValue(defaultDate) : '',
      });
    }
  }, [open, task, defaultDate, defaultStatus]);

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Give your task a title.';
    if (form.title.trim().length > 200) nextErrors.title = 'Keep the title under 200 characters.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      category: form.category,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
    };

    setSaving(true);
    try {
      if (task) {
        await taskService.updateTask(task.id, payload);
        toast.success('Task updated.');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created.');
      }
      onSaved?.();
      onClose();
    } catch (error) {
      setErrors(error.errors ?? {});
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={task ? 'Edit task' : 'New task'}
      description={task ? 'Update the details and save.' : 'What needs to move forward?'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" loading={saving}>
            {task ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Title"
          name="title"
          placeholder="e.g. Prepare the client proposal"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          autoFocus
          maxLength={200}
        />

        <Textarea
          label="Description"
          name="description"
          placeholder="Add context, links or a checklist…"
          value={form.description}
          onChange={setField('description')}
          error={errors.description}
          rows={4}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Priority"
            name="priority"
            value={form.priority}
            onChange={setField('priority')}
            options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
          />
          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={setField('status')}
            options={STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          />
          <Select
            label="Category"
            name="category"
            value={form.category}
            onChange={setField('category')}
            options={CATEGORIES}
          />
          <Input
            label="Due date"
            name="dueDate"
            type="datetime-local"
            value={form.dueDate}
            onChange={setField('dueDate')}
            error={errors.dueDate}
          />
        </div>
      </form>
    </Modal>
  );
}
