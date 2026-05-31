import { useState } from "react";
import { useAdminSystem } from "../../../service/admin/hook/useAdminSystem";

const AdminSystemControl = () => {
  const { systemStatus, loading, updateSystem } = useAdminSystem();
  const [isOpen, setIsOpen] = useState(systemStatus.is_open);
  const [message, setMessage] = useState(systemStatus.message);

  const handleToggleSystem = async () => {
    const result = await updateSystem({ is_open: !isOpen, message });
    if (result.success) {
      setIsOpen(!isOpen);
    } else {
      alert(result.error || "Failed to update system status");
    }
  };

  const handleUpdateMessage = async () => {
    const result = await updateSystem({ is_open: isOpen, message });
    if (result.success) {
      alert("Message updated successfully");
    } else {
      alert(result.error || "Failed to update message");
    }
  };

  if (loading) {
    return <div className="text-center text-white py-10">Loading system status...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">System Control</h2>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-white">Delivery System</h3>
            <p className="text-gray-400 text-sm mt-1">
              {isOpen ? "🟢 System is OPEN - Customers can place orders" : "🔴 System is CLOSED - Customers cannot place orders"}
            </p>
          </div>
          <button
            onClick={handleToggleSystem}
            className={`px-6 py-3 rounded-full font-bold text-white transition-all ${
              isOpen ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {isOpen ? "Turn OFF" : "Turn ON"}
          </button>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">System Message</h3>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:border-orange-500 outline-none"
          rows="3"
          placeholder="Message to show when system is closed"
        />
        <button
          onClick={handleUpdateMessage}
          className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition"
        >
          Update Message
        </button>
      </div>
    </div>
  );
};

export default AdminSystemControl;