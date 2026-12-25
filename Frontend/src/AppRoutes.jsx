import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Home from "./features/Post/pages/Home";
import CreatePost from "./features/Post/pages/CreatePost";
import Profile from "./features/Post/pages/Profile";
import Reels from "./features/Post/pages/Reels";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/create-post" element={<CreatePost />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/profile/:username" element={<Profile />} />
      <Route path="/reels" element={<Reels />} />
    </Routes>
  );
};

export default AppRoutes;
