/**
 * EduVault API Client Layer
 * Handles communication with the Node.js / Express backend
 */

const API = {
  baseUrl: window.location.origin,

  /**
   * Fetch list of files with optional filters
   * @param {Object} params - { category, search, subject, semester, branch, year, sort }
   */
  async getFiles(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val && val !== 'all') {
        query.append(key, val);
      }
    });

    const response = await fetch(`${this.baseUrl}/api/files?${query.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch files: ${response.statusText}`);
    }
    return await response.json();
  },

  /**
   * Fetch summary statistics
   */
  async getStats() {
    const response = await fetch(`${this.baseUrl}/api/files/stats`);
    if (!response.ok) {
      throw new Error(`Failed to fetch statistics: ${response.statusText}`);
    }
    return await response.json();
  },

  /**
   * Fetch single file metadata
   * @param {string} id
   */
  async getFileById(id) {
    const response = await fetch(`${this.baseUrl}/api/files/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }
    return await response.json();
  },

  /**
   * Upload file with progress tracking
   * @param {FormData} formData
   * @param {Function} onProgress - Callback with percentage
   */
  uploadFile(formData, onProgress = () => {}) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.baseUrl}/api/files/upload`);

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      });

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve(data);
          } catch (err) {
            reject(new Error('Invalid JSON response from server'));
          }
        } else {
          try {
            const errData = JSON.parse(xhr.responseText);
            reject(new Error(errData.message || 'Upload failed'));
          } catch (e) {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => reject(new Error('Network error during file upload'));
      xhr.send(formData);
    });
  },

  /**
   * Delete file by ID
   * @param {string} id
   */
  async deleteFile(id) {
    const response = await fetch(`${this.baseUrl}/api/files/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || 'Failed to delete file');
    }
    return await response.json();
  },

  /**
   * Get direct view / inline streaming URL
   * @param {string} id
   */
  getViewUrl(id) {
    return `${this.baseUrl}/api/files/${id}/view`;
  },

  /**
   * Get direct attachment download URL
   * @param {string} id
   */
  getDownloadUrl(id) {
    return `${this.baseUrl}/api/files/${id}/download`;
  }
};

window.API = API;
