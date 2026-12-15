import { useEffect, useState } from "react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuid } from "uuid";
import { storage } from "../firebase";
import defaultAvatar from "../assets/default-avatar.svg";
import defaultCover from "../assets/default-cover.svg";
import { UserError } from "./errors";

// The same limits as the Firebase Storage rules, so a bad file is caught
// before uploading instead of being refused by Firebase.
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// For the accept attribute of file inputs.
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");

// A message explaining what's wrong with the file, or null if it's fine.
export const checkImage = (file) => {
  if (!IMAGE_TYPES.includes(file.type)) {
    return "Images must be PNG, JPEG, GIF or WebP";
  }
  if (file.size >= MAX_IMAGE_BYTES) return "Images must be under 10 MB";
  return null;
};

// Uploads an image to a Storage folder under a random name, and resolves to
// its download URL once the upload has finished.
export const uploadImage = async (file, folder) => {
  const problem = checkImage(file);
  if (problem) throw new UserError(problem);

  const storageRef = ref(storage, `${folder}/${uuid()}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
};

// A preview URL for a chosen file, released again when the file changes or
// the component unmounts.
export const useObjectUrl = (file) => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
};

// Pictures are optional. These fall back to neutral defaults.
export const avatarOf = (url) => url || defaultAvatar;
export const coverOf = (url) => url || defaultCover;
