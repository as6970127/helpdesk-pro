
export const generateCode = (prefix, id, digits = 3) => {
  return `${prefix}${String(id).padStart(digits, "0")}`;
};
