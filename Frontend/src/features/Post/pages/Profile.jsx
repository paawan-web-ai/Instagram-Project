import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import Sidebar from "../components/SideBar/Sidebar";
import { useAuth } from "../../auth/hooks/useAuth";
import "./Profile.scss";

const fallbackAvatar = "https://i.pravatar.cc/240?img=12";
const apiBaseUrl =
  import.meta.env.VITE_API_URL || "https://instagram-project-d9hf.onrender.com";

const Profile = () => {
  const { username: usernameParam } = useParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("posts");
  const [profileData, setProfileData] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);
  const [relationshipMessage, setRelationshipMessage] = useState("");

  const username = usernameParam || user?.username;

  const loadProfile = async () => {
    if (!username) {
      return;
    }

    setIsLoadingProfile(true);
    setProfileError("");

    try {
      const response = await axios.get(
        `${apiBaseUrl}/api/user/profile/${encodeURIComponent(username)}`,
        { withCredentials: true },
      );
      setProfileData(response.data);
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Unable to load this profile.",
      );
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [username]);

  const profile = useMemo(() => {
    const profileUser = profileData?.profile || user || {};
    return {
      username: profileUser.username || username || "username",
      name: profileUser.name || profileUser.username || "Instagram user",
      bio: profileUser.bio || "Share your moments and make them memorable ✨",
      profileImage: profileUser.profileImage || fallbackAvatar,
      posts: profileData?.posts || [],
      followers: profileData?.stats?.followers || 0,
      following: profileData?.stats?.following || 0,
      isSelf: profileData?.isSelf ?? profileUser.username === user?.username,
      isFollowing: profileData?.isFollowing || false,
      followersList: profileData?.followers || [],
      followingList: profileData?.following || [],
    };
  }, [profileData, user, username]);

  const [isFollowing, setIsFollowing] = useState(profile.isFollowing);

  useEffect(() => {
    setIsFollowing(profile.isFollowing);
  }, [profile.isFollowing, profile.username]);

  const tabs = [
    { id: "posts", label: "Posts", icon: "ri-grid-line" },
    { id: "followers", label: "Followers", icon: "ri-group-line" },
    { id: "following", label: "Following", icon: "ri-user-follow-line" },
  ];

  const toggleFollow = async () => {
    if (profile.isSelf || isUpdatingFollow) {
      return;
    }

    const nextFollowingState = !isFollowing;
    setIsFollowing(nextFollowingState);
    setIsUpdatingFollow(true);
    setRelationshipMessage("");

    try {
      const action = nextFollowingState ? "follow" : "unfollow";
      const response = await axios.post(
        `${apiBaseUrl}/api/user/${action}/${encodeURIComponent(profile.username)}`,
        {},
        { withCredentials: true },
      );
      setRelationshipMessage(response.data.message);
      await loadProfile();
    } catch (error) {
      setIsFollowing(!nextFollowingState);
      setRelationshipMessage(
        error.response?.data?.message || "Could not update follow status.",
      );
    } finally {
      setIsUpdatingFollow(false);
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="profile-page">
        <Sidebar />
        <main className="profile-main profile-loading">Loading profile...</main>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="profile-page">
        <Sidebar />
        <main className="profile-main profile-empty">
          <span className="profile-empty-icon">
            <i className="ri-user-unfollow-line" />
          </span>
          <h2>Profile unavailable</h2>
          <p>{profileError}</p>
          <button type="button" onClick={loadProfile}>
            Try again
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Sidebar />
      <main className="profile-main">
        <section className="profile-card">
          <div className="profile-identity">
            <div className="profile-avatar-wrap">
              <img
                src={profile.profileImage}
                alt={`${profile.username} profile`}
              />
              <span className="profile-status" aria-label="Active now" />
            </div>
            <div className="profile-details">
              <div className="profile-title-row">
                <h1>{profile.username}</h1>
                {!profile.isSelf && (
                  <button
                    className={`profile-button ${isFollowing ? "following" : ""}`}
                    type="button"
                    onClick={toggleFollow}
                    disabled={isUpdatingFollow}
                  >
                    {isUpdatingFollow
                      ? "..."
                      : isFollowing
                        ? "Following"
                        : "Follow"}
                  </button>
                )}
                <button
                  className="icon-button"
                  type="button"
                  aria-label="More profile options"
                >
                  <i className="ri-more-line" />
                </button>
              </div>
              <div className="profile-stats">
                <strong>
                  <span>{profile.posts.length}</span> posts
                </strong>
                <button type="button" onClick={() => setActiveTab("followers")}>
                  <span>{profile.followers}</span> followers
                </button>
                <button type="button" onClick={() => setActiveTab("following")}>
                  <span>{profile.following}</span> following
                </button>
              </div>
              <div className="profile-bio">
                <strong>{profile.name}</strong>
                <p>{profile.bio}</p>
                {relationshipMessage && <small>{relationshipMessage}</small>}
              </div>
            </div>
          </div>
        </section>

        <div
          className="profile-tabs"
          role="tablist"
          aria-label="Profile content"
        >
          {tabs.map((tab) => (
            <button
              className={activeTab === tab.id ? "active" : ""}
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <section className="profile-content" aria-live="polite">
          {activeTab === "posts" &&
            (profile.posts.length ? (
              <div className="profile-grid">
                {profile.posts.map((post) => (
                  <img
                    key={post._id || post.id}
                    src={post.imgUrl}
                    alt={post.caption || "Profile post"}
                  />
                ))}
              </div>
            ) : (
              <div className="profile-empty">
                <span className="profile-empty-icon">
                  <i className="ri-camera-line" />
                </span>
                <h2>{profile.isSelf ? "Share photos" : "No posts yet"}</h2>
                <p>
                  {profile.isSelf
                    ? "When you share photos, they will appear on your profile."
                    : `${profile.username} has not shared any photos yet.`}
                </p>
                {profile.isSelf && (
                  <Link to="/create-post">Share your first photo</Link>
                )}
              </div>
            ))}
          {(activeTab === "followers" || activeTab === "following") && (
            <div className="people-list">
              {(activeTab === "followers"
                ? profile.followersList
                : profile.followingList
              ).length ? (
                (activeTab === "followers"
                  ? profile.followersList
                  : profile.followingList
                ).map((person) => (
                  <Link
                    className="person-row"
                    to={`/profile/${person.username}`}
                    key={person.username}
                  >
                    <img src={person.profileImage || fallbackAvatar} alt="" />
                    <span>
                      <strong>{person.username}</strong>
                      <small>{person.bio || "Instagram user"}</small>
                    </span>
                  </Link>
                ))
              ) : (
                <div className="profile-empty compact-empty">
                  <span className="profile-empty-icon">
                    <i className="ri-group-line" />
                  </span>
                  <h2>No {activeTab} yet</h2>
                  <p>
                    {profile.username} has no {activeTab} to show.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Profile;
