// Pehle wish dikhao, phir apna wish banao
(() => {
  const el = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const friend = (q.get("n") || "").trim().slice(0, 40);
  const customMsg = (q.get("m") || "").trim().slice(0, 160);
  const DEFAULT =
    "Aapko aur aapke parivaar ko Happy New Year 2027! Khush rahiye, aage badhte rahiye.";

  const FALLBACK_PHOTOS = [
    "photos/me.jpg",
    "photos/me.jpeg",
    "photos/me.png",
    "photos/me.webp",
    "photos/photo1.jpg",
    "photos/photo1.png",
  ];

  el("fromName").textContent = friend || "Manoj Jangra";
  el("fromMsg").textContent = customMsg || DEFAULT;

  const fromPhoto = el("fromPhoto");
  if (fromPhoto) {
    let idx = 0;
    const tryNextPhoto = () => {
      if (idx >= FALLBACK_PHOTOS.length) {
        fromPhoto.style.display = "none";
        return;
      }
      const nextSrc = FALLBACK_PHOTOS[idx++];
      if (fromPhoto.getAttribute("src") !== nextSrc) {
        fromPhoto.src = nextSrc;
      }
    };
    fromPhoto.addEventListener("error", tryNextPhoto);
    fromPhoto.addEventListener("load", () => {
      if (fromPhoto.naturalWidth > 0) fromPhoto.style.display = "";
      else tryNextPhoto();
    });
    if (!fromPhoto.getAttribute("src")) tryNextPhoto();
  }

  el("nameBtn").onclick = async () => {
    const name = el("senderName").value.trim();
    if (!name) {
      el("nameStatus").textContent = "Pehle apna naam likhiye.";
      return;
    }
    el("fromName").textContent = name;
    if (!location.protocol.startsWith("http")) {
      el("nameStatus").textContent =
        "Naam badal gaya. Link bhejne ke liye website ko online host karein.";
      return;
    }
    const params = new URLSearchParams({ n: name });
    if (customMsg) params.set("m", customMsg);
    const url = `${location.origin}${location.pathname}?${params.toString()}`;
    try {
      if (navigator.share)
        await navigator.share({ title: "Happy New Year 2027", url });
      else {
        await navigator.clipboard.writeText(url);
        el("nameStatus").textContent = "Link copy ho gaya!";
      }
    } catch (err) {
      if (err.name !== "AbortError") el("nameStatus").textContent = url;
    }
  };

  el("closeWelcome").onclick = () => el("welcome").remove();
  el("makeOwn").onclick = () => {
    el("welcome").remove();
    el("creator").classList.remove("hidden");
    el("creator").scrollIntoView();
  };

  const canvas = el("card");
  const c = canvas.getContext("2d");
  let file;

  function wrap(text, y) {
    let line = "";
    for (const word of text.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && c.measureText(test).width > 900) {
        c.fillText(line, 540, y);
        y += 56;
        line = word;
      } else {
        line = test;
      }
    }
    c.fillText(line, 540, y);
  }

  el("cardForm").onsubmit = async (e) => {
    e.preventDefault();
    const name = el("myName").value.trim();
    const msg = el("myMsg").value.trim() || DEFAULT;
    const f = el("myPhoto").files[0];
    let img = null;

    if (f) {
      try {
        img = await createImageBitmap(f);
      } catch {
        el("cardStatus").textContent = "Ye photo nahi khuli, doosri chuniye.";
        return;
      }
    }

    c.fillStyle = "#140f1c";
    c.fillRect(0, 0, 1080, 1350);
    c.strokeStyle = "#e8c77b";
    c.lineWidth = 8;
    c.strokeRect(30, 30, 1020, 1290);
    c.textAlign = "center";
    c.fillStyle = "#f5dfa0";
    c.font = "700 72px 'Playfair Display', serif";
    c.fillText("Happy New Year 2027", 540, 150);

    if (img) {
      const s = Math.min(img.width, img.height);
      c.drawImage(
        img,
        (img.width - s) / 2,
        (img.height - s) / 2,
        s,
        s,
        210,
        210,
        660,
        660,
      );
    }

    c.fillStyle = "#fff";
    c.font = "40px 'DM Sans', sans-serif";
    wrap(msg, img ? 950 : 500);
    c.fillStyle = "#f5dfa0";
    c.font = "700 52px 'Playfair Display', serif";
    c.fillText("From " + name, 540, 1270);

    canvas.toBlob((b) => {
      if (!b) return;
      file = new File([b], "wish-2027.png", { type: "image/png" });
      el("cardResult").classList.remove("hidden");
      el("cardStatus").textContent = "";
    });
  };

  el("sendCard").onclick = async () => {
    if (!file) return;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch {}
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      el("cardStatus").textContent =
        "Card download ho gaya, ab WhatsApp par bhej dijiye.";
    }
  };

  el("sendLink").onclick = async () => {
    if (!location.protocol.startsWith("http")) {
      el("cardStatus").textContent =
        "Link ke liye website ko pehle online host karna hoga.";
      return;
    }
    const url = `${location.origin}${location.pathname}?${new URLSearchParams({
      n: el("myName").value.trim(),
      m: el("myMsg").value.trim(),
    })}`;
    try {
      await navigator.clipboard.writeText(url);
      el("cardStatus").textContent = "Link copy ho gaya!";
    } catch {
      el("cardStatus").textContent = url;
    }
  };
})();
