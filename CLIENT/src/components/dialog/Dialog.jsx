import { useContext, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { DarkModeContext } from "../../context/darkModeContext";
import "./dialog.scss";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea, select, [tabindex]:not([tabindex="-1"])';

// A dialog over the page, with a title and a close button. The page dims
// behind it; Escape, the close button or a click beside it closes it. While
// it's open the page behind doesn't scroll and Tab stays inside it; when it
// closes, the focus goes back to where it was. It's drawn in #portal,
// outside the app's frame, so it carries the theme itself.
//
// `title` may be text or a caption (the picture viewer's); `label` names the
// dialog for screen readers when the title isn't text. `className` goes on
// the backdrop, to style one kind of dialog.
const Dialog = ({ title, label, className = "", onClose, children }) => {
  const { darkMode } = useContext(DarkModeContext);
  const card = useRef();

  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    card.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...card.current.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === card.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div className={`theme-${darkMode ? "dark" : "light"}`}>
      <div
        className={`dialogBackdrop ${className}`}
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          ref={card}
          className="dialog"
          role="dialog"
          aria-modal="true"
          aria-label={label || title}
          tabIndex={-1}
          onKeyDown={onKeyDown}
        >
          <header className="dialogHead">
            {title && <h2>{title}</h2>}
            <button type="button" className="dialogClose" onClick={onClose} aria-label="Close" title="Close">
              <CloseRoundedIcon />
            </button>
          </header>
          {children}
        </div>
      </div>
    </div>,
    document.getElementById("portal")
  );
};

export default Dialog;
