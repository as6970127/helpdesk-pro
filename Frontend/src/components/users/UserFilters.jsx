import ClearFiltersButton from "../common/ClearFiltersButton";
import SearchInput from "../common/SearchInput";
import Select from "../common/Select";

const roleOptions = [
  { value: "1", label: "Admin" },
  { value: "2", label: "Support Agent" },
  { value: "3", label: "Employee" },
];

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "name_asc", label: "Name: A-Z" },
  { value: "name_desc", label: "Name: Z-A" },
  { value: "active", label: "Active Users" },
  { value: "inactive", label: "Inactive Users" },
];

function UserFilter({
  search,
  role,
  sort,
  onSearchChange,
  onRoleChange,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
  showRoleFilter = true,
}) {
  

  return (
    <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search by ID, name or email..."
        />

        {showRoleFilter &&  
          <Select
            name="userRole"
            value={role}
            onChange={onRoleChange}
            options={roleOptions}
            placeholder="All Roles"
          />
        }

        <Select
          name="userSort"
          value={sort}
          onChange={onSortChange}
          options={sortOptions}
          placeholder="Sort users"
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

export default UserFilter;
