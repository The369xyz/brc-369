const scriptElement = document.querySelector("script[id]");
const root_incription_id =
  "2de5096dacbd98a5b6aa4fead3eafd91fc0a6d5f8dc0a91a05d6f97cb48282e2i0";
const idValue = parseInt(scriptElement.getAttribute("id"), 10);
const ins_OrdJS = "";
window.onload = async function () {
  await loadScript(`/content/${ins_OrdJS}`);
  const ord = new OrdJS("");
  const inscription_id_main = await ord.getExactChild(root_incription_id, 0);
  const inscription_id_first_child_main = await ord.getExactChild(
    inscription_id_main,
    0
  );
  const inscription_id_config = await ord.getLastChildren(
    inscription_id_first_child_main
  );
  await loadScript(`/content/${inscription_id_config}`);
  await loadAllJsList(config.scripts);
  await handler(idValue, config, inscription_id_main);
};
function loadScript(url, isModule = false) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = isModule ? "module" : "text/javascript";
    script.src = url;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}
async function loadAllJsList(jsList) {
  try {
    const scriptPromises = jsList.map((jsUrl) => loadScript(jsUrl));
    await Promise.all(scriptPromises);
  } catch (error) {
    console.error("Error loading one of the scripts:", error);
    throw error;
  }
}
