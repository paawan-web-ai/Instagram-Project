import { useEffect, useState } from "react";
import "./Topstories.scss";

const stories = [
  {
    username: "your_story",
    label: "Your story",
    image:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
    isOwn: true,
  },
  {
    username: "travelwithme",
    label: "Travel with me",
    image:
      "https://plus.unsplash.com/premium_photo-1671656349218-5218444643d8?w=600&auto=format&fit=crop&q=80",
  },
  {
    username: "dailybites",
    label: "Daily bites",
    image:
      "https://images.unsplash.com/photo-1777827839146-d634aee2c991?w=600&auto=format&fit=crop&q=80",
  },
  {
    username: "theoutdoorlife",
    label: "The outdoor life",
    image:
      "https://plus.unsplash.com/premium_photo-1690407617542-2f210cf20d7e?w=600&auto=format&fit=crop&q=80",
  },
  {
    username: "sophia",
    label: "Sophia",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80",
  },
  {
    username: "alexandra",
    label: "Alexandra",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
  },
];

const Topstories = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [seenStories, setSeenStories] = useState([]);

  useEffect(() => {
    if (activeIndex === null) {
      return undefined;
    }

    const closeWithEscape = (event) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      }
    };

    document.addEventListener("keydown", closeWithEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeWithEscape);
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  const openStory = (index) => {
    setActiveIndex(index);
    setSeenStories((current) =>
      current.includes(index) ? current : [...current, index],
    );
  };

  const moveToStory = (direction) => {
    setActiveIndex((current) => {
      if (current === null) {
        return current;
      }

      const nextIndex = current + direction;
      if (nextIndex < 0 || nextIndex >= stories.length) {
        return current;
      }

      setSeenStories((seen) =>
        seen.includes(nextIndex) ? seen : [...seen, nextIndex],
      );
      return nextIndex;
    });
  };

  const activeStory = activeIndex === null ? null : stories[activeIndex];

  return (
    <section className="top-stories" aria-label="Stories">
      <div className="stories-heading">
        <h2>Stories</h2>
        <button type="button" onClick={() => openStory(0)}>
          Watch all
        </button>
      </div>

      <div className="all-stories">
        {stories.map((story, index) => (
          <button
            className={`story ${seenStories.includes(index) ? "is-seen" : ""}`}
            key={story.username}
            type="button"
            onClick={() => openStory(index)}
            aria-label={`Open ${story.label}`}
          >
            <span className="story-ring">
              <img src={story.image} alt="" />
              {story.isOwn && <span className="story-add">+</span>}
            </span>
            <span className="story-name">{story.username}</span>
          </button>
        ))}
      </div>

      {activeStory && (
        <div
          className="story-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeStory.label} story`}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="story-viewer-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="story-progress" aria-hidden="true">
              {stories.map((story, index) => (
                <span
                  className={index <= activeIndex ? "is-complete" : ""}
                  key={story.username}
                />
              ))}
            </div>

            <header className="story-viewer-header">
              <img src={activeStory.image} alt="" />
              <strong>{activeStory.label}</strong>
              <button
                type="button"
                className="story-close"
                onClick={() => setActiveIndex(null)}
                aria-label="Close story"
              >
                <i className="ri-close-line" />
              </button>
            </header>

            <img className="story-viewer-image" src={activeStory.image} alt="" />

            <button
              type="button"
              className="story-next story-next-left"
              onClick={() => moveToStory(-1)}
              disabled={activeIndex === 0}
              aria-label="Previous story"
            >
              <i className="ri-arrow-left-s-line" />
            </button>
            <button
              type="button"
              className="story-next story-next-right"
              onClick={() => moveToStory(1)}
              disabled={activeIndex === stories.length - 1}
              aria-label="Next story"
            >
              <i className="ri-arrow-right-s-line" />
            </button>

            <div className="story-reply">
              <input type="text" placeholder="Reply to story..." aria-label="Reply to story" />
              <button type="button" aria-label="Send reply">
                <i className="ri-send-plane-fill" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Topstories;
