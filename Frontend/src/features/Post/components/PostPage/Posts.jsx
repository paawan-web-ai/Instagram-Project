import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Posts.scss";

const apiBaseUrl =
  import.meta.env.VITE_API_URL || "https://instagram-project-4i59.onrender.com";

const getPostId = (post) => post._id || post.id;

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [likedPosts, setLikedPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeMenu, setActiveMenu] = useState(null);
  const [openComments, setOpenComments] = useState(null);
  const [comments, setComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [toast, setToast] = useState("");

  const getPosts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(`${apiBaseUrl}/api/post`, {
        withCredentials: true,
      });
      const loadedPosts = response.data.posts || [];
      setPosts(loadedPosts);
      setLikedPosts(
        loadedPosts
          .filter((post) => post.likedByCurrentUser)
          .map((post) => getPostId(post)),
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your feed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPosts();
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const toggleLike = async (post) => {
    const postId = getPostId(post);
    if (!postId) {
      return;
    }

    const isLiked = likedPosts.includes(postId);
    const nextLiked = !isLiked;

    setLikedPosts((current) =>
      nextLiked ? [...current, postId] : current.filter((id) => id !== postId),
    );
    setPosts((current) =>
      current.map((item) =>
        getPostId(item) === postId
          ? {
              ...item,
              likes: Math.max(0, (item.likes || 0) + (nextLiked ? 1 : -1)),
            }
          : item,
      ),
    );

    try {
      const response = await axios.post(
        `${apiBaseUrl}/api/post/like/${postId}`,
        {},
        { withCredentials: true },
      );
      const { liked } = response.data;

      if (typeof liked === "boolean" && liked !== nextLiked) {
        setLikedPosts((current) =>
          liked ? [...new Set([...current, postId])] : current.filter((id) => id !== postId),
        );
      }
    } catch (requestError) {
      setLikedPosts((current) =>
        isLiked ? [...current, postId] : current.filter((id) => id !== postId),
      );
      setPosts((current) =>
        current.map((item) =>
          getPostId(item) === postId
            ? {
                ...item,
                likes: Math.max(0, (item.likes || 0) + (isLiked ? 1 : -1)),
              }
            : item,
        ),
      );
      setToast(requestError.response?.data?.message || "Could not update this like.");
    }
  };

  const toggleSave = (postId) => {
    const isSaved = savedPosts.includes(postId);
    setSavedPosts((current) =>
      isSaved ? current.filter((id) => id !== postId) : [...current, postId],
    );
    setToast(isSaved ? "Removed from saved posts" : "Saved to your collection");
  };

  const toggleComments = (postId) => {
    setOpenComments((current) => (current === postId ? null : postId));
  };

  const submitComment = (event, postId) => {
    event.preventDefault();
    const draft = commentDrafts[postId]?.trim();
    if (!draft) {
      return;
    }

    setComments((current) => ({
      ...current,
      [postId]: [...(current[postId] || []), draft],
    }));
    setCommentDrafts((current) => ({ ...current, [postId]: "" }));
  };

  const copyPostLink = async (postId) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
      setToast("Post link copied");
    } catch {
      setToast("Link is ready to share");
    }
    setActiveMenu(null);
  };

  if (loading) {
    return (
      <section className="posts posts-state" aria-live="polite">
        <div className="feed-skeleton" aria-label="Loading posts" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="posts posts-state" role="alert">
        <div className="empty-feed">
          <i className="ri-wifi-off-line" />
          <h2>Feed unavailable</h2>
          <p>{error}</p>
          <button type="button" onClick={getPosts}>Try again</button>
        </div>
      </section>
    );
  }

  return (
    <section className="posts" aria-label="Your feed">
      {posts.length === 0 ? (
        <div className="empty-feed">
          <i className="ri-image-line" />
          <h2>Your feed is quiet</h2>
          <p>Create your first post and share a moment with your friends.</p>
        </div>
      ) : (
        posts.map((post) => {
          const postId = getPostId(post);
          const user = post.user || {};
          const isLiked = likedPosts.includes(postId);
          const isSaved = savedPosts.includes(postId);
          const postComments = comments[postId] || [];
          const profilePath = user.username
            ? `/profile/${encodeURIComponent(user.username)}`
            : "/profile";

          return (
            <article className="post" key={postId}>
              <header className="post-header">
                <img
                  className="post-avatar"
                  src={user.profileImage || "https://i.pravatar.cc/100?img=12"}
                  alt=""
                />
                <div className="post-author">
                  <Link to={profilePath}>
                    <strong>{user.username || "instagram_user"}</strong>
                  </Link>
                  <span>Suggested for you</span>
                </div>
                <div className="post-menu-wrap">
                  <button
                    className="post-more"
                    type="button"
                    aria-label="More options"
                    aria-expanded={activeMenu === postId}
                    onClick={() => setActiveMenu((current) => current === postId ? null : postId)}
                  >
                    <i className="ri-more-fill" />
                  </button>
                  {activeMenu === postId && (
                    <div className="post-menu">
                      <button type="button" onClick={() => copyPostLink(postId)}>
                        <i className="ri-link" /> Copy link
                      </button>
                      <button type="button" onClick={() => setActiveMenu(null)}>
                        <i className="ri-eye-off-line" /> Not interested
                      </button>
                    </div>
                  )}
                </div>
              </header>

              <div className="post-media-wrap">
                <img
                  className="post-image"
                  src={post.imgUrl}
                  alt={`${user.username || "User"}'s post: ${post.caption || ""}`}
                  onDoubleClick={() => toggleLike(post)}
                />
                {isLiked && <i className="ri-heart-3-fill double-tap-heart" aria-hidden="true" />}
              </div>

              <div className="post-actions">
                <div className="post-actions-left">
                  <button
                    className={isLiked ? "is-liked" : ""}
                    type="button"
                    aria-label={isLiked ? "Unlike post" : "Like post"}
                    aria-pressed={isLiked}
                    onClick={() => toggleLike(post)}
                  >
                    <i className={isLiked ? "ri-heart-3-fill" : "ri-heart-3-line"} />
                  </button>
                  <button
                    type="button"
                    aria-label="Comment on post"
                    onClick={() => toggleComments(postId)}
                  >
                    <i className="ri-chat-3-line" />
                  </button>
                  <button type="button" aria-label="Share post" onClick={() => copyPostLink(postId)}>
                    <i className="ri-send-plane-line" />
                  </button>
                </div>
                <button
                  className={`save-button ${isSaved ? "is-saved" : ""}`}
                  type="button"
                  aria-label={isSaved ? "Unsave post" : "Save post"}
                  aria-pressed={isSaved}
                  onClick={() => toggleSave(postId)}
                >
                  <i className={isSaved ? "ri-bookmark-fill" : "ri-bookmark-line"} />
                </button>
              </div>

              <div className="post-content">
                <strong>{post.likes || 0} {post.likes === 1 ? "like" : "likes"}</strong>
                <p>
                  <strong>{user.username || "instagram_user"}</strong>{" "}
                  {post.caption}
                </p>
                <button className="comments-button" type="button" onClick={() => toggleComments(postId)}>
                  {postComments.length ? `View all ${postComments.length} comments` : "Add a comment..."}
                </button>

                {openComments === postId && (
                  <div className="comments-panel">
                    {postComments.map((comment, index) => (
                      <p key={`${comment}-${index}`}><strong>You</strong> {comment}</p>
                    ))}
                    <form onSubmit={(event) => submitComment(event, postId)}>
                      <input
                        type="text"
                        value={commentDrafts[postId] || ""}
                        onChange={(event) => setCommentDrafts((current) => ({ ...current, [postId]: event.target.value }))}
                        placeholder="Add a comment..."
                        aria-label="Add a comment"
                      />
                      <button type="submit" disabled={!commentDrafts[postId]?.trim()}>Post</button>
                    </form>
                  </div>
                )}
              </div>
            </article>
          );
        })
      )}

      {toast && <div className="feed-toast" role="status">{toast}</div>}
    </section>
  );
};

export default Posts;
