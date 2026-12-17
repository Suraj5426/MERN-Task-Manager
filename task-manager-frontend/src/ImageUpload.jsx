
import { useState } from "react";
import axios from "axios";

function ImageUpload({ token }) {
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!image) {
      setMessage("Please select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        "http://localhost:3000/api/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setImageUrl(response.data.imageUrl);
      setMessage(response.data.message);
      setImage(null);
      e.target.reset();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Image upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "10px", marginTop: "20px" }}>
      <h2>Upload Image</h2>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload Image"}
        </button>
      </form>

      {message && <p>{message}</p>}

      {imageUrl && (
        <div>
          <h3>Uploaded Image</h3>
          <img
            src={imageUrl}
            alt="Uploaded"
            style={{ maxWidth: "250px", borderRadius: "8px" }}
          />
        </div>
      )}
    </div>
  );
}

export default ImageUpload;
