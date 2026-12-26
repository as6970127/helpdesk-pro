export const required = (value, fieldName) => {
  if (value === undefined || value === null || String(value).trim() === "") {
    return `${fieldName} is required`;
  }

  return null;
};

export const validEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Invalid email address";
  }

  return null;
};

export const minLength = (value, fieldName, length) => {
  if (String(value).length < length) {
    return `${fieldName} must be at least ${length} characters`;
  }

  return null;
};
