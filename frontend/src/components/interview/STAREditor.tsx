
import { useState, useEffect } from "react";

interface STARStory {
  id?: string;
  userId?: string;
  category: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
}

interface STAREditorProps {
  story?: STARStory;
  onSave: (story: STARStory) => void;
}

const CATEGORIES = [
  "Leadership",
  "Teamwork",
  "Problem Solving",
  "Conflict Resolution",
  "Innovation",
  "Customer Service",
  "Time Management",
  "Adaptability",
];

interface STARFieldProps {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
  required?: boolean;
}

function STARField({ id, label, hint, placeholder, value, onChange, rows, required }: STARFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <p className="text-xs text-gray-500 mb-2">{hint}</p>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

function TagsInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [tagInput, setTagInput] = useState("");

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim().toLowerCase();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      onChange([...tags, trimmedTag]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div>
      <label htmlFor="star-tags" className="block text-sm font-medium text-gray-700 mb-2">
        Tags
      </label>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center px-2 py-1 rounded-md text-sm bg-gray-100 text-gray-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="ml-1.5 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          id="star-tags"
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Add a tag (press Enter)"
        />
        <button
          type="button"
          onClick={handleAddTag}
          className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function STAREditor({ story, onSave }: STAREditorProps) {
  const [category, setCategory] = useState(story?.category || "");
  const [situation, setSituation] = useState(story?.situation || "");
  const [task, setTask] = useState(story?.task || "");
  const [action, setAction] = useState(story?.action || "");
  const [result, setResult] = useState(story?.result || "");
  const [tags, setTags] = useState<string[]>(story?.tags || []);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (story) {
      setTimeout(() => {
        setCategory(story.category);
        setSituation(story.situation);
        setTask(story.task);
        setAction(story.action);
        setResult(story.result);
        setTags(story.tags);
      });
    }
  }, [story]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      await onSave({
        ...(story?.id && { id: story.id }),
        ...(story?.userId && { userId: story.userId }),
        category,
        situation,
        task,
        action,
        result,
        tags,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isValid = category && situation && task && action && result;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="star-category" className="block text-sm font-medium text-gray-700 mb-2">
          Category
        </label>
        <select
          id="star-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          required
        >
          <option value="">Select a category</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <STARField
        id="star-situation"
        label="Situation"
        hint="Describe the context and background of the situation."
        placeholder="Where were you? What was the context?"
        value={situation}
        onChange={setSituation}
        rows={3}
        required
      />

      <STARField
        id="star-task"
        label="Task"
        hint="What was your specific responsibility or goal?"
        placeholder="What were you responsible for?"
        value={task}
        onChange={setTask}
        rows={3}
        required
      />

      <STARField
        id="star-action"
        label="Action"
        hint="What specific steps did you take to address the situation?"
        placeholder="What did you do? How did you do it?"
        value={action}
        onChange={setAction}
        rows={4}
        required
      />

      <STARField
        id="star-result"
        label="Result"
        hint="What was the outcome? Include metrics if possible."
        placeholder="What was the result? What did you learn?"
        value={result}
        onChange={setResult}
        rows={3}
        required
      />

      <TagsInput tags={tags} onChange={setTags} />

      <button
        type="submit"
        disabled={!isValid || isSaving}
        className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSaving ? "Saving..." : story?.id ? "Update Story" : "Save Story"}
      </button>
    </form>
  );
}
