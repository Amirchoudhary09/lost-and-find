import React, { useState, CSSProperties, useEffect } from "react";
import Itemcard from "../components/ItemCard";
import Navbar from "../components/Navbar";
import axios from "axios";
import { api } from "../config";
import HashLoader from "react-spinners/HashLoader";
import AOS from "aos";
import "aos/dist/aos.css";

function Find() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Filter States
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("");
  const [itemType, setItemType] = useState("all");

  useEffect(() => {
    AOS.init({ duration: 750 });
  }, []);

  const override: CSSProperties = {
    display: "block",
    borderColor: "#fdf004",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%)",
  };

  const fetchItems = () => {
    setLoading(true);
    setLoadError(false);
    axios
      .get(`${api}/item`, {
        params: {
          search: search || undefined,
          category: category !== "all" ? category : undefined,
          location: location || undefined,
          itemType: itemType !== "all" ? itemType : undefined,
        },
      })
      .then((res) => {
        if (!Array.isArray(res.data?.data)) throw new Error("Invalid items response");
        setItems(res.data.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
        setLoadError(true);
        setLoading(false);
      });
  };

  // Fetch immediately when Category or ItemType changes
  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, itemType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setLocation("");
    setItemType("all");
  };

  return (
    <main id="findpage">
      <Navbar />
      <section style={{ paddingTop: "100px" }}>
        <h1 className="lfh1">Lost and Found Items</h1>

        {/* Filter Panel */}
        <div
          className="filter-panel"
          style={{
            maxWidth: "1000px",
            margin: "0 auto 30px auto",
            padding: "20px",
            background: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(10px)",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "white",
          }}
        >
          <form onSubmit={handleSearchSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "15px",
                alignItems: "end",
              }}
            >
              {/* Keyword Search */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={{ marginBottom: "5px", fontSize: "14px", color: "#ccc" }}>Search Keyword</label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g., iPhone, wallet, keys"
                  style={{
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.2)",
                    backgroundColor: "black",
                    color: "white",
                  }}
                />
              </div>

              {/* Location Search */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={{ marginBottom: "5px", fontSize: "14px", color: "#ccc" }}>Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Library, Cafeteria"
                  style={{
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.2)",
                    backgroundColor: "black",
                    color: "white",
                  }}
                />
              </div>

              {/* Category Dropdown */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={{ marginBottom: "5px", fontSize: "14px", color: "#ccc" }}>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.2)",
                    backgroundColor: "black",
                    color: "white",
                    height: "38px",
                  }}
                >
                  <option value="all">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Keys">Keys</option>
                  <option value="Documents">Documents</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Filter Action Buttons */}
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "6px",
                    backgroundColor: "orange",
                    color: "black",
                    border: "none",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  style={{
                    padding: "10px",
                    borderRadius: "6px",
                    backgroundColor: "transparent",
                    color: "white",
                    border: "1px solid rgba(255,255,255,0.2)",
                    cursor: "pointer",
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Item Type Selector Tabs */}
            <div
              style={{
                display: "flex",
                marginTop: "20px",
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                paddingBottom: "10px",
                gap: "20px",
              }}
            >
              {["all", "lost", "found"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setItemType(type)}
                  style={{
                    background: "none",
                    border: "none",
                    color: itemType === type ? "orange" : "#aaa",
                    cursor: "pointer",
                    fontSize: "16px",
                    fontWeight: itemType === type ? "bold" : "normal",
                    padding: "5px 10px",
                    borderBottom: itemType === type ? "2px solid orange" : "none",
                    textTransform: "capitalize",
                  }}
                >
                  {type === "all" ? "All Items" : `${type} Items`}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Items Grid */}
        <div className="item-container" style={{ minHeight: "400px", position: "relative" }}>
          {loading ? (
            <HashLoader
              color="#fdf004"
              loading={loading}
              cssOverride={override}
              size={50}
              aria-label="Loading Spinner"
              data-testid="loader"
            />
          ) : loadError ? (
            <div role="alert">
              Could not load items. <button onClick={fetchItems}>Try again</button>
            </div>
          ) : items.length > 0 ? (
            items.map((findItem, index) => (
              <Itemcard
                key={index}
                id={findItem._id}
                title={findItem.title}
                description={findItem.description}
                image={findItem.image}
                itemType={findItem.itemType}
              />
            ))
          ) : (
            <div style={{ color: "gray", textAlign: "center", width: "100%", padding: "50px 0" }}>
              No items match your search filters. Try adjusting them!
            </div>
          )}

          <div className="extraItem"></div>
          <div className="extraItem"></div>
          <div className="extraItem"></div>
        </div>
      </section>
    </main>
  );
}

export default Find;
