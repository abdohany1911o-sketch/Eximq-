import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Trash2,
  FileText,
  GraduationCap,
  Clock,
  Search,
  LogOut,
  BookOpen,
  Plus,
  Edit,
  Save,
  X
} from 'lucide-react';

import type { User, Booking } from '../types';

interface AdminDashboardProps {
  onCreateUser: () => void;
}

export default function AdminDashboard({
  onCreateUser
}: AdminDashboardProps) {

  const {
    currentUser,
    logout,
    getUsers,
    deleteUser,
    updateUser
  } = useAuth();

  const {
    bookings,
    deleteBooking,
    getBookingCounts
  } = useBookings();

  const navigate = useNavigate();

  const [tab, setTab] = useState<'bookings' | 'users'>('bookings');

  const [search, setSearch] = useState('');

  const [filterDate, setFilterDate] = useState('');

  const [counts, setCounts] =
    useState<Record<string, number>>({});

  const [editingUser, setEditingUser] =
    useState<User | null>(null);

  const [editName, setEditName] = useState('');

  const [editPassword, setEditPassword] =
    useState('');

  useEffect(() => {
    setCounts(getBookingCounts());
  }, [bookings, getBookingCounts]);

  const users = getUsers().filter(
    (u: User) => u.role === 'user'
  );

  const filteredBookings = bookings.filter(
    (b: Booking) => {

      const matchDate = filterDate
        ? b.bookingDate === filterDate
        : true;

      const matchSearch = search
        ? (
            b.userName.includes(search) ||
            b.college.includes(search)
          )
        : true;

      return matchDate && matchSearch;
    }
  );

  const stats = {
    total: bookings.length,

    today: bookings.filter(
      (b: Booking) =>
        b.bookingDate ===
        new Date().toISOString().split('T')[0]
    ).length,

    fullDays: Object.values(counts).filter(
      (c: number) => c >= 10
    ).length,
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const fullDays = Object.entries(counts)
    .filter(([_, c]) => c >= 10)
    .sort(([a], [b]) => a.localeCompare(b));

  const startEdit = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditPassword(user.password);
  };

  const saveEdit = () => {

    if (!editingUser) return;

    updateUser(
      editingUser.id,
      editName,
      editPassword
    );

    setEditingUser(null);
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      dir="rtl"
    >

      <header className="bg-white shadow-md sticky top-0 z-50">

        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>

            <h1 className="text-lg font-bold text-gray-800">
              Eximq
            </h1>

          </div>

          <button
            onClick={handleLogout}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5 text-red-500" />
          </button>

        </div>

      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">
                إجمالي الحجوزات
              </p>

              <p className="text-3xl font-bold text-gray-800">
                {stats.total}
              </p>
            </div>

            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">
                حجوزات اليوم
              </p>

              <p className="text-3xl font-bold text-gray-800">
                {stats.today}
              </p>
            </div>

            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">
                المستخدمين
              </p>

              <p className="text-3xl font-bold text-gray-800">
                {users.length}
              </p>
            </div>

            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>

        </div>

        <div className="flex gap-2 mb-6">

          <button
            onClick={() => setTab('bookings')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              tab === 'bookings'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700'
            }`}
          >
            الحجوزات
          </button>

          <button
            onClick={() => setTab('users')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              tab === 'users'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700'
            }`}
          >
            المستخدمين
          </button>

          <button
            onClick={onCreateUser}
            className="flex-1 py-3 rounded-xl font-semibold text-sm bg-green-600 text-white hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            إضافة مستخدم
          </button>

        </div>

        {tab === 'users' && (

          <div className="bg-white rounded-xl shadow-md overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="border-b border-gray-100">

                    <th className="text-right py-3 px-4">
                      الاسم
                    </th>

                    <th className="text-right py-3 px-4">
                      البريد
                    </th>

                    <th className="text-right py-3 px-4">
                      الباسورد
                    </th>

                    <th className="text-right py-3 px-4">
                      الإجراءات
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {users.map((user: User) => (

                    <tr
                      key={user.id}
                      className="border-b border-gray-50"
                    >

                      <td className="py-3 px-4">
                        {editingUser?.id === user.id ? (
                          <input
                            value={editName}
                            onChange={(e) =>
                              setEditName(e.target.value)
                            }
                            className="border rounded-lg px-3 py-2 w-full"
                          />
                        ) : (
                          user.name
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {user.email}
                      </td>

                      <td className="py-3 px-4">
                        {editingUser?.id === user.id ? (
                          <input
                            value={editPassword}
                            onChange={(e) =>
                              setEditPassword(e.target.value)
                            }
                            className="border rounded-lg px-3 py-2 w-full"
                          />
                        ) : (
                          user.password
                        )}
                      </td>

                      <td className="py-3 px-4">

                        <div className="flex items-center gap-2">

                          {editingUser?.id === user.id ? (
                            <>
                              <button
                                onClick={saveEdit}
                                className="p-2 bg-green-100 rounded-lg text-green-600"
                              >
                                <Save className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() =>
                                  setEditingUser(null)
                                }
                                className="p-2 bg-gray-100 rounded-lg text-gray-600"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() =>
                                startEdit(user)
                              }
                              className="p-2 bg-blue-100 rounded-lg text-blue-600"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  'حذف المستخدم؟'
                                )
                              ) {
                                deleteUser(user.id);
                              }
                            }}
                            className="p-2 bg-red-100 rounded-lg text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}