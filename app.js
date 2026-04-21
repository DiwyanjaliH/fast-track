// Import the functions you need from the SDKs you need
import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDiwMhvCQJ1qVRXpH4lK3QqdOsH_fQII9k",
  authDomain: "assignment-upload-1e612.firebaseapp.com",
  projectId: "assignment-upload-1e612",
  storageBucket: "assignment-upload-1e612.firebasestorage.app",
  messagingSenderId: "226241554666",
  appId: "1:226241554666:web:9714a587310d480cb44f93",
  measurementId: "G-L7RTKC8FJ9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const form = document.getElementById("uploadForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const indexNo = document.getElementById("indexNo").value;
    const fileInput = document.getElementById("file");
    const file = fileInput.files[0];

if (!file) {
  alert("Please select a file!");
  return;
}

// ✅ Check file type (.zip only)
const fileName = file.name.toLowerCase();

if (!fileName.endsWith(".zip")) {
  alert("Only .zip files are allowed!");
  fileInput.value = ""; // clear selection
  return;
}
    if (!indexNo || !file) {
      alert("All fields required!");
      return;
    }

    const storageRef = ref(storage, `assignments/${indexNo}/${file.name}`);

    const uploadTask = uploadBytesResumable(storageRef, file);

uploadTask.on(
  "state_changed",
  (snapshot) => {
    const progress =
      (snapshot.bytesTransferred / snapshot.totalBytes) * 100;

    document.getElementById("progressBar").style.width = progress + "%";
    document.getElementById("progressText").innerText =
      Math.round(progress) + "%";
  },

  (error) => {
    alert("Upload failed!");
    console.error(error);
  },

  async () => {
    const url = await getDownloadURL(uploadTask.snapshot.ref);

    await addDoc(collection(db, "submissions"), {
      indexNo,
      fileUrl: url,
      fileName: file.name,
      submittedAt: new Date()
    });

    alert("Upload complete!");
  }
);
    const url = await getDownloadURL(storageRef);

    await addDoc(collection(db, "submissions"), {
      indexNo,
      fileUrl: url,
      fileName: file.name,
      submittedAt: new Date()
    });

    alert("Uploaded successfully!");
    form.reset();
  });
}

const table = document.getElementById("data");

if (table) {
  const q = query(collection(db, "submissions"), orderBy("submittedAt", "desc"));

  onSnapshot(q, (snapshot) => {
    table.innerHTML = "";

    snapshot.forEach(doc => {
      const d = doc.data();

      table.innerHTML += `
        <tr>
          <td>${d.indexNo}</td>
          <td><a href="${d.fileUrl}" target="_blank">Download</a></td>
          <td>${new Date(d.submittedAt.seconds * 1000).toLocaleString()}</td>
        </tr>
      `;
    });
  });
}