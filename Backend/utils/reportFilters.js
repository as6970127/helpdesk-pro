export const getReportTicketFilter = (req) => {
  const { id, role } = req.user;

  if (role === "Admin") {
    return {
      clause: "",
      values: [],
    };
  }

  if (role === "Support Agent") {
    return {
      clause: `
        AND (
          t.created_by = ?
          OR t.assigned_to = ?
          OR t.assigned_by = ?
          OR t.assigned_to IS NULL
        )
      `,
      values: [id, id, id],
    };
  }

  if (role === "Employee") {
    return {
      clause: `
        AND (
          t.created_by = ?
          OR t.assigned_to = ?
        )
      `,
      values: [id, id],
    };
  }

  return {
    clause: "AND 1 = 0",
    values: [],
  };
};
