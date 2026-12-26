export const getPagination = (query, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);

  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || defaultLimit, 1),
    maxLimit,
  );

  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
  };
};

export const getPaginationData = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
  };
};
