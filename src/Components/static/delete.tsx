/* eslint-disable */
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { CommonImages } from '../../utils/static';

const DeleteAccount = () => {
  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  // Regex
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ email: '', password: '' });
  };

  const validate = () => {
    let valid = true;
    let newErrors = { email: '', password: '' };

    if (!form.email) {
      newErrors.email = 'Email is required';
      valid = false;
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = 'Enter a valid email address';
      valid = false;
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleDelete = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const payload = {
        email: form.email,
        password: form.password,
        device_type: 'web',
      };

      // 🔹 API call here
      toast.success('Account deleted successfully');

      setForm({ email: '', password: '' });
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <img src={CommonImages.images.LOGO_IMAGE} alt="logo" className="h-20 w-20 mb-3" />
          <h2 className="text-2xl font-semibold text-gray-800">Delete Account</h2>
          <p className="text-sm text-gray-500 text-center mt-1">
            Enter your email and password to permanently delete your account
          </p>
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2
              ${errors.email ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-green-400'}`}
          />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2
              ${errors.password ? 'border-red-500 focus:ring-red-300' : 'border-gray-300 focus:ring-green-400'}`}
          />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}

          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
              className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-600">Show Password</span>
          </div>
        </div>

        {/* Button */}
        <button
          onClick={handleDelete}
          disabled={loading}
          className="w-full bg-red-600 text-white py-2 rounded-lg font-medium
                     hover:bg-red-700 transition duration-200
                     disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>
    </div>
  );
};

export default DeleteAccount;
