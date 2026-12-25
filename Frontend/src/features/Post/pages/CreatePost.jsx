import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/createForm.scss";

const apiBaseUrl =
  import.meta.env.VITE_API_URL || "https://instagram-project-d9hf.onrender.com";

const CreatePost = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setError("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setError("Choose a photo before sharing.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("caption", caption);

    try {
      await axios.post(`${apiBaseUrl}/api/post`, formData, {
        withCredentials: true,
      });
      navigate("/home");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not share your post.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="create-page">
      <div className="create-post">
        <header className="create-post-header">
          <button
            type="button"
            onClick={() => navigate("/home")}
            aria-label="Close create post"
          >
            <i className="ri-close-line" />
          </button>
          <h1>Create new post</h1>
          <button
            className="share-button"
            type="submit"
            form="create-post-form"
            disabled={isSubmitting || !selectedFile}
          >
            {isSubmitting ? "Sharing..." : "Share"}
          </button>
        </header>

        <form id="create-post-form" onSubmit={handleSubmit}>
          <button
            className="image-picker"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Selected preview" />
            ) : (
              <>
                <i className="ri-image-add-line" />
                <strong>Drag photos and videos here</strong>
                <span>Choose from device</span>
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            className="hidden-file-input"
            type="file"
            name="image"
            accept="image/*"
            onChange={handleFileChange}
          />
          <textarea
            name="caption"
            id="caption"
            value={caption}
            maxLength={2200}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write a caption..."
            aria-label="Post caption"
          />
          <div className="caption-count">{caption.length}/2,200</div>
          {error && (
            <p className="create-error" role="alert">
              {error}
            </p>
          )}
        </form>
      </div>
    </main>
  );
};

export default CreatePost;
