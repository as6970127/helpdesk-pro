import { Edit, Power } from "lucide-react";

import Loader from "../common/Loader.jsx";
import EmptyState from "../common/EmptyState.jsx";

function CategoryTable({
  categories = [],
  loading = false,
  onEdit,
  onAdmin,
  onStatusChange,
  currentPage = 1,
  limit = 5,
  hasActiveFilters = false,
}) {
  const startIndex = (currentPage - 1) * limit;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      {categories.length === 0 && !loading ? (
        <div className="p-5">
          <EmptyState
            title={
              hasActiveFilters
                ? "No Matching Categories"
                : "No Categories Found"
            }
            message={
              hasActiveFilters
                ? "Try changing your search."
                : "There are no categories available."
            }
          />
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/70">
              <Loader text="Loading Categories..." />
            </div>
          )}
          <table className="w-full min-w-200">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900">
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  S.No.
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category Id
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                {onAdmin && (
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Action
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {categories.map((category, index) => (
                <tr
                  key={category.id}
                  className="transition hover:bg-slate-800/40"
                >
                  <td className="px-5 py-4 text-sm text-slate-400">
                    {startIndex + index + 1}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-blue-400">
                    CAT{String(category.id).padStart(3, "0")}
                  </td>

                  <td className="max-w-md truncate px-5 py-4 text-sm text-slate-300">
                    {category.name}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-400">
                    {category.description || "-"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={
                        category.is_active
                          ? "rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400"
                          : "rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400"
                      }
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {onAdmin && (
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-4">
                        <button
                          type="button"
                          onClick={() => onEdit?.(category)}
                          title="Edit category"
                          className="text-blue-400 transition hover:text-blue-300"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onStatusChange?.(category, !category.is_active)
                          }
                          title={
                            category.is_active
                              ? "Deactivate category"
                              : "Activate category"
                          }
                          className={
                            category.is_active
                              ? "text-red-400 transition hover:text-red-300"
                              : "text-green-400 transition hover:text-green-300"
                          }
                        >
                          <Power size={18} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CategoryTable;
