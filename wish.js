// Pehle wish dikhao, phir apna wish banao
(() => {
  const el = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const friend = (q.get("n") || "").slice(0, 40);
  const DEFAULT = "Aapko aur aapke parivaar ko Happy New Year 2027! Khush rahiye, aage badhte rahiye.";
  el("fromName").textContent = friend || "Manoj Jangra";
  el("fromMsg").textContent = (q.get("m") || "").slice(0, 160) || DEFAULT;
  if (friend) el("fromPhoto").remove();
  else el("fromPhoto").onerror = e => e.target.remove();
  if (el("fromPhoto") && el("fromPhoto").complete && !el("fromPhoto").naturalWidth) el("fromPhoto").remove();
  el("nameBtn").onclick = async () => {
    const name = el("senderName").value.trim();
    if (!name) { el("nameStatus").textContent = "Pehle apna naam likhiye."; return; }
    el("fromName").textContent = name;
    el("fromPhoto")?.remove();
    if (!location.protocol.startsWith("http")) { el("nameStatus").textContent = "Naam badal gaya. Link bhejne ke liye website ko online host karein."; return; }
    const url = location.origin + location.pathname + "?" + new URLSearchParams({ n: name });
    try {
      if (navigator.share) await navigator.share({ title: "Happy New Year 2027", url });
      else { await navigator.clipboard.writeText(url); el("nameStatus").textContent = "Link copy ho gaya!"; }
    } catch (err) { if (err.name !== "AbortError") el("nameStatus").textContent = url; }
  };
  el("closeWelcome").onclick = () => el("welcome").remove();
  el("makeOwn").onclick = () => { el("welcome").remove(); el("creator").classList.remove("hidden"); el("creator").scrollIntoView(); };

  const canvas = el("card"), c = canvas.getContext("2d");
  let file;
  function wrap(text, y) {
    let line = "";
    for (const word of text.split(/\s+/)) {
      if (line && c.measureText(line + " " + word).width > 900) { c.fillText(line, 540, y); y += 56; line = word; }
      else line = line ? line + " " + word : word;
    }
    c.fillText(line, 540, y);
  }
  el("cardForm").onsubmit = async e => {
    e.preventDefault();
    const name = el("myName").value.trim(), msg = el("myMsg").value.trim() || DEFAULT;
    const f = el("myPhoto").files[0];
    let img = null;
    try { if (f) img = await createImageBitmap(f); } catch { el("cardStatus").textContent = "Ye photo nahi khuli, doosri chuniye."; return; }
    c.fillStyle = "#140f1c"; c.fillRect(0, 0, 1080, 1350);
    c.strokeStyle = "#e8c77b"; c.lineWidth = 8; c.strokeRect(30, 30, 1020, 1290);
    c.textAlign = "center"; c.fillStyle = "#f5dfa0"; c.font = "700 72px 'Playfair Display', serif";
    c.fillText("Happy New Year 2027", 540, 150);
    if (img) {
      const s = Math.min(img.width, img.height);
      c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 210, 210, 660, 660);
    }
    c.fillStyle = "#fff"; c.font = "40px 'DM Sans', sans-serif"; wrap(msg, img ? 950 : 500);
    c.fillStyle = "#f5dfa0"; c.font = "700 52px 'Playfair Display', serif"; c.fillText("From " + name, 540, 1270);
    canvas.toBlob(b => { file = new File([b], "wish-2027.png", { type: "image/png" }); el("cardResult").classList.remove("hidden"); el("cardStatus").textContent = ""; });
  };
  el("sendCard").onclick = async () => {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch {}
    } else {
      const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
      el("cardStatus").textContent = "Card download ho gaya, ab WhatsApp par bhej dijiye.";
    }
  };
  el("sendLink").onclick = async () => {
    if (!location.protocol.startsWith("http")) { el("cardStatus").textContent = "Link ke liye website ko pehle online host karna hoga."; return; }
    const url = location.origin + location.pathname + "?" + new URLSearchParams({ n: el("myName").value.trim(), m: el("myMsg").value.trim() });
    try { await navigator.clipboard.writeText(url); el("cardStatus").textContent = "Link copy ho gaya!"; } catch { el("cardStatus").textContent = url; }
  };
})();
