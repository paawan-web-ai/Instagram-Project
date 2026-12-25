const postModel = require("../models/post.model");
const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");
const likeModel = require("../models/like.model");

const imagekit = new ImageKit({
  privateKey: process.env.IMG_PRIVATE_KEY,
});

async function createPostController(req, res) {
  const file = await imagekit.files.upload({
    file: await toFile(Buffer.from(req.file.buffer), "file"),
    fileName: "Test",
    folder: "instagram_Project",
  });

  const post = await postModel.create({
    caption: req.body.caption,
    imgUrl: file.url,
    user: req.user.id,
  });

  return res.status(201).json({
    message: "post created successfully",
    post,
  });
}

async function getPostController(req, res) {
  const username = req.user.username;
  const posts = await postModel
    .find({})
    .sort({ _id: -1 })
    .populate("user", { username: 1, profileImage: 1 })
    .lean();

  const postIds = posts.map((post) => post._id);
  const likeSummary = await likeModel.aggregate([
    { $match: { post: { $in: postIds } } },
    {
      $group: {
        _id: "$post",
        likes: { $sum: 1 },
        users: { $addToSet: "$user" },
      },
    },
  ]);

  const likesByPostId = new Map(
    likeSummary.map((summary) => [summary._id.toString(), summary]),
  );

  const postsWithLikes = posts.map((post) => {
    const summary = likesByPostId.get(post._id.toString());

    return {
      ...post,
      likes: summary?.likes || 0,
      likedByCurrentUser: summary?.users.includes(username) || false,
    };
  });

  return res.status(200).json({
    message: "Post fetched successfully",
    posts: postsWithLikes,
  });
}

async function getPostDetailsController(req, res) {
  const postId = req.params.postId;
  const postDetails = await postModel
    .findById(postId)
    .populate("user", { username: 1, profileImage: 1 })
    .lean();

  if (!postDetails) {
    return res.status(404).json({ message: "Post not found" });
  }

  const likes = await likeModel.countDocuments({ post: postId });

  return res.status(200).json({
    message: "PostDetail fetched successfully",
    postDetails: { ...postDetails, likes },
  });
}

async function likePostController(req, res) {
  const postId = req.params.postId;
  const username = req.user.username;

  const post = await postModel.findById(postId).select("_id");

  if (!post) {
    return res.status(404).json({
      message: "post not found",
    });
  }

  const existingLike = await likeModel.findOne({
    post: postId,
    user: username,
  });

  if (existingLike) {
    await existingLike.deleteOne();

    return res.status(200).json({
      message: "post unliked successfully",
      liked: false,
    });
  }

  await likeModel.create({
    post: postId,
    user: username,
  });

  return res.status(200).json({
    message: "post liked successfully",
    liked: true,
  });
}

module.exports = {
  createPostController,
  getPostController,
  getPostDetailsController,
  likePostController,
};
