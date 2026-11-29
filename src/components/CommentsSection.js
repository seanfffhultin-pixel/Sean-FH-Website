import { useCallback, useEffect, useState } from "react";
import "./CommentsSection.css";

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL?.replace(/\/$/, "");
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
const commentsReady = Boolean(supabaseUrl && supabaseKey);

async function requestComments(path, options = {}) {
  return fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: supabaseKey,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

export default function CommentsSection({ context, title = "Comments" }) {
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState(commentsReady ? "Loading comments…" : "Comments will be available when the site is connected to its database.");
  const [sending, setSending] = useState(false);

  const loadComments = useCallback(async () => {
    if (!commentsReady) return;
    try {
      const response = await requestComments(`comments?select=id,name,body,created_at&context=eq.${encodeURIComponent(context)}&order=created_at.desc`);
      if (!response.ok) throw new Error("Could not load comments");
      setComments(await response.json());
      setStatus("");
    } catch {
      setStatus("Comments could not be loaded. Please try again later.");
    }
  }, [context]);

  useEffect(() => { loadComments(); }, [loadComments]);

  const submitComment = async (event) => {
    event.preventDefault();
    if (!body.trim() || sending || !commentsReady) return;
    setSending(true);
    setStatus("");
    try {
      const response = await requestComments("comments", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ context, name: name.trim() || "Guest", body: body.trim() }),
      });
      if (!response.ok) throw new Error("Could not post comment");
      setBody("");
      setStatus("Your comment has been posted.");
      await loadComments();
    } catch {
      setStatus("Your comment could not be posted. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="comments-section" aria-labelledby={`comments-title-${context}`}>
      <div className="comments-heading">
        <h2 id={`comments-title-${context}`}>{title}</h2>
        {commentsReady && <span>{comments.length} {comments.length === 1 ? "comment" : "comments"}</span>}
      </div>
      <form className="comments-form" onSubmit={submitComment}>
        <label>Name <span>(optional)</span><input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} placeholder="Your name" disabled={!commentsReady} /></label>
        <label>Your comment<textarea value={body} maxLength={2000} required onChange={(event) => setBody(event.target.value)} placeholder="Add to the conversation…" disabled={!commentsReady} /></label>
        <div className="comments-form-footer"><small>{body.length}/2000</small><button className="btn" type="submit" disabled={!commentsReady || sending || !body.trim()}>{sending ? "Posting…" : "Post comment"}</button></div>
      </form>
      {status && <p className="comments-status" role="status">{status}</p>}
      {comments.length > 0 && <ol className="comments-list">{comments.map((comment) => <li key={comment.id}><div><strong>{comment.name}</strong><time dateTime={comment.created_at}>{new Date(comment.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time></div><p>{comment.body}</p></li>)}</ol>}
    </section>
  );
}
