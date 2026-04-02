import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaStar, FaEdit, FaTrash } from 'react-icons/fa';

const API_URL = 'http://localhost:5000/api/reviews';

function App() {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [viewProductId, setViewProductId] = useState(1);
  
  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  
  const [editingId, setEditingId] = useState(null);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  
  // Interactive Star Rating State for Form Hover Effect
  const [hoverRating, setHoverRating] = useState(0);

  const [formData, setFormData] = useState({
    product_id: '',
    user_id: '',
    username: '',
    rating: 5,
    review_text: '',
    status: 'Visible'
  });

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(API_URL);
      setReviews(response.data);
      calculateAverage(response.data); 
    } catch (error) {
      toast.error('Failed to fetch reviews data!');
    }
  };

  const calculateAverage = (data) => {
    if (data.length === 0) {
      setAverageRating(0);
      return;
    }
    const total = data.reduce((sum, review) => sum + review.rating, 0);
    const mean = (total / data.length).toFixed(1);
    setAverageRating(mean);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let parsedValue = value;
    if (name === 'product_id' || name === 'user_id') {
      parsedValue = value === '' ? '' : parseInt(value, 10);
    }
    setFormData({ ...formData, [name]: parsedValue });
  };

  const openModal = (review = null) => {
    setHoverRating(0); // Reset hover effect on modal open
    if (review) {
      setEditingId(review.review_id);
      setFormData({
        product_id: review.product_id,
        user_id: review.user_id,
        username: review.username,
        rating: review.rating,
        review_text: review.review_text || '',
        status: review.status
      });
    } else {
      setEditingId(null);
      setFormData({
        product_id: '', 
        user_id: '',
        username: '',
        rating: 5, // Default 5 stars
        review_text: '',
        status: 'Visible'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.product_id || !formData.user_id || !formData.username.trim() || !formData.rating) {
      toast.error('Product ID, User ID, Username, and Rating are mandatory!');
      return;
    }
    if (formData.rating < 1 || formData.rating > 5) {
      toast.error('Please select a valid rating star.');
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
        toast.success('Review updated successfully!');
      } else {
        await axios.post(API_URL, formData);
        toast.success('Review added successfully!');
      }
      setIsModalOpen(false);
      fetchReviews(); 
    } catch (error) {
      toast.error(error.response?.data?.error || 'Something went wrong!');
    }
  };

  const triggerDelete = (id) => {
    setReviewToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!reviewToDelete) return;
    try {
      await axios.delete(`${API_URL}/${reviewToDelete}`);
      toast.success('Review deleted successfully!');
      setIsConfirmModalOpen(false);
      setReviewToDelete(null);
      fetchReviews();
    } catch (error) {
      toast.error('Failed to delete review.');
      setIsConfirmModalOpen(false);
    }
  };

  // Helper for displaying static stars in the table & header
  const renderStars = (rating) => {
    return [...Array(5)].map((star, index) => {
      const ratingValue = index + 1;
      return (
        <FaStar key={index} color={ratingValue <= Math.round(rating) ? '#ffc107' : '#e4e5e9'} size={20} />
      );
    });
  };

  return (
    <div style={{ maxWidth: '950px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <ToastContainer position="top-right" autoClose={3000} />
      
      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>Product Review System (PRS)</h2>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 20px', backgroundColor: '#f8f9fa', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h3 style={{ margin: 0 }}>Overall Average Rating: {averageRating} / 5</h3>
          <div style={{ display: 'flex', marginTop: '3px' }}>{renderStars(averageRating)}</div>
        </div>
        <button onClick={() => openModal()} style={{ padding: '10px 20px', background: '#0d6efd', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
          + Add Review
        </button>
      </div>

      <div style={{ overflowX: 'auto', marginTop: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
          <thead>
            <tr style={{ backgroundColor: '#212529', color: 'white', textAlign: 'left' }}>
              <th style={{ padding: '12px 15px' }}>Product ID</th>
              <th style={{ padding: '12px 15px' }}>User ID</th>
              <th style={{ padding: '12px 15px' }}>Username</th>
              <th style={{ padding: '12px 15px' }}>Rating</th>
              <th style={{ padding: '12px 15px' }}>Review</th>
              <th style={{ padding: '12px 15px' }}>Status</th>
              <th style={{ padding: '12px 15px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reviews.length > 0 ? reviews.map((review) => (
              <tr key={review.review_id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#0d6efd' }}>{review.product_id}</td>
                <td style={{ padding: '12px 15px', color: '#555' }}>#{review.user_id}</td>
                <td style={{ padding: '12px 15px', fontWeight: 'bold' }}>{review.username}</td>
                <td style={{ padding: '12px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {review.rating} {renderStars(review.rating)}
                  </div>
                </td>
                <td style={{ padding: '12px 15px', color: '#555' }}>{review.review_text || <span style={{ fontStyle: 'italic', color: '#aaa' }}>-</span>}</td>
                <td style={{ padding: '12px 15px' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold',
                    backgroundColor: review.status === 'Visible' ? '#d1e7dd' : review.status === 'Hidden' ? '#f8d7da' : '#fff3cd',
                    color: review.status === 'Visible' ? '#0f5132' : review.status === 'Hidden' ? '#842029' : '#664d03'
                  }}>
                    {review.status}
                  </span>
                </td>
                <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                  <button onClick={() => openModal(review)} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#0d6efd', marginRight: '15px' }} title="Edit"><FaEdit size={18} /></button>
                  <button onClick={() => triggerDelete(review.review_id)} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#dc3545' }} title="Delete"><FaTrash size={18} /></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#777' }}>No reviews found in the system. Be the first to add one!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Form Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', width: '100%', maxWidth: '450px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
              {editingId ? 'Edit Review' : 'Add New Review'}
            </h3>
            <form onSubmit={handleSubmit}>
              
              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Product ID <span style={{color: 'red'}}>*</span></label>
                  <input type="number" name="product_id" value={formData.product_id} onChange={handleInputChange} required style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>User ID <span style={{color: 'red'}}>*</span></label>
                  <input type="number" name="user_id" value={formData.user_id} onChange={handleInputChange} required placeholder="e.g. 101" style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Username <span style={{color: 'red'}}>*</span></label>
                <input type="text" name="username" value={formData.username} onChange={handleInputChange} required placeholder="Enter your name" style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }} />
              </div>

              {/* NEW INTERACTIVE STAR RATING SELECTION */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Rating <span style={{color: 'red'}}>*</span></label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[...Array(5)].map((star, index) => {
                    const ratingValue = index + 1;
                    return (
                      <FaStar
                        key={index}
                        size={28}
                        style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                        color={ratingValue <= (hoverRating || formData.rating) ? '#ffc107' : '#e4e5e9'}
                        onClick={() => setFormData({ ...formData, rating: ratingValue })}
                        onMouseEnter={() => setHoverRating(ratingValue)}
                        onMouseLeave={() => setHoverRating(0)}
                      />
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Review Text</label>
                <textarea name="review_text" maxLength="1000" value={formData.review_text} onChange={handleInputChange} placeholder="Share your experience (max 1000 chars)..." style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '5px', height: '80px', resize: 'vertical', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Status</label>
                <select name="status" value={formData.status} onChange={handleInputChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }}>
                  <option value="Visible">Visible</option>
                  <option value="Hidden">Hidden</option>
                  <option value="Reported">Reported</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '8px 15px', background: '#e0e0e0', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 15px', background: '#198754', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>{editingId ? 'Update' : 'Submit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deleting */}
      {isConfirmModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', width: '350px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginTop: 0, color: '#dc3545' }}>Confirm Delete</h3>
            <p>Are you sure you want to delete this review? This action cannot be undone.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '20px' }}>
              <button onClick={() => setIsConfirmModalOpen(false)} style={{ padding: '8px 20px', background: '#e0e0e0', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
              <button onClick={confirmDelete} style={{ padding: '8px 20px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;