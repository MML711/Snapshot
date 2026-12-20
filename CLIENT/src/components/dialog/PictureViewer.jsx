import Dialog from "./Dialog";

// A picture at full size over a dark backdrop, with an optional caption
// (who shared it and when) along the top.
const PictureViewer = ({ src, label, caption, onClose }) => (
  <Dialog className="viewer" title={caption} label={label} onClose={onClose}>
    <img className="picture" src={src} alt={label} />
  </Dialog>
);

export default PictureViewer;
