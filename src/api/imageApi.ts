import axiosClient from "./axiosClient";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UploadToken {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  uploadUrl: string;
  folder?: string; // Backend may include folder in signature
}

export const imageApi = {
  // Get presigned upload token for Cloudinary
  getUploadToken: async (): Promise<UploadToken> => {
    const response = await axiosClient.get<ApiResponse<UploadToken>>(
      "/upload-token"
    );
    return response.data.data;
  },

  // Upload image to Cloudinary using presigned token
  uploadToCloudinary: async (
    file: File,
    uploadToken: UploadToken
  ): Promise<{ publicId: string; url: string }> => {
    const formData = new FormData();
    console.log("Upload token:", uploadToken);

    formData.append("file", file);
    formData.append("api_key", uploadToken.apiKey);
    formData.append("timestamp", uploadToken.timestamp.toString());
    formData.append("signature", uploadToken.signature);

    // Include folder if provided (required if signature was generated with folder)
    formData.append("folder", uploadToken.folder ?? "books");

    const response = await fetch(uploadToken.uploadUrl, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Cloudinary error:", errorData);
      throw new Error("Failed to upload image to Cloudinary");
    }

    const data = await response.json();
    console.log("Cloudinary response:", data);
    return {
      publicId: data.public_id,
      url: data.secure_url,
    };
  },
};

export default imageApi;
