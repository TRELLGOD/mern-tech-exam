import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import EmployeeForm from './EmployeeForm';
import EmployeeList from './EmployeeList';
import '../styles/EmployeeManagement.css';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll();
      setEmployees(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch employees');
      if (err.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setShowForm(true);
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeAPI.delete(id);
        setEmployees(employees.filter((emp) => emp._id !== id));
      } catch (err) {
        setError('Failed to delete employee');
      }
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (selectedEmployee) {
        await employeeAPI.update(selectedEmployee._id, formData);
        setEmployees(
          employees.map((emp) =>
            emp._id === selectedEmployee._id ? { ...emp, ...formData } : emp
          )
        );
      } else {
        const response = await employeeAPI.create(formData);
        setEmployees([...employees, response.data.data]);
      }
      setShowForm(false);
      setSelectedEmployee(null);
    } catch (err) {
      setError('Failed to save employee');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="employee-management">
      <div className="header">
        <h1>Employee Management System</h1>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading employees...</div>
      ) : (
        <>
          <div className="button-container">
            <button
              className="add-btn"
              onClick={handleAddEmployee}
              disabled={showForm}
            >
              Add New Employee
            </button>
          </div>

          {showForm && (
            <EmployeeForm
              employee={selectedEmployee}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setShowForm(false);
                setSelectedEmployee(null);
              }}
            />
          )}

          <EmployeeList
            employees={employees}
            onEdit={handleEditEmployee}
            onDelete={handleDeleteEmployee}
          />
        </>
      )}
    </div>
  );
};

export default EmployeeManagement;
