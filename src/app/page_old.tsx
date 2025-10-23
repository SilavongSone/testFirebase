'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type User = {
  id: number;
  name: string;
  age: number;
};

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // ดึงข้อมูลผู้ใช้ทั้งหมด
  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('users').select('*');
    if (error) console.error(error.message);
    else setUsers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // เพิ่มหรือแก้ไขผู้ใช้
  const handleSave = async () => {
    if (!name || age <= 0) return alert('ກະລຸນາໃສ່ Name ແລະ Age ໃຫ້ຖືກຕ້ອງ');

    setLoading(true);

    if (selectedId !== null) {
      // Update
      const { error } = await supabase
        .from('users')
        .update({ name, age })
        .eq('id', selectedId);
      if (error) console.error(error.message);
    } else {
      // Insert
      const { error } = await supabase
        .from('users')
        .insert([{ name, age }]);
      if (error) console.error(error.message);
    }

    setName('');
    setAge(0);
    setSelectedId(null);
    fetchUsers();
    setLoading(false);
  };

  // ลบผู้ใช้
  const handleDelete = async (id: number) => {
    if (!confirm('ທ່ານຕ້ອງການລຶບຜູ້ໃຊ້ນີ້ບໍ?')) return;
    setLoading(true);
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) console.error(error.message);
    fetchUsers();
    setLoading(false);
  };

  // โหลดข้อมูลผู้ใช้ไปยังฟอร์มเพื่อแก้ไข
  const handleEdit = (user: User) => {
    setName(user.name);
    setAge(user.age);
    setSelectedId(user.id);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">🧑‍💻 Supabase CRUD (Public)</h1>

      <div className="mb-4 space-x-2 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 flex-1"
        />
        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(Number(e.target.value))}
          className="border p-2 rounded bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 w-24"
        />
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {selectedId ? 'Update' : 'Add'}
        </button>
      </div>

      {loading && <p>Loading...</p>}

      <table className="w-full border mt-4 border-gray-300 dark:border-gray-700">
        <thead>
          <tr className="bg-gray-200 dark:bg-gray-800">
            <th className="p-2 border border-gray-300 dark:border-gray-700">ID</th>
            <th className="p-2 border border-gray-300 dark:border-gray-700">Name</th>
            <th className="p-2 border border-gray-300 dark:border-gray-700">Age</th>
            <th className="p-2 border border-gray-300 dark:border-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="text-center even:bg-gray-50 dark:even:bg-gray-800">
              <td className="border border-gray-300 dark:border-gray-700 p-2">{user.id}</td>
              <td className="border border-gray-300 dark:border-gray-700 p-2">{user.name}</td>
              <td className="border border-gray-300 dark:border-gray-700 p-2">{user.age}</td>
              <td className="border border-gray-300 dark:border-gray-700 p-2 space-x-2">
                <button
                  onClick={() => handleEdit(user)}
                  className="text-blue-600 dark:text-blue-400 underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(user.id)}
                  className="text-red-600 dark:text-red-400 underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
