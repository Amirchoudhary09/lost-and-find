import { useState, useEffect } from "react";
import { api } from "../config";
import noImage from "../assets/no-image.png";
import axios from "axios";

export default function Itemcard(props) {
  const [image, setImage] = useState(noImage);
  useEffect(() => {
    if (props.image) {
      axios
        .get(`${api}/files/${props.image}`)
        .then((res) => {
          setImage(`${api}/files/${props.image}`);
        })
        .catch((error) => {
          setImage(noImage);
        });
    } else {
      setImage(noImage);
    }
  }, [props.image]);

  const tagStyle = {
    position: "absolute",
    top: "10px",
    right: "10px",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "black",
    backgroundColor: props.itemType === "lost" ? "#ff4d4d" : "#4daf50",
    zIndex: 5,
  };

  return (
    <a href={"/find/details/" + props.id} data-aos="fade-up" style={{ position: "relative", textDecoration: "none" }}>
      {props.itemType && (
        <span style={tagStyle}>
          {props.itemType}
        </span>
      )}
      <div className="card">
        <div className="card-img">
          <img src={image} alt="" />
        </div>
        <div className="card-desc">
          <h2>{props.title}</h2>
          <p>{props.description}</p>
        </div>
      </div>
    </a>
  );
}
