import ClearFiltersButton from "../common/ClearFiltersButton.jsx";
import SearchInput from "../common/SearchInput.jsx";
import Select from "../common/Select.jsx";

function CategoryFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
}) {
  const statusOptions = [
    { value: "1", label: "Active" },
    { value: "0", label: "Inactive" },
  ];

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
    { value: "name_az", label: "Name: A → Z" },
    { value: "name_za", label: "Name: Z → A" },
  ];

  return (
    <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search by category ID, name or description..."
        />

        <Select
          name="status"
          value={status}
          onChange={onStatusChange}
          options={statusOptions}
          placeholder="All statuses"
        />

        <Select
          name="sort"
          value={sort}
          onChange={onSortChange}
          options={sortOptions}
          placeholder="Sort categories"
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

export default CategoryFilters;
