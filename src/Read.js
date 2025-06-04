import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Read = () => {
 
  const [users, setUsers] = useState([]);
  
  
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
      fetchUsers();  
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };


  const handleDeleteUser = async (id) => {
    try {
      await axios.delete(`${'https://6792230fcf994cc68048d81c.mockapi.io/Data'}/${id}`);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

 
  const handleToggleActiveStatus = async (id, currentStatus) => {
    try {
      const newStatus = !currentStatus;  
      await axios.put(`${'https://6792230fcf994cc68048d81c.mockapi.io/Data'}/${id}`, { check: newStatus });
      fetchUsers(); 
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };


  const handleClearAllUsers = async () => {
    const confirmClear = window.confirm("Are you sure you want to delete all users?");
    if (!confirmClear) return;

    try {
    
      await Promise.all(users.map(user => axios.delete(`https://6792230fcf994cc68048d81c.mockapi.io/Data/${user.id}`)));
      setUsers([]);  
    } catch (error) {
      console.error("Error clearing all users:", error);
    }
  };

  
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

    
      <h2 className="text-2xl font-semibold mb-6">Search List</h2>
    <div className="overflow-x-auto max-w-full bg-white rounded-md shadow-md">
  <table className="min-w-full table-auto divide-y divide-gray-200">
  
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
