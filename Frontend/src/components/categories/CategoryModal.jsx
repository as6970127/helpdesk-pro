import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";

import {
  createCategory,
  updateCategory,
} from "../../services/categoryService.js";

function CategoryModal({ isOpen, onClose, category = null, onSaved }) {
  const isEdit = Boolean(category);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(category.name || "");
      setDescription(category.description || "");
    } else {
      setName("");
      setDescription("");
    }
  }, [category, isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    try {
      setLoading(true);

      const data = {
        name: name.trim(),
        description: description.trim(),
      };

      if (isEdit) {
        await updateCategory(category.id, data);
        toast.success("Category updated successfully.");
      } else {
        await createCategory(data);
        toast.success("Category created successfully.");
      }

      onSaved?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save category.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Category" : "Create Category"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Category Name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter category name"
          disabled={loading}
        />

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Description
          </label>

          <textarea
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Enter category description"
            rows={4}
            disabled={loading}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button type="submit" variant="primary" loading={loading}>
            {isEdit ? "Update Category" : "Create Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default CategoryModal;
