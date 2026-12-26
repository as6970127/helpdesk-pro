import { useEffect, useState } from "react";
import { Pencil, Trash2, X, Check } from "lucide-react";
import { useSelector } from "react-redux";


import toast from "react-hot-toast";

import Loader from "../common/Loader.jsx";
import Button from "../common/Button.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import Textarea from "../common/Textarea.jsx";


import {
  getComments,
  updateComment,
  deleteComment,
} from "../../services/CommentService.js";

function CommentList({
  ticketId,
  refreshKey = 0,
  ticketStatus,
  onCommentChanged,
}) {
  const user = useSelector((state) => state.auth.user);

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingComment, setSavingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);

      const response = await getComments(ticketId);

      setComments(response.comments || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load comments.");
    } finally {
      setLoading(false);
    }
  };

  // Start editing the selected comment.
  const handleEditStart = (comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.comment);
  };

  // Cancel the current edit.
  const handleEditCancel = () => {
    setEditingCommentId(null);
    setEditingText("");
  };

  // Save the edited comment.
  const handleEditSave = async (commentId) => {
    if (!editingText.trim()) {
      toast.error("Comment cannot be empty.");
      return;
    }

    try {
      setSavingComment(true);

      const response = await updateComment(commentId, editingText.trim());

      toast.success(response.message || "Comment updated successfully.");

      setEditingCommentId(null);
      setEditingText("");

      // Refresh comments and related ticket activity.
      onCommentChanged?.();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update comment.");
    } finally {
      setSavingComment(false);
    }
  };

  // Open the delete confirmation dialog.
  const handleDeleteStart = (commentId) => {
    setDeletingCommentId(commentId);
    setShowDeleteDialog(true);
  };

  // Delete the selected comment.
  const handleDeleteConfirm = async () => {
    if (!deletingCommentId) return;

    try {
      setSavingComment(true);

      const response = await deleteComment(deletingCommentId);

      toast.success(response.message || "Comment deleted successfully.");

      setShowDeleteDialog(false);
      setDeletingCommentId(null);

      // Refresh comments and related ticket activity.
      onCommentChanged?.();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete comment.");
    } finally {
      setSavingComment(false);
    }
  };

  // Close the delete confirmation dialog.
  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
    setDeletingCommentId(null);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId, refreshKey]);

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <Loader />
      </div>
    );
  }

  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold text-white">Comments</h3>

      {comments.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">No comments yet.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {comments.map((comment) => {
            const isOwnComment = Number(comment.user_id) === Number(user?.id);

            const isEditing = editingCommentId === comment.id;

            const canEdit = isOwnComment && ticketStatus !== "Closed";

            const canDelete =
              user?.role === "Admin" && ticketStatus !== "Closed";

            return (
              <div
                key={comment.id}
                className="rounded-lg border border-slate-800 bg-slate-950/40 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {comment.user_name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {comment.user_role}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-[11px] text-slate-500">
                      {new Date(comment.created_at).toLocaleString()}
                    </p>

                    {!isEditing && (canEdit || canDelete) && (
                      <div className="flex items-center gap-1">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleEditStart(comment)}
                            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            title="Edit comment"
                          >
                            <Pencil size={14} />
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteStart(comment.id)}
                            className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                            title="Delete comment"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-3">
                    <Textarea
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                      rows={3}
                      disabled={savingComment}
                    />

                    <div className="mt-3 flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleEditCancel}
                        disabled={savingComment}
                      >
                        <X size={14} />
                        Cancel
                      </Button>

                      <Button
                        type="button"
                        onClick={() => handleEditSave(comment.id)}
                        disabled={savingComment || !editingText.trim()}
                      >
                        <Check size={14} />
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                    {comment.comment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Comment"
        message="Are you sure you want to delete this comment?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
        loading={savingComment}
      />
    </div>
  );
}

export default CommentList;
