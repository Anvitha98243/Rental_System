// pages/OwnerDashboard.jsx - Fixed Version
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './OwnerDashboard.css';

function OwnerDashboard({ user }) {
  const [properties, setProperties] = useState([]);
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [activeTab, setActiveTab] = useState('properties');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'house',
    listingType: 'rent',
    price: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    bedrooms: '',
    bathrooms: '',
    area: '',
    areaUnit: 'sqft',
    floors: '',
    yearBuilt: '',
    parking: '',
    furnishing: 'unfurnished',
    amenities: []
  });
  const [images, setImages] = useState([]);
  const [video3D, setVideo3D] = useState(null);
  const navigate = useNavigate();

  const propertyTypeConfig = {
    house: {
      label: 'House',
      fields: ['bedrooms', 'bathrooms', 'floors', 'parking', 'yearBuilt', 'furnishing'],
      amenities: ['Parking', 'Garden', 'Balcony', 'Security', 'Power Backup', 'Wi-Fi'],
      areaUnits: ['sqft', 'sqm']
    },
    apartment: {
      label: 'Apartment',
      fields: ['bedrooms', 'bathrooms', 'floors', 'parking', 'furnishing'],
      amenities: ['Parking', 'Swimming Pool', 'Gym', 'Elevator', 'Security', 'Power Backup', 'Wi-Fi', 'AC'],
      areaUnits: ['sqft', 'sqm']
    },
    condo: {
      label: 'Condo',
      fields: ['bedrooms', 'bathrooms', 'floors', 'parking', 'furnishing'],
      amenities: ['Parking', 'Swimming Pool', 'Gym', 'Elevator', 'Security', 'Power Backup', 'Wi-Fi', 'AC'],
      areaUnits: ['sqft', 'sqm']
    },
    villa: {
      label: 'Villa',
      fields: ['bedrooms', 'bathrooms', 'floors', 'parking', 'yearBuilt', 'furnishing'],
      amenities: ['Parking', 'Swimming Pool', 'Garden', 'Balcony', 'Security', 'Power Backup', 'Wi-Fi', 'AC'],
      areaUnits: ['sqft', 'sqm']
    },
    studio: {
      label: 'Studio',
      fields: ['bathrooms', 'floors', 'parking', 'furnishing'],
      amenities: ['Parking', 'Elevator', 'Security', 'Power Backup', 'Wi-Fi', 'AC'],
      areaUnits: ['sqft', 'sqm']
    },
    land: {
      label: 'Land',
      fields: [],
      amenities: ['Road Access', 'Water Supply', 'Electricity', 'Fencing'],
      areaUnits: ['sqft', 'sqm', 'acres']
    },
    agriculture: {
      label: 'Agriculture Land',
      fields: [],
      amenities: ['Water Source', 'Irrigation', 'Electricity', 'Road Access', 'Fencing', 'Shed'],
      areaUnits: ['acres', 'sqft', 'sqm']
    },
    commercial: {
      label: 'Commercial',
      fields: ['floors', 'parking', 'yearBuilt'],
      amenities: ['Parking', 'Elevator', 'Security', 'Power Backup', 'Wi-Fi', 'AC', 'Conference Room', 'Cafeteria'],
      areaUnits: ['sqft', 'sqm']
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchInterests();
  }, []);

  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/properties/owner/my-properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInterests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/interests/received`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInterests(response.data);
    } catch (error) {
      console.error('Error fetching interests:', error);
    }
  };

  const handleInterestStatusUpdate = async (interestId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/interests/${interestId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchInterests();
      alert(`Interest ${status} successfully!`);
    } catch (error) {
      console.error('Error updating interest:', error);
      alert('Failed to update interest status');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'propertyType') {
      const config = propertyTypeConfig[value];
      const newFormData = { ...formData, propertyType: value, amenities: [] };

      if (!config.fields.includes('bedrooms')) newFormData.bedrooms = '';
      if (!config.fields.includes('bathrooms')) newFormData.bathrooms = '';
      if (!config.fields.includes('floors')) newFormData.floors = '';
      if (!config.fields.includes('parking')) newFormData.parking = '';
      if (!config.fields.includes('yearBuilt')) newFormData.yearBuilt = '';
      if (!config.fields.includes('furnishing')) newFormData.furnishing = 'unfurnished';

      newFormData.areaUnit = value === 'land' || value === 'agriculture' ? 'acres' : 'sqft';
      setFormData(newFormData);
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleImageChange = (e) => setImages(Array.from(e.target.files));
  const handleVideoChange = (e) => setVideo3D(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'amenities') {
        data.append(key, JSON.stringify(formData[key]));
      } else {
        data.append(key, formData[key]);
      }
    });
    images.forEach(image => data.append('images', image));
    if (video3D) data.append('video3D', video3D);

    try {
      const token = localStorage.getItem('token');
      if (editingProperty) {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/api/properties/${editingProperty._id}`,
          data,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/properties`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchProperties();
      closeModal();
    } catch (error) {
      console.error('Error saving property:', error);
      alert('Error saving property. Please try again.');
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      description: property.description,
      propertyType: property.propertyType,
      listingType: property.listingType,
      price: property.price,
      address: property.address,
      city: property.city,
      state: property.state,
      zipCode: property.zipCode,
      country: property.country,
      bedrooms: property.bedrooms || '',
      bathrooms: property.bathrooms || '',
      area: property.area,
      areaUnit: property.areaUnit,
      floors: property.floors || '',
      yearBuilt: property.yearBuilt || '',
      parking: property.parking || '',
      furnishing: property.furnishing || 'unfurnished',
      amenities: property.amenities || []
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/properties/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProperties();
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Error deleting property. Please try again.');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProperty(null);
    setFormData({
      title: '',
      description: '',
      propertyType: 'house',
      listingType: 'rent',
      price: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India',
      bedrooms: '',
      bathrooms: '',
      area: '',
      areaUnit: 'sqft',
      floors: '',
      yearBuilt: '',
      parking: '',
      furnishing: 'unfurnished',
      amenities: []
    });
    setImages([]);
    setVideo3D(null);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const filteredInterests =
    filterStatus === 'all' ? interests : interests.filter(i => i.status === filterStatus);

  const currentConfig = propertyTypeConfig[formData.propertyType];
  const showField = (fieldName) => currentConfig.fields.includes(fieldName);

  if (loading) return <div className="loading">Loading...</div>;

  // UI rendering (truncated here for brevity; yours continues exactly the same below)
  return (
    <div className="owner-dashboard">
      {/* ... rest of your existing JSX ... */}
    </div>
  );
}

export default OwnerDashboard;
