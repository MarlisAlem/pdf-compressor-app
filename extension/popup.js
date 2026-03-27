const fileInput = document.getElementById("fileInput");
const compressBtn = document.getElementById("compressBtn");
const resetBtn = document.getElementById("resetBtn");
const status = document.getElementById("status");

compressBtn.addEventListener("click", async () => {
  if (!fileInput.files.length) {
    alert("Select files first!");
    return;
  }

  const files = Array.from(fileInput.files);
  const formData = new FormData();

  files.forEach(file => {
    formData.append("files", file);
  });

  status.innerText = "Compressing...";

  try {
    const res = await fetch("http://localhost:5000/compress", {
      method: "POST",
      body: formData
    });

    if (!res.ok) throw new Error("Compression failed");

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "squeezeit-files.zip";
    a.click();

    status.innerText = "Done! Download started.";
  } catch (err) {
    console.error(err);
    status.innerText = "Error compressing files.";
  }
});

resetBtn.addEventListener("click", () => {
  fileInput.value = "";
  status.innerText = "";
});