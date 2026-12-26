export const createUserValidator = (data) => {
  const errors = [];

  if (!data.full_name || data.full_name.trim() === "") {
    errors.push("Full name is required.");
  } else if (data.full_name.trim().length > 100) {
    errors.push("Full name cannot exceed 100 characters.");
  }

  if (!data.email || data.email.trim() === "") {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Please provide a valid email.");
  } else if (data.email.trim().length > 120) {
    errors.push("Email cannot exceed 120 characters.");
  }

  if (!data.password) {
    errors.push("Password is required.");
  } else if (data.password.length < 6) {
    errors.push("Password must be at least 6 characters long.");
  }

  if (
    data.role_id === undefined ||
    data.role_id === null ||
    data.role_id === ""
  ) {
    errors.push("Role is required.");
  } else if (!Number.isInteger(Number(data.role_id))) {
    errors.push("Role ID must be a valid number.");
  }

  return errors;
};

export const updateUserValidator = (data) => {
  const errors = [];

  if (!data.full_name || data.full_name.trim() === "") {
    errors.push("Full name is required.");
  } else if (data.full_name.trim().length > 100) {
    errors.push("Full name cannot exceed 100 characters.");
  }

  if (!data.email || data.email.trim() === "") {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Please provide a valid email.");
  } else if (data.email.trim().length > 120) {
    errors.push("Email cannot exceed 120 characters.");
  }

  if (
    data.role_id === undefined ||
    data.role_id === null ||
    data.role_id === ""
  ) {
    errors.push("Role is required.");
  } else if (!Number.isInteger(Number(data.role_id))) {
    errors.push("Role ID must be a valid number.");
  }

  if (
    data.is_active === undefined ||
    data.is_active === null ||
    data.is_active === ""
  ) {
    errors.push("User status is required.");
  } else if (
    data.is_active !== true &&
    data.is_active !== false &&
    data.is_active !== 0 &&
    data.is_active !== 1 &&
    data.is_active !== "0" &&
    data.is_active !== "1"
  ) {
    errors.push("User status must be true or false.");
  }

  return errors;
};


export const changePasswordValidator = (data) => {
  const errors = [];

  if (!data.oldPassword) {
    errors.push("Current password is required.");
  }

  if (!data.newPassword) {
    errors.push("New password is required.");
  } else if (data.newPassword.length < 6) {
    errors.push("New password must be at least 6 characters long.");
  }

  if (!data.confirmPassword) {
    errors.push("Confirm password is required.");
  } else if (data.newPassword !== data.confirmPassword) {
    errors.push("New password and confirm password do not match.");
  }

  return errors;
};

export const updateOwnProfileValidator = (data) => {
  const errors = [];

  if (!data.full_name || !data.full_name.trim()) {
    errors.push("Full name is required.");
  } else if (data.full_name.trim().length > 100) {
    errors.push("Full name must not exceed 100 characters.");
  }

  if (!data.email || !data.email.trim()) {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("Please enter a valid email address.");
  } else if (data.email.trim().length > 120) {
    errors.push("Email must not exceed 120 characters.");
  }

  return errors;
};
