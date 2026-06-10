import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "./firebase";

type CatalogImageKind = "coffee-bags" | "equipment";

export interface UploadedImage {
  imageUrl: string;
  imagePath: string;
}

export async function uploadCatalogImage(file: File, ownerId: string, kind: CatalogImageKind): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "img";
  const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}`;
  const imagePath = `catalogImages/${ownerId}/${kind}/${id}.${extension}`;
  const imageRef = ref(storage, imagePath);

  await uploadBytes(imageRef, file, { contentType: file.type });
  return {
    imageUrl: await getDownloadURL(imageRef),
    imagePath,
  };
}
