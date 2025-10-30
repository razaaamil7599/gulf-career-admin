// src/components/VacancyReader.js (FINAL, CORRECTED CODE)
import React, { useState } from 'react';

function VacancyReader() {
    const [vacancyData, setVacancyData] = useState({ title: '', company: '', country: '', salary: '', requirements: '', description: '', contactNumber: '', imageUrl: '' });
    const [isExtracting, setIsExtracting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // NAYA VERCEL BACKEND URL
    const VERCEL_BACKEND_URL = 'https://gulf-career-backend.vercel.app';

    const handleImageForAI = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setIsExtracting(true);
        setVacancyData({ title: '', company: '', country: '', salary: '', requirements: '', description: '', contactNumber: '', imageUrl: '' });

        try {
            // Step 1: Image ko Cloudinary par upload karna
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'ml_default');

            const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/drwl4mywd/image/upload`, {
                method: 'POST',
                body: formData
            });

            if (!cloudinaryRes.ok) throw new Error('Cloudinary par image upload nahi ho paayi.');

            const cloudinaryData = await cloudinaryRes.json();
            const imageUrl = cloudinaryData.secure_url;

            // Step 2: Image URL ko AI ke paas bhejna (Vercel server par)
            const aiRes = await fetch(`${VERCEL_BACKEND_URL}/api/ai/extract-job-data`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageUrl: imageUrl })
            });

            if (!aiRes.ok) throw new Error('AI data extract nahi kar paaya.');

            const extractedData = await aiRes.json();

            // Step 3: AI se mile data se form bharna
            setVacancyData(prevData => ({
                ...prevData,
                title: extractedData.title || '',
                company: extractedData.company || '',
                salary: extractedData.salary || '',
                country: extractedData.country || '',
                requirements: extractedData.requirements || '',
                description: extractedData.description || '',
                imageUrl: imageUrl
            }));

        } catch (error) {
            console.error("Error during AI data extraction:", error);
            alert(`Error: ${error.message}. Kripya manually bharein.`);
        } finally {
            setIsExtracting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!vacancyData.title || !vacancyData.country || !vacancyData.contactNumber) {
            alert("Job Title, Country, and Contact Number zaroori hain.");
            return;
        }
        setIsSubmitting(true);
        try {
            // Form data ko Vercel server par bhejna
            const response = await fetch(`${VERCEL_BACKEND_URL}/api/vacancies`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(vacancyData)
            });

            if (!response.ok) throw new Error('Vacancy create karne mein problem aayi.');

            alert('Vacancy successfully create ho gayi!');
            setVacancyData({ title: '', company: '', country: '', salary: '', requirements: '', description: '', contactNumber: '', imageUrl: '' });

        } catch (error) {
            console.error('Submission Error:', error);
            alert(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setVacancyData(prevData => ({ ...prevData, [name]: value }));
    };

    return (
        <div className="vacancy-reader-container" style={{ padding: '20px', maxWidth: '700px', margin: 'auto' }}>
            <h1>Create New Vacancy with AI</h1>
            <p>Upload a job advertisement image, and the AI will try to fill the form for you.</p>

            <div className="image-upload-section" style={{ marginBottom: '20px' }}>
                <label htmlFor="image-upload">Upload Job Image</label>
                <input type="file" id="image-upload" accept="image/png, image/jpeg" onChange={handleImageForAI} disabled={isExtracting} />
                {isExtracting && <p className="loading-message">🤖 AI is reading the image... Please wait.</p>}
            </div>

            <form onSubmit={handleSubmit} className="vacancy-form" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <label>Job Title</label>
                <input type="text" name="title" value={vacancyData.title} onChange={handleChange} required />
                <label>Company Name (Optional)</label>
                <input type="text" name="company" value={vacancyData.company} onChange={handleChange} />
                <label>Country</label>
                <input type="text" name="country" value={vacancyData.country} onChange={handleChange} required />
                <label>Salary</label>
                <input type="text" name="salary" value={vacancyData.salary} onChange={handleChange} />
                <label>Contact Number (for WhatsApp)</label>
                <input type="text" name="contactNumber" value={vacancyData.contactNumber} onChange={handleChange} required />
                <label>Job Description</label>
                <textarea name="description" value={vacancyData.description} onChange={handleChange} rows="4"></textarea>
                <label>Requirements</label>
                <textarea name="requirements" value={vacancyData.requirements} onChange={handleChange} rows="6"></textarea>
                <input type="hidden" name="imageUrl" value={vacancyData.imageUrl} />
                <button type="submit" disabled={isSubmitting || isExtracting} style={{ padding: '10px', cursor: 'pointer' }}>{isSubmitting ? 'Creating...' : 'Create Vacancy'}</button>
            </form>
        </div>
    );
}

export default VacancyReader;