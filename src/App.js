import React, { useState, useEffect } from 'react';
import './App.css';

// --- Main App Component ---
function App() {
  return (
    <div className="App">
      <VacancyManager />
      <SettingsManager />
    </div>
  );
}

// --- Component for Contact Settings ---
function SettingsManager() {
  const [settings, setSettings] = useState({ email: '', whatsapp: '', address: '' });
  const [message, setMessage] = useState('');

  // Fetch current settings on load
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/settings');
        const data = await response.json();
        if (data) {
          setSettings(data);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Updating...');
    try {
      const response = await fetch('http://localhost:5000/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (response.ok) {
        setMessage('✅ Settings updated successfully!');
      } else {
        setMessage('❌ Error updating settings.');
      }
    } catch (error) {
      setMessage('❌ Error: Could not connect to the server.');
    }
  };

  return (
    <div className="settings-container">
      <h2>Edit Contact Details</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Contact Email</label>
          <input type="email" name="email" value={settings.email} onChange={handleChange} placeholder="Your contact email" />
        </div>
        <div className="form-group">
          <label>Contact WhatsApp</label>
          <input type="text" name="whatsapp" value={settings.whatsapp} onChange={handleChange} placeholder="Your WhatsApp number with country code" />
        </div>
        <div className="form-group">
          <label>Office Address</label>
          <textarea name="address" rows="3" value={settings.address} onChange={handleChange} placeholder="Your full office address"></textarea>
        </div>
        <button type="submit" className="submit-btn">Save Settings</button>
        {message && <p className="message">{message}</p>}
      </form>
    </div>
  );
}


// --- Component for Vacancy Management (No major changes) ---
function VacancyManager() {
  const [vacancies, setVacancies] = useState([]);
  const [formData, setFormData] = useState({
    title: '', country: '', category: '', salary: '', description: '', requirements: '', contactNumber: ''
  });
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchVacancies();
  }, []);

  const fetchVacancies = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/vacancies');
      const data = await response.json();
      setVacancies(data);
    } catch (error) {
      console.error("Error fetching vacancies:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleEdit = (vacancy) => {
    setIsEditing(true);
    setEditingId(vacancy._id);
    setFormData({
      title: vacancy.title,
      country: vacancy.country,
      category: vacancy.category,
      salary: vacancy.salary,
      description: vacancy.description,
      requirements: vacancy.requirements,
      contactNumber: vacancy.contactNumber,
    });
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this vacancy?")) {
      try {
        await fetch(`http://localhost:5000/api/vacancies/${id}`, { method: 'DELETE' });
        setMessage('✅ Vacancy deleted successfully!');
        fetchVacancies();
      } catch (error) {
        setMessage('❌ Error deleting vacancy.');
      }
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({ title: '', country: '', category: '', salary: '', description: '', requirements: '', contactNumber: '' });
    setImage(null);
    if (document.getElementById('image-input')) {
      document.getElementById('image-input').value = null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Processing...');

    if (isEditing) {
      try {
        const response = await fetch(`http://localhost:5000/api/vacancies/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (response.ok) {
          setMessage('✅ Vacancy updated successfully!');
          resetForm();
          fetchVacancies();
        } else {
          setMessage('❌ Error updating vacancy.');
        }
      } catch (error) {
        setMessage('❌ Error: Could not connect to the server.');
      }
    } else {
      const data = new FormData();
      for (const key in formData) {
        data.append(key, formData[key]);
      }
      data.append('image', image);

      try {
        const response = await fetch('http://localhost:5000/api/vacancies', {
          method: 'POST',
          body: data,
        });
        if (response.ok) {
          setMessage('✅ Vacancy uploaded successfully!');
          resetForm();
          fetchVacancies();
        } else {
          setMessage('❌ Error creating vacancy.');
        }
      } catch (error) {
        setMessage('❌ Error: Could not connect to the server.');
      }
    }
  };

  return (
    <>
      <div className="form-container">
        <h1>{isEditing ? 'Edit Vacancy' : 'Upload New Vacancy'}</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Job Title</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Country</label>
            <input type="text" name="country" value={formData.country} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Category (Folder)</label>
            <input type="text" name="category" value={formData.category} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Salary</label>
            <input type="text" name="salary" value={formData.salary} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required></textarea>
          </div>
          <div className="form-group">
            <label>Requirements</label>
            <textarea name="requirements" value={formData.requirements} onChange={handleChange} required></textarea>
          </div>
          <div className="form-group">
            <label>Contact WhatsApp Number</label>
            <input type="text" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
          </div>

          {!isEditing && (
            <div className="form-group">
              <label>Vacancy Image</label>
              <input type="file" id="image-input" onChange={handleImageChange} accept="image/*" required={!isEditing} />
            </div>
          )}

          <button type="submit" className="submit-btn">{isEditing ? 'Update Vacancy' : 'Upload Vacancy'}</button>
          {isEditing && <button type="button" className="cancel-btn" onClick={resetForm}>Cancel Edit</button>}
          {message && <p className="message">{message}</p>}
        </form>
      </div>

      <div className="vacancy-list-container">
        <h2>Manage Existing Vacancies</h2>
        <div className="vacancy-list-admin">
          {vacancies.map(vacancy => (
            <div key={vacancy._id} className="vacancy-item-admin">
              <img src={vacancy.imageUrl} alt={vacancy.title} />
              <div className="vacancy-info-admin">
                <h3>{vacancy.title}</h3>
                <p>{vacancy.country} | {vacancy.category}</p>
              </div>
              <div className="vacancy-actions-admin">
                <button onClick={() => handleEdit(vacancy)}>Edit</button>
                <button onClick={() => handleDelete(vacancy._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default App;