import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import { api } from "../config";
import { useAuth } from "../context/AuthContext";

export default function Post() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState("");
  const [itemType, setItemType] = useState("found");
  const [category, setCategory] = useState("Electronics");
  const [location, setLocation] = useState("");
  const [btn, setBtn] = useState(true);

  // Secure Route: Redirect to Login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      enqueueSnackbar("Please login to post an item", { variant: "warning" });
      navigate("/login");
    }
  }, [user, loading, navigate, enqueueSnackbar]);

  // Autofill name and email from authenticated user
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const submitData = async (e) => {
    e.preventDefault();
    if (!name || !phone || !email || !title || !desc || !location) {
      enqueueSnackbar("Please fill all required fields", { variant: "warning" });
      return;
    }

    setBtn(false);
    const formData = new FormData();

    formData.append("name", name);
    formData.append("phoneno", phone);
    formData.append("email", email);
    formData.append("title", title);
    formData.append("description", desc);
    formData.append("file", file);
    formData.append("itemType", itemType);
    formData.append("category", category);
    formData.append("location", location);

    try {
      await axios.post(`${api}/item`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user.token}`,
        },
      });
      enqueueSnackbar("Item Posted Successfully", { variant: "success" });
      navigate("/find");
    } catch (err) {
      console.error(err);
      enqueueSnackbar(err.response?.data?.message || "Error posting item", {
        variant: "error",
      });
      setBtn(true);
    }
  };

  if (loading) {
    return <div style={{ color: "white", textAlign: "center", marginTop: "100px" }}>Loading...</div>;
  }

  return (
    <main id="postItem">
      <Navbar />
      <section>
        <h1 className="lfh1">Post Lost or Found Item</h1>
        <div className="form-container">
          <h2>Please fill all the required fields</h2>
          <form className="form" encType="multipart/form-data" onSubmit={submitData}>
            <div className="input-container" style={{ marginBottom: "20px" }}>
              <label style={{ marginRight: "20px" }}>Post Type:</label>
              <label style={{ marginRight: "15px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="itemType"
                  value="lost"
                  checked={itemType === "lost"}
                  onChange={() => setItemType("lost")}
                  style={{ width: "auto", marginRight: "5px", height: "auto", marginBottom: "0" }}
                />
                Lost Item
              </label>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="radio"
                  name="itemType"
                  value="found"
                  checked={itemType === "found"}
                  onChange={() => setItemType("found")}
                  style={{ width: "auto", marginRight: "5px", height: "auto", marginBottom: "0" }}
                />
                Found Item
              </label>
            </div>

            <div className="input-container">
              <label>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="input-container">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-container">
              <label>Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="input-container">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: "500px",
                  height: "40px",
                  backgroundColor: "black",
                  color: "white",
                  borderColor: "gray",
                  borderRadius: "8px",
                  padding: "0 10px",
                  marginBottom: "20px",
                  fontSize: "15px",
                }}
              >
                <option value="Electronics">Electronics</option>
                <option value="Keys">Keys</option>
                <option value="Documents">Documents</option>
                <option value="Clothing">Clothing</option>
                <option value="Accessories">Accessories</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="input-container">
              <label>Location Tag (e.g., Campus Library, Room 402)</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Where was it lost/found?"
                required
              />
            </div>

            <div className="input-container">
              <label>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Black leather wallet"
                required
              />
            </div>
            <div className="input-container">
              <label>Description</label>
              <textarea
                onChange={(e) => setDesc(e.target.value)}
                value={desc}
                style={{
                  height: "80px",
                  width: "500px",
                  borderRadius: "8px",
                  backgroundColor: "black",
                  color: "white",
                  borderColor: "gray",
                  padding: "10px",
                  marginBottom: "20px",
                }}
                required
              />
            </div>
            <div className="input-container">
              <label>Upload Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files[0])}
                name="file"
                style={{ paddingTop: "5px" }}
              />
            </div>
            <div className="input-container">
              {btn ? (
                <button type="submit" className="submitbtn">
                  Post
                </button>
              ) : (
                <button className="submitbtn" disabled>
                  Posting...
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
