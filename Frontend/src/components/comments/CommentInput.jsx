import { useState } from "react";
import toast from "react-hot-toast";

import Button from "../common/Button.jsx";
import Textarea from "../common/Textarea.jsx";

import { addComment } from "../../services/CommentService.js";

function CommentInput({ ticketId, onCommentAdded, disabled = false}) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (disabled) return;

    if (!comment.trim()) {
      toast.error("Please enter a comment.");
      return;
    }

    try {
      setLoading(true);

      const response = await addComment(ticketId, comment.trim());

      toast.success("Comment added successfully.");

      setComment("");

      onCommentAdded?.(response);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add comment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-lg border border-slate-800 bg-slate-950/40 p-4"
    >
      <Textarea
        label="Add Comment"
        name="comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder={
          disabled
            ? "Comments are disabled for closed tickets."
            : "Write your comment..."
        }
        rows={4}
        disabled={loading || disabled}
      />

      <div className="mt-3 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={ disabled || !comment.trim()}
        >
          Add Comment
        </Button>
      </div>
    </form>
  );
}

export default CommentInput;
