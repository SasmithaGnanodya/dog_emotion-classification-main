import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';

const ImageUpload = ({ onImageSelect }) => {
    const [preview, setPreview] = useState(null);
    const imgRef = useRef(null);

    useEffect(() => {
        if (preview && imgRef.current) {
            gsap.fromTo(imgRef.current,
                { opacity: 0, scale: 0.8, rotationX: 20 },
                { opacity: 1, scale: 1, rotationX: 0, duration: 0.6, ease: "power3.out" }
            );
        }
    }, [preview]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPreview(URL.createObjectURL(file));
            onImageSelect(file);
        }
    };

    return (
        <div className="upload-zone">
            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="file-input"
            />
            <label htmlFor="file-input" style={{ cursor: 'pointer', display: 'block' }}>
                {preview ? (
                    <img src={preview} alt="Preview" className="preview-image" ref={imgRef} style={{ opacity: 0 }} />
                ) : (
                    <div>
                        <p>Upload a photo of your dog</p>
                        <span>📸</span>
                    </div>
                )}
            </label>
        </div>
    );
};

export default ImageUpload;
