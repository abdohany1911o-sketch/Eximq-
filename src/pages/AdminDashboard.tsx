import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Trash2, FileText, GraduationCap,
  Clock, Search, LogOut, BookOpen, Plus, XCircle
} from 'lucide-react';
import type { User, Booking } from '../types';

interface AdminDashboardProps {
  onCreateUser: () => void;
}

export default function AdminDashboard({ onCreateUser }: AdminDashboardProps) {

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

  const [tab, setTab] = useState<'bookings' | 'users' | 'admins'>('bookings');
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');

  useEffect(() => {
    setCounts(getBookingCounts());
  }, [bookings, getBookingCounts]);

  const users = getUsers().filter((u: User) => u.role === 'user');
  const admins = getUsers().filter((u: User) => u.role === 'admin');

  const filteredBookings = bookings.filter((b: Booking) => {
    const matchDate = filterDate ? b.bookingDate === filterDate : true;

    const matchSearch = search
      ? (b.userName.includes(search) || b.college.includes(search))
      : true;

    return matchDate && matchSearch;
  });

  const stats = {
    total: bookings.length,

    today: bookings.filter(
      (b: Booking) =>
        b.bookingDate === new Date().toISOString().split('T')[0]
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

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">

      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">

        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold text-gray-800 leading-tight">
                Eximq
              </h1>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="hidden sm:flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">

              <GraduationCap className="w-4 h-4 text-blue-600" />

              <span className="text-blue-700 font-medium text-sm">
                {currentUser?.college}
              </span>

              <span className="text-gray-400">|</span>

              <span className="text-gray-700 text-sm">
                {currentUser?.name}
              </span>

              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                مدير
              </span>

            </div>

            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 text-red-500" />
            </button>

          </div>
        </div>

        {/* Mobile */}
        <div className="sm:hidden bg-blue-50 border-t border-blue-100 px-4 py-2">

          <div className="flex items-center gap-2">

            <GraduationCap className="w-4 h-4 text-blue-600" />

            <span className="text-blue-700 font-medium text-sm">
              {currentUser?.college}
            </span>

            <span className="text-gray-400">|</span>

            <span className="text-gray-700 text-sm">
              {currentUser?.name}
            </span>

            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full mr-auto">
              مدير
            </span>

          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">

            <div>
              <p className="text-gray-500 text-sm">إجمالي الحجوزات</p>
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
              <p className="text-gray-500 text-sm">حجوزات اليوم</p>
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
              <p className="text-gray-500 text-sm">أيام ملئة</p>
              <p className="text-3xl font-bold text-gray-800">
                {stats.fullDays}
              </p>
            </div>

            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-red-600" />
            </div>

          </div>

        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">

          <button
            onClick={() => setTab('bookings')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              tab === 'bookings'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            الحجوزات
          </button>

          <button
            onClick={() => setTab('users')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              tab === 'users'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            المستخدمين
          </button>
          <button
  onClick={() => setTab('admins')}
  className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
    tab === 'admins'
      ? 'bg-blue-600 text-white shadow-md'
      : 'bg-white text-gray-600 hover:bg-gray-50'
  }`}
>
  المديرين
</button>

          <button
            onClick={onCreateUser}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all bg-green-600 text-white hover:bg-green-700 shadow-md flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" />
            إضافة مستخدم
          </button>

        </div>

        {/* Full days */}
        {fullDays.length > 0 && (

          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">

            <h3 className="text-red-700 font-semibold mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              أيام ملئة (كاملة)
            </h3>

            <div className="flex flex-wrap gap-2">

              {fullDays.map(([date, c]) => (
                <span
                  key={date}
                  className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm"
                >
                  {date} ({c})
                </span>
              ))}

            </div>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">

          <div className="flex flex-col sm:flex-row gap-3">

            <div className="relative flex-1">

              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tab === 'bookings'
                  ? 'البحث في الحجوزات...'
                  : 'البحث في المستخدمين...'}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

            {tab === 'bookings' && (

              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

            )}

          </div>
        </div>

      {/* Users */}
{tab === 'users' && (
  <div className="bg-white rounded-xl shadow-md overflow-hidden">
    <div className="overflow-x-auto">

      <table className="w-full">

        <thead>
          <tr className="border-b border-gray-100">

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الاسم
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              البريد
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الكلية
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الحجوزات
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الإجراءات
            </th>

          </tr>
        </thead>

        <tbody>

          {users.length === 0 ? (

            <tr>
              <td
                colSpan={5}
                className="text-center text-gray-400 py-12"
              >
                لا يوجد مستخدمين
              </td>
            </tr>

          ) : users.map((user: User) => (

            <tr
              key={user.id}
              className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
            >

              <td className="py-3 px-4">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">

                    <span className="text-green-600 font-medium text-xs">
                      {user.name.charAt(0)}
                    </span>

                  </div>

                  <span className="text-gray-800 font-medium text-sm">
                    {user.name}
                  </span>

                </div>

              </td>

              <td className="py-3 px-4 text-gray-600 text-sm">
                {user.email}
              </td>

              <td className="py-3 px-4">

                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-xs">

                  <GraduationCap className="w-3 h-3" />

                  {user.college}

                </span>

              </td>

              <td className="py-3 px-4 text-gray-600 text-sm">

                {
                  bookings.filter(
                    (b: Booking) => b.userId === user.id
                  ).length
                }

              </td>

              <td className="py-3 px-4">

                <div className="flex items-center gap-2">

                  <button
                    onClick={() => {
                      setEditingUser(user);
                      setEditName(user.name);
                      setEditPassword(user.password);
                    }}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs hover:bg-blue-200 transition-colors"
                  >
                    تعديل
                  </button>

                  <button
                    onClick={() => {
                      if(confirm('حذف المستخدم وجميع حجوزاته؟')) {
                        deleteUser(user.id);
                      }
                    }}
                    className="p-1.5 hover:bg-red-100 rounded-lg text-red-500 transition-colors"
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
{/* Admins */}
{tab === 'admins' && (
  <div className="bg-white rounded-xl shadow-md overflow-hidden">
    <div className="overflow-x-auto">

      <table className="w-full">

        <thead>
          <tr className="border-b border-gray-100">

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الاسم
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              البريد
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الكلية
            </th>

            <th className="text-right text-gray-500 font-medium py-3 px-4 text-sm">
              الإجراءات
            </th>

          </tr>
        </thead>

        <tbody>

          {admins.length === 0 ? (

            <tr>
              <td
                colSpan={4}
                className="text-center text-gray-400 py-12"
              >
                لا يوجد مديرين
              </td>
            </tr>

          ) : admins.map((admin: User) => (

            <tr
              key={admin.id}
              className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
            >

              <td className="py-3 px-4">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">

                    <span className="text-purple-600 font-medium text-xs">
                      {admin.name.charAt(0)}
                    </span>

                  </div>

                  <span className="text-gray-800 font-medium text-sm">
                    {admin.name}
                  </span>

                </div>

              </td>

              <td className="py-3 px-4 text-gray-600 text-sm">
                {admin.email}
              </td>

              <td className="py-3 px-4">

                <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-2 py-1 rounded-lg text-xs">

                  <GraduationCap className="w-3 h-3" />

                  {admin.college}

                </span>

              </td>

              <td className="py-3 px-4">

                <div className="flex items-center gap-2">

                  <button
                    onClick={() => {
                      setEditingUser(admin);
                      setEditName(admin.name);
                      setEditPassword(admin.password);
                    }}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs hover:bg-blue-200 transition-colors"
                  >
                    تعديل
                  </button>

                  {admin.id !== 'admin-1' && (
                    <button
                      onClick={() => {
                        if(confirm('حذف المدير؟')) {
                          deleteUser(admin.id);
                        }
                      }}
                      className="p-1.5 hover:bg-red-100 rounded-lg text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                </div>

              </td>

            </tr>

          ))}

        </tbody>
      </table>

    </div>
  </div>
)}

{/* Edit Modal */}
{editingUser && (

  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">

      <div className="flex items-center justify-between mb-5">

        <h2 className="text-xl font-bold text-gray-800">
          تعديل المستخدم
        </h2>

        <button
          onClick={() => setEditingUser(null)}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <XCircle className="w-5 h-5 text-gray-500" />
        </button>

      </div>

      <div className="space-y-4">

        <div>

          <label className="block text-sm font-semibold text-gray-700 mb-2">
            الاسم
          </label>

          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3"
          />

        </div>

        <div>

          <label className="block text-sm font-semibold text-gray-700 mb-2">
            كلمة المرور
          </label>

          <input
            type="text"
            value={editPassword}
            onChange={(e) => setEditPassword(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3"
          />

        </div>

        <button
          onClick={() => {

            updateUser(
              editingUser.id,
              editName,
              editPassword
            );

            setEditingUser(null);

          }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg"
        >
          حفظ التعديلات
        </button>

      </div>
    </div>
  </div>
)}

      </main>
    </div>
  );
}