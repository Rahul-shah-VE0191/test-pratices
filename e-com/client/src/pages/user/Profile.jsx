import { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { selectCurrentUser } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const Profile = () => {
  const user = useSelector(selectCurrentUser);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleSave = () => {
    toast.success('Profile updated!');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">My Profile</h1>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <button className="btn-outline text-sm py-2">Change Avatar</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Email</label>
            <input className="input-field opacity-50" value={user?.email} disabled />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Phone</label>
            <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91..." />
          </div>
        </div>

        <button onClick={handleSave} className="btn-primary">Save Changes</button>
      </motion.div>
    </div>
  );
};

export default Profile;
