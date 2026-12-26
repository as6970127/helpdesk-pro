import api from "./api.js";

// Get all comments for a ticket.
export const getComments = async (ticketId) => {
  const response = await api.get(`/comments/${ticketId}`);
  return response.data;
};

// Add a new comment to a ticket.
export const addComment = async (ticketId, comment) => {
  const response = await api.post(`/comments/${ticketId}`, {
    comment,
  });

  return response.data;
};


// Update the logged-in user's own comment.
export const updateComment = async (commentId, comment) => {
  const response = await api.patch(`/comments/${commentId}`, {
    comment,
  });

  return response.data;
};

// Delete a comment. Only Admin can delete comments.
export const deleteComment = async (commentId) => {
  const response = await api.delete(`/comments/${commentId}`);

  return response.data;
};