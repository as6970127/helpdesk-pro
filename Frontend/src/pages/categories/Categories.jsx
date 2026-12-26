import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";

import CategoryFilters from "../../components/categories/CategoryFilters.jsx";
import CategoryTable from "../../components/categories/CategoryTable.jsx";
import CategoryModal from "../../components/categories/CategoryModal.jsx";

import {
  getCategories,
  updateCategoryStatus,
} from "../../services/categoryService.js";
import { useSelector } from "react-redux";

function Categories() {

  const user = useSelector((store) => store.auth.user);

  const canManageCategoryAction = user?.role === "Admin";

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");

  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [statusCategory, setStatusCategory] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getCategories({
        page,
        limit,
        search,
        status,
        sort,
      });

      setCategories(response.categories || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load categories.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, status, sort]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = () => {
    setSelectedCategory(null);
    setShowModal(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedCategory(null);
  };

  const handleStatusChange = (category) => {
    setStatusCategory(category);
    setShowStatusDialog(true);
  };

  const handleStatusConfirm = async () => {
    if (!statusCategory) return;

    try {
      setStatusLoading(true);

      await updateCategoryStatus(statusCategory.id, !statusCategory.is_active);

      toast.success(
        statusCategory.is_active
          ? "Category deactivated successfully."
          : "Category activated successfully.",
      );

      setShowStatusDialog(false);
      setStatusCategory(null);

      fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update category status.",
      );
    } finally {
      setStatusLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
      setStatus("");

    setSort("newest");
    setPage(1);
  };

const hasActiveFilters =
    Boolean(search.trim()) || status !== "" || sort !== "newest";
  
  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage ticket categories."
        action={
          <Button variant="primary" onClick={handleCreate}>
            
            Add Category
          </Button>
        }
      />

      <CategoryFilters
        search={search}
        onSearchChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
        status={status}
        onStatusChange={(event) => {
          setStatus(event.target.value);
          setPage(1);
        }}
        sort={sort}
        onSortChange={(event) => {
          setSort(event.target.value);
          setPage(1);
        }}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <CategoryTable
        categories={categories}
        loading={loading}
        onEdit={handleEdit}
        onStatusChange={handleStatusChange}
        currentPage={page}
        limit={limit}
        hasActiveFilters={hasActiveFilters}
        onAdmin={canManageCategoryAction}
      />

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />

      <CategoryModal
        isOpen={showModal}
        onClose={handleModalClose}
        category={selectedCategory}
        onSaved={fetchCategories}
      />

      <ConfirmDialog
        isOpen={showStatusDialog}
        onClose={() => {
          if (!statusLoading) {
            setShowStatusDialog(false);
            setStatusCategory(null);
          }
        }}
        onConfirm={handleStatusConfirm}
        title={
          statusCategory?.is_active
            ? "Deactivate Category"
            : "Activate Category"
        }
        message={
          statusCategory?.is_active
            ? `Are you sure you want to deactivate "${statusCategory?.name}"?`
            : `Are you sure you want to activate "${statusCategory?.name}"?`
        }
        confirmText={statusCategory?.is_active ? "Deactivate" : "Activate"}
        loading={statusLoading}
      />
    </div>
  );
}

export default Categories;
