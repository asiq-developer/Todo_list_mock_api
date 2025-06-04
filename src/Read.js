import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Read = () => {
  // State to store the list of users
  const [users, setUsers] = useState([]);
  
  // State to manage the inputs for creating a new user
  const [newName, setNewName] = useState('');

  const [isActive, setIsActive] = useState(false);


  
  const fetchUsers = async () => {
    try {
      const response = await axios.get('https://6792230fcf994cc68048d81c.mockapi.io/Data');
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };


   const handleCreateUser = async () => {
     if (!newName) {
       alert("Please fill ");
       return;
    }
    try {
      await axios.post('https://6792230fcf994cc68048d81c.mockapi.io/Data', { name: newName,  check: isActive });
      
      setNewName('');
      setIsActive(false);
      fetchUsers();  // Refresh the list of users
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  // Function to delete a user by ID
  const handleDeleteUser = async (id) => {
    try {
      await axios.delete(`${'https://6792230fcf994cc68048d81c.mockapi.io/Data'}/${id}`);
      fetchUsers();  // Refresh the user list after deletion
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  // Function to toggle the 'Active' status of a user
  const handleToggleActiveStatus = async (id, currentStatus) => {
    try {
      const newStatus = !currentStatus;  // Flip the current status
      await axios.put(`${'https://6792230fcf994cc68048d81c.mockapi.io/Data'}/${id}`, { check: newStatus });
      fetchUsers();  // Refresh the user list after updating
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  // Function to clear all users
  const handleClearAllUsers = async () => {
    const confirmClear = window.confirm("Are you sure you want to delete all users?");
    if (!confirmClear) return;

    try {
      // Loop through all users and delete them
      await Promise.all(users.map(user => axios.delete(`https://6792230fcf994cc68048d81c.mockapi.io/Data/${user.id}`)));
      setUsers([]);  // Clear the state immediately after deletion
    } catch (error) {
      console.error("Error clearing all users:", error);
    }
  };

  // Fetch users when the component mounts
  useEffect(() => {
    fetchUsers();
  }, []);

  return  (
    <div className="flex flex-col items-center py-10 ">
      {/* Create User Form */}
      <h2 className="text-3xl font-semibold mb-6">Todo - list</h2>
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          value={newName}
          placeholder="Enter Name"
          onChange={e => setNewName(e.target.value)}
          className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
       
    
        <button
          onClick={handleCreateUser}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-700 transition duration-200"
        >
          Add User
        </button>
      </div>

      {/* User List */}
      <h2 className="text-2xl font-semibold mb-6">Search List</h2>
    <div className="overflow-x-auto max-w-full bg-white rounded-md shadow-md">
  <table className="min-w-full table-auto divide-y divide-gray-200">
    {/* <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Active</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
      </tr>
    </thead> */}
    <div className="divide-y divide-gray-200">
      
      {users.map((user) => (
        <tr key={user.id}>
          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            <input
              type="checkbox"
              checked={user.check === 'true' || user.check === true}
              onChange={() => handleToggleActiveStatus(user.id, user.check === 'true' || user.check === true)}
              className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            ></input>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
            <button
              onClick={() => handleDeleteUser(user.id)}
              className="text-red-600 hover:text-red-800"
            >
              Delete
            </button>
          </td>
        </tr>
      ))}
    </div>
  </table>
</div>


      {/* Clear All Button */}
      {users.length > 0 && (
        <div className="mt-6">
          <button
            onClick={handleClearAllUsers}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-700 transition duration-200"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
};

export default Read;
