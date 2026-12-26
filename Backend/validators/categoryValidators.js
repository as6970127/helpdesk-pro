import { required, minLength } from "./commonValidators.js";

export const createCategoryValidator = (data) => {
  const errors = [];

  const nameError = required(data.name, "Category name");
  if (nameError) {
    errors.push(nameError);
  }

  if (data.name && data.name.trim().length < 2) {
    errors.push("Category name must be at least 2 characters");
  }

  return errors;
};
