import { useState, useEffect, CSSProperties } from "react";
import Navbar from "../components/Navbar";
import CallIcon from "@mui/icons-material/Call";
import EmailIcon from "@mui/icons-material/Email";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../config";
import HashLoader from "react-spinners/HashLoader";
import noimg from "../assets/no-image.png";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "notistack";

function Details() {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState(noimg);
  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const override: CSSProperties = {
    display: "block",
    borderColor: "#fdf004",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%)",
  };

  useEffect(() => {
    setLoading(true);
    setMatchesLoading(true);
    
    // Fetch main item details
    axios
      .get(`${api}/item/${id}`)
      .then((res) => {
        setItem(res.data);
        setLoading(false);
        
        // Fetch matching items
        return axios.get(`${api}/item/${id}/matches`);
      })
      .then((res) => {
        setMatches(res.data.data || []);
        setMatchesLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
        setMatchesLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (item && item.image) {
      axios
        .get(`${api}/files/${item.image}`)
        .then(() => {
          setImage(`${api}/files/${item.image}`);
        })
        .catch(() => {
          setImage(noimg);
        });
    } else {
      setImage(noimg);
    }
  }, [item]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this item post?")) {
      return;
    }
    try {
      await axios.delete(`${api}/item/${id}`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      enqueueSnackbar("Post deleted successfully", { variant: "success" });
      navigate("/find");
    } catch (error) {
      console.error(error);
      enqueueSnackbar(
        error.response?.data?.message || "Could not delete this item",
        { variant: "error" }
      );
    }
  };

  // Helper to determine match badge colors
  const getScoreColor = (score) => {
    if (score >= 70) return "#4daf50"; // Green for high match
    if (score >= 40) return "orange";  // Orange for medium match
    return "gray";                     // Gray for low match
  };

  // Check if current user is owner of the post
  const isOwner = user && item && item.user && (item.user === user._id || item.user._id === user._id);

  return (
    <main id="detailspage">
      <Navbar />
      <section style={{ display: "flex", flexDirection: "column", gap: "40px", padding: "100px 5%" }}>
        {loading ? (
          <HashLoader
            color="#fdf004"
            loading={loading}
            cssOverride={override}
            size={50}
            aria-label="Loading Spinner"
            data-testid="loader"
          />
        ) : !item ? (
          <div style={{ color: "white", textAlign: "center" }}>Item not found.</div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "50px",
              width: "100%",
            }}
          >
            {/* Main Item details card */}
            <div className="details-card" style={{ flex: "1 1 500px", maxWidth: "600px" }}>
              <div className="img-container">
                <img src={image} alt={item.title} />
              </div>

              <div className="action-container" style={{ display: "flex", gap: "10px", justifyContent: "space-between" }}>
                <div style={{ display: "flex", gap: "10px" }}>
                  <a href={`tel:${item.phoneno}`}>
                    <CallIcon /> Call
                  </a>
                  <a href={`mailto:${item.email}`}>
                    <EmailIcon /> Email
                  </a>
                </div>
                {isOwner && (
                  <button
                    onClick={handleDelete}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      backgroundColor: "#ff4d4d",
                      color: "white",
                      border: "none",
                      padding: "8px 15px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "15px",
                    }}
                  >
                    <DeleteIcon /> Delete
                  </button>
                )}
              </div>

              <h1 style={{ color: "orange", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {item.title}
                <span
                  style={{
                    fontSize: "14px",
                    padding: "3px 8px",
                    borderRadius: "4px",
                    backgroundColor: item.itemType === "lost" ? "#ff4d4d" : "#4daf50",
                    color: "black",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                  }}
                >
                  {item.itemType}
                </span>
              </h1>

              <div className="details-container">
                <p>Founder / Finder</p>
                <p>{item.name}</p>
              </div>

              <div className="details-container">
                <p>Category</p>
                <p>{item.category || "Other"}</p>
              </div>

              <div className="details-container">
                <p>Location Tag</p>
                <p>{item.location || "Unknown"}</p>
              </div>

              <div className="details-container desc">
                <p>{item.description}</p>
              </div>
            </div>

            {/* Suggested Matches Panel */}
            <div
              className="matches-panel"
              style={{
                flex: "1 1 350px",
                maxWidth: "500px",
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "16px",
                padding: "25px",
                color: "white",
                height: "fit-content",
              }}
            >
              <h2 style={{ color: "orange", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px", marginBottom: "20px" }}>
                AI-Suggested Matches
              </h2>

              {matchesLoading ? (
                <div style={{ textAlign: "center", padding: "40px" }}>
                  <HashLoader color="orange" size={30} />
                  <p style={{ marginTop: "15px", color: "gray" }}>Running matching algorithm...</p>
                </div>
              ) : matches.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                  {matches.map((match) => (
                    <Link
                      key={match._id}
                      to={`/find/details/${match._id}`}
                      style={{
                        display: "flex",
                        gap: "15px",
                        padding: "12px",
                        background: "rgba(255, 255, 255, 0.05)",
                        borderRadius: "8px",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                        textDecoration: "none",
                        color: "white",
                        transition: "background 0.2s",
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)")}
                    >
                      <div
                        style={{
                          width: "60px",
                          height: "60px",
                          borderRadius: "6px",
                          overflow: "hidden",
                          flexShrink: 0,
                          backgroundColor: "#111",
                        }}
                      >
                        <img
                          src={match.image ? `${api}/files/${match.image}` : noimg}
                          alt=""
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={(e) => (e.target.src = noimg)}
                        />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flexGrow: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <span style={{ fontWeight: "bold", fontSize: "15px", color: "white" }}>
                            {match.title.length > 25 ? match.title.slice(0, 25) + "..." : match.title}
                          </span>
                          <span
                            style={{
                              fontSize: "11px",
                              padding: "2px 5px",
                              borderRadius: "4px",
                              backgroundColor: getScoreColor(match.matchScore),
                              color: "black",
                              fontWeight: "bold",
                            }}
                          >
                            {match.matchScore}% Match
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "gray" }}>
                          <span>Loc: {match.location || "Unknown"}</span>
                          <span style={{ textTransform: "capitalize", color: match.itemType === "lost" ? "#ff4d4d" : "#4daf50" }}>
                            {match.itemType}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div style={{ color: "gray", textAlign: "center", padding: "40px 0" }}>
                  No potential matches found for this item yet.
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Details;
