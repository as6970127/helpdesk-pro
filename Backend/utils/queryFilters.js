export const buildSearchFilter = (search, searchColumns) => {
  if (!search || searchColumns.length === 0) {
    return {
      clause: "",
      values: [],
    };
  }

  const conditions = searchColumns.map((column) => `${column} LIKE ?`);

  const values = searchColumns.map(() => `%${search}%`);

  return {
    clause: `(${conditions.join(" OR ")})`,
    values,
  };
};

export const buildExactFilters = (filters = {}) => {
  const conditions = [];
  const values = [];

  Object.entries(filters).forEach(([column, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      conditions.push(`${column} = ?`);
      values.push(value);
    }
  });

  return {
    clause: conditions.join(" AND "),
    values,
  };
};

export const combineFilters = (filters = []) => {
  const validFilters = filters.filter((filter) => filter?.clause);

  if (validFilters.length === 0) {
    return {
      clause: "",
      values: [],
    };
  }

  return {
    clause: `WHERE ${validFilters
      .map((filter) => filter.clause)
      .join(" AND ")}`,
    values: validFilters.flatMap((filter) => filter.values),
  };
};
