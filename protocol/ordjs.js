class OrdJS {
  constructor(baseURL = "") {
    this.baseURL = baseURL.replace(/\/$/, "");
  }

  async request(endpoint) {
    const response = await fetch(`${this.baseURL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`Ord request failed: ${response.status} ${endpoint}`);
    }
    return response.json();
  }

  getChildren(inscriptionId, page = 0) {
    const suffix = page > 0 ? `/${page}` : "";
    return this.request(`/r/children/${inscriptionId}${suffix}`);
  }

  async getExactChild(inscriptionId, childIndex) {
    if (!Number.isInteger(childIndex) || childIndex < 0) {
      throw new TypeError("childIndex must be a non-negative integer");
    }

    let page = 0;
    let offset = 0;

    while (true) {
      const result = await this.getChildren(inscriptionId, page);
      const ids = Array.isArray(result.ids) ? result.ids : [];

      if (childIndex < offset + ids.length) {
        return ids[childIndex - offset];
      }

      if (!result.more) {
        throw new Error(`Child ${childIndex} not found for ${inscriptionId}`);
      }

      offset += ids.length;
      page += 1;
    }
  }

  async getLastChild(inscriptionId) {
    let page = 0;
    let last = null;

    while (true) {
      const result = await this.getChildren(inscriptionId, page);
      const ids = Array.isArray(result.ids) ? result.ids : [];
      if (ids.length) last = ids[ids.length - 1];

      if (!result.more) {
        if (!last) throw new Error(`No children found for ${inscriptionId}`);
        return last;
      }

      page += 1;
    }
  }

  getLastChildren(inscriptionId) {
    return this.getLastChild(inscriptionId);
  }
}

window.OrdJS = OrdJS;
