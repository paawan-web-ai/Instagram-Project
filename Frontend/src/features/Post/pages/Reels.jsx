import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/SideBar/Sidebar";
import "./Reels.scss";

const reelLibrary = [
  {
    id: "reel-flower",
    username: "nature.daily",
    caption: "A little moment of calm 🌼",
    song: "Original audio · nature.daily",
    avatar: "https://i.pravatar.cc/100?img=32",
    video: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
  {
    id: "reel-blazes",
    username: "city.frames",
    caption: "Golden hour looks better from here ✨",
    song: "Sunset drive · city.frames",
    avatar: "https://i.pravatar.cc/100?img=11",
    video: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  },
  {
    id: "reel-escapes",
    username: "weekend.roamer",
    caption: "Pack light, go far, make memories.",
    song: "Weekend mood · weekend.roamer",
    avatar: "https://i.pravatar.cc/100?img=47",
    video: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  },
  {
    id: "reel-fun",
    username: "good.vibes.only",
    caption: "This is your sign to have more fun today 🕺",
    song: "Good vibes · good.vibes.only",
    avatar: "https://i.pravatar.cc/100?img=5",
    video: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  },
  {
    id: "reel-surfing",
    username: "ocean.stories",
    caption: "Chasing waves and leaving worries behind 🌊",
    song: "Ocean eyes · ocean.stories",
    avatar: "https://i.pravatar.cc/100?img=49",
    video: "https://storage.googleapis.com/gtv-videos-bucket/sample/SubSurfing.mp4",
  },
];

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
};

const Reels = () => {
  const [reels, setReels] = useState(() => shuffle(reelLibrary));
  const [likedReels, setLikedReels] = useState([]);
  const [savedReels, setSavedReels] = useState([]);
  const [muted, setMuted] = useState(true);
  const [activeComments, setActiveComments] = useState(null);
  const [comments, setComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const reelRefs = useRef(new Map());

  useEffect(() => {
    const videos = [...reelRefs.current.values()];
    if (!videos.length) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
            videos.forEach((video) => {
              if (video !== entry.target) {
                video.pause();
              }
            });
            entry.target.play().catch(() => undefined);
          }
        });
      },
      { threshold: [0.65] },
    );

    videos.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  }, [reels]);

  const randomizeReels = () => {
    setReels(shuffle(reelLibrary));
    setLikedReels([]);
    setSavedReels([]);
    setActiveComments(null);
  };

  const toggleLike = (reelId) => {
    setLikedReels((current) =>
      current.includes(reelId)
        ? current.filter((id) => id !== reelId)
        : [...current, reelId],
    );
  };

  const toggleSave = (reelId) => {
    setSavedReels((current) =>
      current.includes(reelId)
        ? current.filter((id) => id !== reelId)
        : [...current, reelId],
    );
  };

  const submitComment = (event, reelId) => {
    event.preventDefault();
    const draft = commentDrafts[reelId]?.trim();
    if (!draft) {
      return;
    }

    setComments((current) => ({
      ...current,
      [reelId]: [...(current[reelId] || []), draft],
    }));
    setCommentDrafts((current) => ({ ...current, [reelId]: "" }));
  };

  return (
    <div className="reels-page">
      <Sidebar />
      <main className="reels-main">
        <header className="reels-header">
          <div>
            <span className="reels-eyebrow">Discover</span>
            <h1>Reels</h1>
          </div>
          <button className="random-reels-button" type="button" onClick={randomizeReels}>
            <i className="ri-shuffle-line" /> Randomize
          </button>
        </header>

        <div className="reels-feed" aria-label="Random reels">
          {reels.map((reel) => {
            const isLiked = likedReels.includes(reel.id);
            const isSaved = savedReels.includes(reel.id);
            const reelComments = comments[reel.id] || [];

            return (
              <article className="reel-card" key={reel.id}>
                <video
                  ref={(video) => {
                    if (video) {
                      reelRefs.current.set(reel.id, video);
                    } else {
                      reelRefs.current.delete(reel.id);
                    }
                  }}
                  className="reel-video"
                  src={reel.video}
                  poster="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=80"
                  loop
                  muted={muted}
                  playsInline
                  preload="metadata"
                  onClick={(event) => {
                    if (event.currentTarget.paused) {
                      event.currentTarget.play().catch(() => undefined);
                    } else {
                      event.currentTarget.pause();
                    }
                  }}
                  aria-label={`${reel.username} reel`}
                />

                <div className="reel-gradient" />
                <div className="reel-caption">
                  <Link className="reel-author" to={`/profile/${reel.username}`}>
                    <img src={reel.avatar} alt="" />
                    <strong>{reel.username}</strong>
                    <span>· Follow</span>
                  </Link>
                  <p>{reel.caption}</p>
                  <div className="reel-audio">
                    <i className="ri-music-2-line" /> {reel.song}
                  </div>
                </div>

                <div className="reel-actions">
                  <button
                    className={isLiked ? "is-liked" : ""}
                    type="button"
                    onClick={() => toggleLike(reel.id)}
                    aria-label={isLiked ? "Unlike reel" : "Like reel"}
                  >
                    <i className={isLiked ? "ri-heart-3-fill" : "ri-heart-3-line"} />
                    <span>{isLiked ? "Liked" : "Like"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveComments((current) => current === reel.id ? null : reel.id)}
                    aria-label="Comment on reel"
                  >
                    <i className="ri-chat-3-line" />
                    <span>{reelComments.length || "Comment"}</span>
                  </button>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(window.location.href)} aria-label="Share reel">
                    <i className="ri-send-plane-line" />
                    <span>Share</span>
                  </button>
                  <button
                    className={isSaved ? "is-saved" : ""}
                    type="button"
                    onClick={() => toggleSave(reel.id)}
                    aria-label={isSaved ? "Unsave reel" : "Save reel"}
                  >
                    <i className={isSaved ? "ri-bookmark-fill" : "ri-bookmark-line"} />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </button>
                </div>

                <button className="reel-mute" type="button" onClick={() => setMuted((current) => !current)} aria-label={muted ? "Unmute reels" : "Mute reels"}>
                  <i className={muted ? "ri-volume-mute-line" : "ri-volume-up-line"} />
                </button>

                {activeComments === reel.id && (
                  <div className="reel-comments">
                    {reelComments.map((comment, index) => (
                      <p key={`${comment}-${index}`}><strong>You</strong> {comment}</p>
                    ))}
                    <form onSubmit={(event) => submitComment(event, reel.id)}>
                      <input
                        type="text"
                        value={commentDrafts[reel.id] || ""}
                        onChange={(event) => setCommentDrafts((current) => ({ ...current, [reel.id]: event.target.value }))}
                        placeholder="Add a comment..."
                        aria-label="Add a comment"
                      />
                      <button type="submit">Post</button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Reels;
