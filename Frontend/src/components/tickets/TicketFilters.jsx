import ClearFiltersButton from "../common/ClearFiltersButton.jsx";
import SearchInput from "../common/SearchInput.jsx";
import Select from "../common/Select.jsx";

function TicketFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  assignment,
  onAssignmentChange,
  categories = [],
  onClearFilters,
  hasActiveFilters,
  canAssign,
}) {
  const statusOptions = [
    {
      value: "Open",
      label: "Open",
    },
    {
      value: "In Progress",
      label: "In Progress",
    },
    {
      value: "Resolved",
      label: "Resolved",
    },
    {
      value: "Closed",
      label: "Closed",
    },
  ];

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

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
    { value: "priority_high", label: "Priority: High → Low" },
    { value: "priority_low", label: "Priority: Low → High" },
  ];

  const assignmentOptions = [
    { value: "assigned", label: "Assigned" },
    { value: "unassigned", label: "Unassigned" },
  ];

  return (
    <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div
        className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${
          canAssign ? "lg:grid-cols-6" : "lg:grid-cols-5"
        }`}
      >
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search by ticket code or subject..."
        />
        <Select
          name="status"
          value={status}
          onChange={onStatusChange}
          options={statusOptions}
          placeholder="All statuses"
        />
        <Select
          name="priority"
          value={priority}
          onChange={onPriorityChange}
          options={priorityOptions}
          placeholder="All priorities"
        />
        <Select
          name="category"
          value={category}
          onChange={onCategoryChange}
          options={categoryOptions}
          placeholder="All categories"
        />

        {canAssign && (
          <Select
            name="assignment"
            value={assignment}
            onChange={onAssignmentChange}
            options={assignmentOptions}
            placeholder="Assignment"
          />
        )}

        <Select
          name="sort"
          value={sort}
          onChange={onSortChange}
          options={sortOptions}
          placeholder="Sort tickets"
        />
      </div>

      {hasActiveFilters && (
        <div className="mt-4 flex justify-end">
          <ClearFiltersButton onClick={onClearFilters} />
        </div>
      )}
    </div>
  );
}

export default TicketFilters;
