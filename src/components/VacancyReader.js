import React, { useState } from 'react';
import './VacancyReader.css'; // Styling ke liye ek nayi CSS file (optional)

function VacancyReader() {
    // Form ke saare data ko manage karne ke liye state
    const [vacancyData, setVacancyData] = useState({
        title: '',
        company: '',
        country: '',
        salary: '',
        requirements: '',
        description: '',
        contactNumber: '', // WhatsApp number ke liye
        imageUrl: ''
    });

    // AI data extraction ke loading status ke liye
    const [isExtracting, setIsExtracting] = useState(false);
    // Form submit hone ke loading status ke liye
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Image upload hone par AI ko call karne wala function
    const handleImageForAI = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsExtracting(true); // AI ka loading shuru

        try {
            // Step 1: Image ko Cloudinary par upload karna
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'YOUR_CLOUDINARY_UPLOAD_PRESET'); // <-- YAHAN APNA UPLOAD PRESET DAALEIN

            const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload`, { // <-- YAHAN APNA CLOUD NAME DAALEIN
                method: 'POST',
                body: formData
            });

            if (!cloudinaryRes.ok) {
                throw new Error('Cloudinary par image upload nahi ho paayi.');
            }

            const cloudinaryData = await cloudinaryRes.json();
            const imageUrl = cloudinaryData.secure_url;

            // Step 2: AI endpoint ko call karna
            const aiRes = await fetch('https://gulf-career-backend-1.onrender.com/api/ai/extract-job-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageUrl: imageUrl })
            });

            if (!aiRes.ok) {
                throw new Error('AI server se data extract nahi ho paaya.');
            }

            const extractedData = await aiRes.json();

            // Step 3: Form fields ko AI se mile data se bharna
            setVacancyData(prevData => ({
                ...prevData,
                title: extractedData.title || '',
                company: extractedData.company || '',
                salary: extractedData.salary || '',
                country: extractedData.country || '',
                requirements: extractedData.requirements || '',
                description: extractedData.description || '',
                imageUrl: imageUrl // Image URL ko bhi save kar lein
            }));

        } catch (error) {
            console.error("Error during AI data extraction:", error);
            alert("AI data extract nahi kar paaya. Kripya form manually bharein.");
        } finally {
            setIsExtracting(false); // AI ka loading khatm
        }
    };

    // Form mein manually type karne par state update karna
    const handleChange = (e) => {
        const { name, value } = e.target;
        setVacancyData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // Form submit karne par data backend ko bhejna
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await fetch('https://gulf-career-backend-1.onrender.com/api/vacancies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(vacancyData)
            });

            if (!response.ok) {
                throw new Error('Vacancy create karne mein problem aayi.');
            }

            alert('Vacancy successfully create ho gayi!');
            // Form ko reset karna
            setVacancyData({ title: '', company: '', country: '', salary: '', requirements: '', description: '', contactNumber: '', imageUrl: '' });

        } catch (error) {
            console.error('Submission Error:', error);
            alert(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="vacancy-reader-container">
            <h1>Create New Vacancy with AI</h1>
            <p>Upload a job advertisement image, and the AI will try to fill the form for you.</p>

            <div className="image-upload-section">
                <label htmlFor="image-upload">Upload Job Image</label>
                <input
                    type="file"
                    id="image-upload"
                    accept="image/png, image/jpeg"
                    onChange={handleImageForAI}
                    disabled={isExtracting}
                />
                {isExtracting && <p className="loading-message">🤖 AI is reading the image... Please wait.</p>}
            </div>

            <form onSubmit={handleSubmit} className="vacancy-form">
                <label>Job Title</label>
                <input type="text" name="title" value={vacancyData.title} onChange={handleChange} placeholder="e.g., Senior Software Engineer" required />

                <label>Company Name (Optional)</label>
                <input type="text" name="company" value={vacancyData.company} onChange={handleChange} placeholder="e.g., Google" />

                <label>Country</label>
                <input type="text" name="country" value={vacancyData.country} onChange={handleChange} placeholder="e.g., UAE" required />

                <label>Salary</label>
                <input type="text" name="salary" value={vacancyData.salary} onChange={handleChange} placeholder="e.g., AED 5000-7000" />

                <label>Contact Number (for WhatsApp)</label>
                <input type="text" name="contactNumber" value={vacancyData.contactNumber} onChange={handleChange} placeholder="e.g., 91xxxxxxxxxx" required />

                <label>Job Description</label>
                <textarea name="description" value={vacancyData.description} onChange={handleChange} rows="4" placeholder="Brief summary of the job..."></textarea>

                <label>Requirements</label>
                <textarea name="requirements" value={vacancyData.requirements} onChange={handleChange} rows="6" placeholder="Skills and qualifications required..."></textarea>

                <input type="hidden" name="imageUrl" value={vacancyData.imageUrl} />

                <button type="submit" disabled={isSubmitting || isExtracting}>
                    {isSubmitting ? 'Creating...' : 'Create Vacancy'}
                </button>
            </form>
        </div>
    );
}

export default VacancyReader;