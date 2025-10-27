"use client";

import { db, storage } from "../../lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useEffect, useState } from "react";

type User = {
  id: string;
  name: string;
  age: number;
  job: string;
};

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState("");
  const [updateName, setUpdateName] = useState("");
  const [updateAge, setUpdateAge] = useState("");
  const [updateJob, setUpdateJob] = useState("");
  const [deleteId, setDeleteId] = useState("");

  // 🔹 state สำหรับเพิ่ม user ใหม่
  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState("");
  const [newJob, setNewJob] = useState("");

  // 🔹 state สำหรับอัพโหลดรูปภาพ
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");

  const usersRef = collection(db, "users");

  // ✅ เพิ่มผู้ใช้ใหม่จาก input
  const handleAddUser = async () => {
    if (!newName || !newAge || !newJob) {
      alert("Please fill in all fields!");
      return;
    }

    await addDoc(usersRef, {
      name: newName,
      age: Number(newAge),
      job: newJob,
    });

    // ล้างช่อง input
    setNewName("");
    setNewAge("");
    setNewJob("");

    fetchUsers();
  };

  // ✅ ดึงข้อมูลทั้งหมดจาก Firestore
  const fetchUsers = async () => {
    const snapshot = await getDocs(usersRef);
    const data = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as User[];
    setUsers(data);
  };

  // ✅ อัปเดตข้อมูลผู้ใช้
  const handleUpdate = async () => {
    if (!userId) return alert("Please provide a User ID");
    const userDoc = doc(db, "users", userId);
    await updateDoc(userDoc, {
      name: updateName,
      age: Number(updateAge),
      job: updateJob,
    });
    fetchUsers();
  };

  // ✅ ลบผู้ใช้
  const handleDelete = async (id?: string) => {
    const targetId = id || deleteId;
    if (!targetId) return alert("Please provide a User ID");
    const userDoc = doc(db, "users", targetId);
    await deleteDoc(userDoc);
    fetchUsers();
  };

  // ✅ อัพโหลดรูปภาพ
  // ✅ อัพโหลดรูปภาพ with error handling
  async function handleUpload(file: File) {
    const fileRef = ref(storage, `images/${Date.now()}-${file.name}`);
    const snapshot = await uploadBytes(fileRef, file);
    const url = await getDownloadURL(snapshot.ref);
    console.log("Uploaded and available at:", url);
    setImageUrl(url);
  }

  const defaultImageUrl =
    "https://firebasestorage.googleapis.com/v0/b/fir-project-e4071.firebasestorage.app/o/premium_photo-1694819488591-a43907d1c5cc.jpeg?alt=media&token=5910ad38-adac-4e6d-920f-10148366b795&#39";

  // ✅ โหลดข้อมูลครั้งแรก
  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <main className="p-6 space-y-6 max-w-xl mx-auto bg-white dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      <h1 className="text-2xl font-bold">🔥 Firebase CRUD & Image Upload</h1>

      {/* 📤 Image Upload Section */}
      <div className="space-y-2 border border-blue-200 dark:border-blue-800 p-4 rounded bg-blue-50 dark:bg-blue-950">
        <h2 className="font-semibold text-lg">📤 Upload Image</h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded"
        />
        <button
          onClick={() => file && handleUpload(file)}
          className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Upload Image
        </button>

        {imageUrl && (
          <div className="pt-4">
            <h3 className="font-semibold">✅ Uploaded Image:</h3>
            <img
              src={imageUrl}
              alt="Uploaded"
              className="w-64 mt-2 rounded shadow"
            />
            <a
              href={imageUrl}
              target="_blank"
              className="block mt-2 text-blue-500 dark:text-blue-400 underline"
            >
              Download Link
            </a>
          </div>
        )}
      </div>

      {/* 🔹 Add User Section */}
      <div className="space-y-2 border border-green-200 dark:border-green-800 p-4 rounded bg-green-50 dark:bg-green-950">
        <h2 className="font-semibold text-lg">➕ Add New User</h2>
        <input
          type="text"
          placeholder="Name"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <input
          type="number"
          placeholder="Age"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={newAge}
          onChange={(e) => setNewAge(e.target.value)}
        />
        <input
          type="text"
          placeholder="Job"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={newJob}
          onChange={(e) => setNewJob(e.target.value)}
        />
        <button
          onClick={handleAddUser}
          className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-4 py-2 rounded"
        >
          ✅ Add User
        </button>
      </div>

      {/* 📋 Users List */}
      <div className="border border-gray-300 dark:border-gray-700 p-4 rounded bg-gray-50 dark:bg-gray-800">
        <h2 className="font-semibold text-lg mb-3">📋 Current Users:</h2>
        <ul className="list-disc pl-5 space-y-2">
          {users.map((user) => (
            <li key={user.id}>
              <span>
                {user.name} - Age: {user.age} - Job: {user.job} (ID: {user.id})
              </span>
              <div className="mt-1">
                <button
                  className="bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 text-white px-3 py-1 rounded mr-2"
                  onClick={() => {
                    setUserId(user.id);
                    setUpdateName(user.name);
                    setUpdateAge(String(user.age));
                    setUpdateJob(user.job);
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white px-3 py-1 rounded"
                  onClick={() => handleDelete(user.id)}
                >
                  ❌ Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* 🖼️ Default Image */}
      <div className="text-center border border-gray-300 dark:border-gray-700 p-4 rounded bg-white dark:bg-gray-800">
        <h3 className="font-semibold mb-2">🏛️ Patuxai Monument</h3>
        <img
          src={defaultImageUrl}
          alt="Patuxai Monument"
          style={{ width: "400px", borderRadius: "8px", margin: "0 auto" }}
        />
      </div>

      {/* ✏️ Update Section */}
      <div className="space-y-2 border border-yellow-200 dark:border-yellow-800 p-4 rounded bg-yellow-50 dark:bg-yellow-950">
        <h2 className="font-semibold text-lg">✏️ Update User by ID</h2>
        <input
          type="text"
          placeholder="User ID"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        />
        <input
          type="text"
          placeholder="New Name"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={updateName}
          onChange={(e) => setUpdateName(e.target.value)}
        />
        <input
          type="number"
          placeholder="New Age"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={updateAge}
          onChange={(e) => setUpdateAge(e.target.value)}
        />
        <input
          type="text"
          placeholder="New Job"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={updateJob}
          onChange={(e) => setUpdateJob(e.target.value)}
        />
        <button
          onClick={handleUpdate}
          className="bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 text-white px-4 py-2 rounded"
        >
          🔄 Update User
        </button>
      </div>

      {/* ❌ Delete Section */}
      <div className="space-y-2 border border-red-200 dark:border-red-800 p-4 rounded bg-red-50 dark:bg-red-950">
        <h2 className="font-semibold text-lg">❌ Delete User (By ID)</h2>
        <input
          type="text"
          placeholder="User ID"
          className="border border-gray-300 dark:border-gray-600 p-2 w-full rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          value={deleteId}
          onChange={(e) => setDeleteId(e.target.value)}
        />
        <button
          onClick={() => handleDelete()}
          className="bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 text-white px-4 py-2 rounded"
        >
          🗑️ Delete User
        </button>
      </div>
    </main>
  );
}
