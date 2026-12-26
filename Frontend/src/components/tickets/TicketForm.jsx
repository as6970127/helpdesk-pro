import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";

function TicketForm({
  formData,
  onChange,
  onSubmit,
  onCancel,
  loading = false,
  categories = [],
}) {
  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));

  const priorityOptions = [
    {
      value: "Low",
      label: "Low",
    },
    {
      value: "Medium",
      label: "Medium",
    },
    {
      value: "High",
      label: "High",
    },
    {
      value: "Urgent",
      label: "Urgent",
    },
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Input
        label="Subject"
        name="subject"
        value={formData.subject}
        onChange={onChange}
        placeholder="Enter ticket subject"
        required
      />

      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-medium text-slate-300"
        >
          Description
          <span className="ml-1 text-red-400">*</span>
        </label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={onChange}
          placeholder="Describe the issue..."
          rows={5}
          required
          className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Select
          label="Category"
          name="category_id"
          value={formData.category_id}
          onChange={onChange}
          options={categoryOptions}
          placeholder="Select category"
          required
        />

        <Select
          label="Priority"
          name="priority"
          value={formData.priority}
          onChange={onChange}
          options={priorityOptions}
          placeholder="Select priority"
          required
        />
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button type="submit" loading={loading}>
          Create Ticket
        </Button>
      </div>
    </form>
  );
}

export default TicketForm;
