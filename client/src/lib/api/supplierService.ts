import axios from "axios";
import type { SupplierUploadResponse, UploadSupplierParams } from "../types";
import { getSupplierUploadUrl } from "../config";

function uploadClient() {
  const baseURL = getSupplierUploadUrl();
  if (!baseURL) {
    throw new Error(
      "Supplier file upload is not configured for this deployment.",
    );
  }
  return axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export const SupplierService = {
  downloadTemplate: async (): Promise<void> => {
    const apiClient = uploadClient();
    const response = await apiClient.get("/templates/supplier-upload", {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "supplier_template.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  uploadFile: async ({
    storeSlug,
    supplierId,
    file,
  }: UploadSupplierParams): Promise<SupplierUploadResponse> => {
    const apiClient = uploadClient();
    const formData = new FormData();
    formData.append("file", file);

    const params = new URLSearchParams();
    params.append("store_slug", storeSlug);
    if (supplierId) {
      params.append("supplier_id", supplierId);
    }

    const response = await apiClient.post<SupplierUploadResponse>(
      `/supplier/upload`,
      formData,
      {
        params: params,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  },

  getUploadStatus: async (uploadId: string): Promise<any> => {
    const apiClient = uploadClient();
    const response = await apiClient.get<any>(
      `/supplier/upload/${uploadId}/status`,
    );
    return response.data;
  },
};
