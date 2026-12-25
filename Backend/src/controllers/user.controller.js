const followModel = require("../models/follow.model");
const userModel = require("../models/user.model");
const postModel = require("../models/post.model");

const ACTIVE_FOLLOW_STATUSES = ["pending", "accepted"];

function getUsernameFromRequest(req) {
  return String(req.user?.username || "").trim();
}

function getUsernameFromParams(req) {
  return decodeURIComponent(String(req.params.username || "")).trim();
}

async function followUserController(req, res) {
  const followerUsername = getUsernameFromRequest(req);
  const followeeUsername = getUsernameFromParams(req);

  if (!followerUsername) {
    return res.status(401).json({ message: "Authenticated username is missing" });
  }

  const followee = await userModel.findOne({ username: followeeUsername });

  if (!followee) {
    return res.status(404).json({
      message: "User you are trying to follow does not exist",
    });
  }

  if (followeeUsername === followerUsername) {
    return res.status(400).json({
      message: "You cannot follow yourself",
    });
  }

  const existingFollow = await followModel.findOne({
    follower: followerUsername,
    followee: followeeUsername,
  });

  if (existingFollow) {
    existingFollow.status = "accepted";
    await existingFollow.save();

    return res.status(200).json({
      message: `You are already following ${followeeUsername}`,
      followRecord: existingFollow,
    });
  }

  const followRecord = await followModel.create({
    follower: followerUsername,
    followee: followeeUsername,
    status: "accepted",
  });

  return res.status(201).json({
    message: `You are now following ${followeeUsername}`,
    followRecord,
  });
}

async function unfollowUserController(req, res) {
  const followerUsername = getUsernameFromRequest(req);
  const followeeUsername = getUsernameFromParams(req);

  const result = await followModel.deleteMany({
    follower: followerUsername,
    followee: followeeUsername,
  });

  return res.status(200).json({
    message: result.deletedCount
      ? `You have unfollowed ${followeeUsername}`
      : `You are not following ${followeeUsername}`,
    unfollowed: result.deletedCount > 0,
  });
}

async function getProfileController(req, res) {
  const username = getUsernameFromParams(req);
  const currentUsername = getUsernameFromRequest(req);

  const profileUser = await userModel
    .findOne({ username })
    .select("username bio profileImage")
    .lean();

  if (!profileUser) {
    return res.status(404).json({ message: "Profile not found" });
  }

  const [posts, followerRecords, followingRecords] = await Promise.all([
    postModel
      .find({ user: profileUser._id })
      .select("caption imgUrl")
      .sort({ _id: -1 })
      .lean(),
    followModel
      .find({
        followee: username,
        status: { $in: ACTIVE_FOLLOW_STATUSES },
      })
      .select("follower followee status createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    followModel
      .find({
        follower: username,
        status: { $in: ACTIVE_FOLLOW_STATUSES },
      })
      .select("follower followee status createdAt")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const followerUsernames = followerRecords.map((record) => record.follower);
  const followingUsernames = followingRecords.map((record) => record.followee);
  const relatedUsernames = [...new Set([...followerUsernames, ...followingUsernames])];
  const relatedUsers = await userModel
    .find({ username: { $in: relatedUsernames } })
    .select("username profileImage bio")
    .lean();
  const usersByUsername = new Map(
    relatedUsers.map((relatedUser) => [relatedUser.username, relatedUser]),
  );

  const followers = followerUsernames
    .map((follower) => usersByUsername.get(follower))
    .filter(Boolean);
  const following = followingUsernames
    .map((followee) => usersByUsername.get(followee))
    .filter(Boolean);

  return res.status(200).json({
    profile: profileUser,
    stats: {
      posts: posts.length,
      followers: followerRecords.length,
      following: followingRecords.length,
    },
    posts,
    followers,
    following,
    isSelf: currentUsername === username,
    isFollowing: followerUsernames.includes(currentUsername),
  });
}

async function getPendingController(req, res) {
  const followeeUsername = getUsernameFromRequest(req);
  const pendingRequest = await followModel.find({
    followee: followeeUsername,
    status: "pending",
  });

  return res.status(200).json({
    message: "Pending follow requests fetched successfully",
    follow: pendingRequest,
  });
}

async function acceptRequestController(req, res) {
  const requestId = req.params.requestId;
  const followRequest = await followModel.findById(requestId);

  if (!followRequest) {
    return res.status(404).json({ message: "Follow request not found" });
  }

  followRequest.status = "accepted";
  await followRequest.save();

  return res.status(200).json({
    message: "Follow request accepted",
    follow: followRequest,
  });
}

async function rejectRequestController(req, res) {
  const requestId = req.params.requestId;
  const followRequest = await followModel.findById(requestId);

  if (!followRequest) {
    return res.status(404).json({ message: "Follow request not found" });
  }

  await followModel.findByIdAndDelete(followRequest._id);

  return res.status(200).json({
    message: "Follow request rejected",
    follow: followRequest,
  });
}

module.exports = {
  followUserController,
  unfollowUserController,
  getProfileController,
  getPendingController,
  acceptRequestController,
  rejectRequestController,
};
