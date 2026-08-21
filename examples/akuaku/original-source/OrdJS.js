class OrdJS {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.isInitialized = false;
  }
  async init() {
    await this.loadAndUseDependency();
    this.isInitialized = true;
  }
  async loadAndUseDependency() {
    await this.loadScript(
      `/content/a9f6a9b050af3de1a4ce714978c1f2231ba731f1f46731a16d0e411f89308566i0`
    );
    await this.loadScript(
      `/content/fb15f2a6ed1d3031aa214cc12d3fa696508080c0baa194463920c8a79d21aa54i0`,
      true
    );
  }

  getInscriptionId() {
    const inscriptionId = window.location.pathname.split("/").pop();
    return (
      inscriptionId ||
      (console.error("URL does not contain a valid inscription ID."), null)
    );
  }

  async request(endpoint) {
    if (!this.isInitialized) {
      await this.init();
    }
    const response = await fetch(this.baseURL + endpoint);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
  }

  getBlockhash(height = "") {
    const endpoint =
      height !== undefined && height !== ""
        ? `/r/blockhash/${height}`
        : "/r/blockhash";
    return this.request(endpoint);
  }

  getBlockheight() {
    return this.request("/r/blockheight");
  }

  getBlocktime() {
    return this.request("/r/blocktime");
  }

  getChildren(inscriptionId, page = "") {
    const endpoint = `/r/children/${inscriptionId}${page ? `/${page}` : ""}`;
    return this.request(endpoint);
  }

  getMetadata(inscriptionId) {
    return this.request(`/r/metadata/${inscriptionId}`);
  }

  getSatInscriptions(satNumber, page = "", index = "") {
    const endpoint = `/r/sat/${satNumber}${page ? `/${page}` : ""}${
      index ? `/at/${index}` : ""
    }`;
    return this.request(endpoint);
  }

  async getInscriptionContent(inscriptionId) {
    const response = await fetch(this.baseURL + `/content/${inscriptionId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const contentType = response.headers.get("Content-Type");
    const buffer = await response.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    return {
      mime: contentType,
      base64: base64,
    };
  }

  async getSatLastInscription(satNumber) {
    return this.request(`/r/sat/${satNumber}/at/-1`);
  }

  async getSatLastInscriptionContent(satNumber) {
    const lastInscriptionId = await this.getSatLastInscription(satNumber);
    return this.getInscriptionContent(lastInscriptionId.id);
  }

  async getDecodedMetadata(inscriptionId) {
    const encodedMetadata = await this.getMetadata(inscriptionId);
    const buffer = Buffer.from(encodedMetadata, "hex");
    return CBOR.decode(buffer.buffer);
  }

  getInfo(inscriptionId) {
    const endpoint = `/r/inscription/${inscriptionId}`;
    return this.request(endpoint);
  }

  async getLastChildren(inscriptionId) {
    try {
      let lastChildId = null;
      let more = true;
      let page = 0;
      while (more) {
        const children = await this.getChildren(inscriptionId, page);
        if (children.ids && children.ids.length > 0) {
          lastChildId = children.ids[children.ids.length - 1];
          more = children.more;
          page++;
        } else {
          throw new Error("Children array is empty or not available.");
        }
      }

      if (lastChildId) {
        return lastChildId;
      } else {
        throw new Error("No valid child IDs found.");
      }
    } catch (error) {
      console.error("Error getting children or ordId:", error);
      throw new Error("Failed to get ordId.");
    }
  }

  async getExactChild(inscriptionId, childIndex) {
    try {
      let more = true;
      let page = 0;
      let currentIndex = 0;
      while (more) {
        const children = await this.getChildren(inscriptionId, page);

        if (children.ids && children.ids.length > 0) {
          if (currentIndex + children.ids.length > childIndex) {
            const exactChildId = children.ids[childIndex - currentIndex];
            return exactChildId;
          }
          currentIndex += children.ids.length;
          more = children.more;
          page++;
        } else {
          throw new Error("Children array is empty or not available.");
        }
      }
      throw new Error(`Child #${childIndex} not found.`);
    } catch (error) {
      console.error("Error getting exact child ID:", error);
      throw new Error("Failed to get exact child ID.");
    }
  }
  loadScript(url, isModule = false) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      if (isModule) {
        script.type = "module";
      }
      script.src = url;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
}
