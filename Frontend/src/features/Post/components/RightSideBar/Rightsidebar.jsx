import { useEffect, useState } from "react";
import axios from "axios";
import "./RightSideBar.scss";
import { Link } from "react-router-dom";
import { useAuth } from "../../../auth/hooks/useAuth";

const apiBaseUrl =
  import.meta.env.VITE_API_URL || "https://instagram-project-d9hf.onrender.com";

const suggestions = [
  {
    id: 1,
    username: "wanderlust",
    name: "Wanderlust daily",
    avatar: "https://randomuser.me/api/portraits/women/1.jpg",
  },
  {
    id: 2,
    username: "foodie",
    name: "Foodie journal",
    avatar: "https://randomuser.me/api/portraits/men/2.jpg",
  },
  {
    id: 3,
    username: "fitnessguru",
    name: "Fitness guru",
    avatar: "https://randomuser.me/api/portraits/women/3.jpg",
  },
];

const Rightsidebar = () => {
  const { user } = useAuth();
  const [followedUsers, setFollowedUsers] = useState([]);
  const [followError, setFollowError] = useState("");

  useEffect(() => {
    if (!user?.username) {
      return;
    }

    axios
      .get(
        `${apiBaseUrl}/api/user/profile/${encodeURIComponent(user.username)}`,
        { withCredentials: true },
      )
      .then((response) => {
        setFollowedUsers(
          (response.data.following || []).map((person) => person.username),
        );
      })
      .catch(() => {
        setFollowedUsers([]);
      });
  }, [user?.username]);

  const toggleFollow = async (suggestion) => {
    const isFollowing = followedUsers.includes(suggestion.username);
    setFollowError("");
    setFollowedUsers((current) =>
      isFollowing
        ? current.filter((username) => username !== suggestion.username)
        : [...current, suggestion.username],
    );

    try {
      await axios.post(
        `${apiBaseUrl}/api/user/${isFollowing ? "unfollow" : "follow"}/${suggestion.username}`,
        {},
        { withCredentials: true },
      );
    } catch (error) {
      setFollowedUsers((current) =>
        isFollowing
          ? [...current, suggestion.username]
          : current.filter((username) => username !== suggestion.username),
      );
      setFollowError(
        error.response?.data?.message || "Could not update follow status.",
      );
    }
  };

  return (
    <aside className="right-sidebar">
      <div className="user-profile">
        <img
          src={user?.profileImage || "https://i.pravatar.cc/120?img=12"}
          alt=""
        />
        <div>
          <strong>{user?.username || "Loading profile..."}</strong>
          <span>{user?.name || "Welcome back"}</span>
        </div>
        <button type="button">Switch</button>
      </div>

      <div className="suggestions">
        <div className="suggestions-heading">
          <h4>Suggested for you</h4>
          <button type="button">See all</button>
        </div>
        {suggestions.map((suggestion) => {
          const isFollowing = followedUsers.includes(suggestion.username);

          return (
            <div className="suggestion" key={suggestion.id}>
              <Link
                to={`/profile/${encodeURIComponent(suggestion.username)}`}
                className="suggestion-profile-link"
              >
                <img src={suggestion.avatar} alt={suggestion.username} />
                <div className="suggestion-info">
                  <strong>{suggestion.username}</strong>
                  <span>{suggestion.name}</span>
                </div>
              </Link>
              <button
                type="button"
                className={isFollowing ? "following" : ""}
                onClick={() => toggleFollow(suggestion)}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
        {followError && <p className="follow-error">{followError}</p>}
      </div>

      <footer className="sidebar-footer">
        <p>About · Help · Press · API · Jobs · Privacy · Terms</p>
        <p>© 2026 INSTAGRAM FROM META</p>
      </footer>
    </aside>
  );
};

export default Rightsidebar;
